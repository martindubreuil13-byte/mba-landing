import { deflateRawSync } from "node:zlib";
import { crc32 } from "./zip-lite";

const SIG_EOCD = 0x06054b50;
const SIG_CEN = 0x02014b50;
const SIG_LOC = 0x04034b50;

/** Builds a stored (uncompressed) or deflated zip. For tests and local synthetic fixtures only. */
export function buildZip(entries: { name: string; content: string; deflate?: boolean }[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => new Uint8Array([v & 255, (v >> 8) & 255]);
  const u32 = (v: number) => new Uint8Array([v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]);
  const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  for (const e of entries) {
    const name = enc.encode(e.name);
    const raw = enc.encode(e.content);
    const method = e.deflate ? 8 : 0;
    const packed = e.deflate ? new Uint8Array(deflateRawSync(raw)) : raw;
    const crc = crc32(raw);
    const local = cat(u32(SIG_LOC), u16(20), u16(0), u16(method), u16(0), u16(0), u32(crc), u32(packed.length), u32(raw.length), u16(name.length), u16(0), name, packed);
    central.push(cat(u32(SIG_CEN), u16(20), u16(20), u16(0), u16(method), u16(0), u16(0), u32(crc), u32(packed.length), u32(raw.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), name));
    parts.push(local);
    offset += local.length;
  }
  const cd = cat(...central);
  return cat(...parts, cd, u32(SIG_EOCD), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(cd.length), u32(offset), u16(0));
}
