import { describe, expect, it } from "vitest";
import { crc32, readZip, DEFAULT_ZIP_LIMITS } from "./zip-lite";
import { buildZip } from "./zip-lite-build";

const names = new Map(["chart.csv", "pages.csv"].map((n) => [n, n.replace(/^./, (c) => c.toUpperCase())]));
const canon = (b: string) => names.get(b.toLowerCase()) ?? null;
const read = (bytes: Uint8Array, limits = DEFAULT_ZIP_LIMITS) => readZip(bytes, canon, limits);
const patch = (bytes: Uint8Array, fn: (v: DataView) => void) => { const c = new Uint8Array(bytes); fn(new DataView(c.buffer)); return c; };
const cenAt = (bytes: Uint8Array, nth = 0) => { const v = new DataView(bytes.buffer, bytes.byteOffset); let seen = -1; for (let i = 0; i < bytes.length - 4; i++) if (v.getUint32(i, true) === 0x02014b50 && ++seen === nth) return i; return -1; };

describe("zip-lite: reads a Search Console style export", () => {
  it("reads stored and deflated entries and returns them under the canonical names", () => {
    const r = read(buildZip([{ name: "Chart.csv", content: "a,b\n1,2\n", deflate: true }, { name: "pages.CSV", content: "x\n" }]));
    expect(r).toEqual({ ok: true, files: { "Chart.csv": "a,b\n1,2\n", "Pages.csv": "x\n" } });
  });

  it("skips files it does not read, without inflating them", () => {
    const bytes = buildZip([{ name: "Chart.csv", content: "ok" }, { name: "Other.bin", content: "garbage".repeat(50), deflate: true }]);
    const broken = patch(bytes, (v) => { const i = cenAt(bytes, 1); v.setUint32(i + 16, 0xdeadbeef, true); }); // wrong CRC on the ignored entry
    expect(read(broken)).toEqual({ ok: true, files: { "Chart.csv": "ok" } });
  });

  it("ignores folder entries", () => {
    expect(read(buildZip([{ name: "export/", content: "" }, { name: "export/Chart.csv", content: "ok" }]))).toEqual({ ok: true, files: { "Chart.csv": "ok" } });
  });
});

describe("zip-lite: refuses what it should", () => {
  const good = buildZip([{ name: "Chart.csv", content: "hello world", deflate: false }]);

  it("rejects non-zip input, empty input and truncation", () => {
    expect(read(new Uint8Array(10)).ok).toBe(false);
    expect(read(new TextEncoder().encode("this is plainly not a zip file at all, just text")).ok).toBe(false);
    expect(read(good.subarray(0, good.length - 8)).ok).toBe(false);
  });

  it("detects a damaged entry through its CRC-32", () => {
    const bad = patch(good, (v) => v.setUint8(30 + "Chart.csv".length + 2, 0x58));
    const r = read(bad);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/integrity check/);
  });

  it("detects a size that is not what the directory claims", () => {
    const bad = patch(good, (v) => v.setUint32(cenAt(good) + 24, 5, true));
    const r = read(bad);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/not the size|could not be unpacked/);
  });

  it("refuses a declared-huge entry before inflating anything", () => {
    const bomb = buildZip([{ name: "Chart.csv", content: "A".repeat(2_000_000), deflate: true }]);
    expect(bomb.length).toBeLessThan(10_000);
    const r = read(bomb);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/larger than/);
  });

  it("caps inflation even when the directory lies about the size", () => {
    const bomb = buildZip([{ name: "Chart.csv", content: "A".repeat(2_000_000), deflate: true }]);
    const lying = patch(bomb, (v) => v.setUint32(cenAt(bomb) + 24, 100, true));
    const r = read(lying);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/could not be unpacked|not the size/);
  });

  it("refuses too many entries and an oversize archive", () => {
    const many = buildZip(Array.from({ length: 40 }, (_, i) => ({ name: `f${i}.txt`, content: "x" })));
    expect(read(many).ok).toBe(false);
    expect(read(good, { ...DEFAULT_ZIP_LIMITS, maxZipBytes: 20 }).ok).toBe(false);
  });

  it("refuses duplicate names, odd paths, nested folders and encryption", () => {
    const dup = read(buildZip([{ name: "Chart.csv", content: "a" }, { name: "chart.csv", content: "b" }]));
    expect(dup.ok).toBe(false);
    expect(read(buildZip([{ name: "../Chart.csv", content: "a" }])).ok).toBe(false);
    expect(read(buildZip([{ name: "/Chart.csv", content: "a" }])).ok).toBe(false);
    expect(read(buildZip([{ name: "a/b/Chart.csv", content: "a" }])).ok).toBe(false);
    const enc = patch(good, (v) => v.setUint16(cenAt(good) + 8, 1, true));
    const r = read(enc);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Encrypted/);
  });

  it("refuses zip64 and unsupported compression methods", () => {
    const z64 = patch(good, (v) => { v.setUint16(good.length - 22 + 10, 0xffff, true); });
    expect(read(z64).ok).toBe(false);
    const method = patch(good, (v) => v.setUint16(cenAt(good) + 10, 12, true));
    const r = read(method);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/compression method/);
  });

  it("refuses text that is not UTF-8", () => {
    const bytes = buildZip([{ name: "Chart.csv", content: "x" }]);
    const bad = patch(bytes, (v) => { v.setUint8(30 + 9, 0xff); });
    // keep the CRC valid so the failure is the encoding, not the checksum
    const raw = new Uint8Array(bad); const body = raw.subarray(30 + 9, 30 + 10); const c = crc32(body);
    const fixed = patch(bad, (v) => { v.setUint32(14, c, true); v.setUint32(cenAt(bad) + 16, c, true); });
    const r = read(fixed);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/UTF-8/);
  });

  it("crc32 matches the standard check value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
});
