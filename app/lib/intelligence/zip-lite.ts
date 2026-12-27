import { inflateRawSync } from "node:zlib";

/**
 * A deliberately small, defensive zip reader for ONE job: reading a Search Console export (a flat zip of a few CSV files).
 * No dependency. It never writes a file and never trusts the archive: size limits are checked before anything is
 * inflated, inflation is capped, every entry's CRC-32 and declared size are verified, and only the names the caller
 * allows are ever read (everything else is skipped, not extracted).
 *
 * Not supported on purpose, each reported as an error: zip64, encryption, multi-disk archives, methods other than
 * stored (0) and deflate (8).
 */
export type ZipLimits = { maxZipBytes: number; maxEntries: number; maxEntryBytes: number; maxTotalBytes: number };
export const DEFAULT_ZIP_LIMITS: ZipLimits = { maxZipBytes: 1_000_000, maxEntries: 32, maxEntryBytes: 1_000_000, maxTotalBytes: 3_000_000 };

export type ZipResult = { ok: true; files: Record<string, string> } | { ok: false; error: string };

const SIG_EOCD = 0x06054b50;
const SIG_CEN = 0x02014b50;
const SIG_LOC = 0x04034b50;

let table: Uint32Array | null = null;
export function crc32(data: Uint8Array): number {
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Reads the entries whose base name is accepted by `allow` (matched case-insensitively; the returned key is the
 * accepted name exactly as `allow` canonicalises it). Anything else in the archive is ignored.
 */
export function readZip(bytes: Uint8Array, canonical: (baseName: string) => string | null, limits: ZipLimits = DEFAULT_ZIP_LIMITS): ZipResult {
  if (bytes.length < 22) return { ok: false, error: "That is not a zip file (too small)." };
  if (bytes.length > limits.maxZipBytes) return { ok: false, error: `The zip is larger than ${Math.round(limits.maxZipBytes / 1000)} KB. A Search Console export is a few KB; this is not one.` };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
    if (view.getUint32(i, true) === SIG_EOCD) { eocd = i; break; }
  }
  if (eocd < 0) return { ok: false, error: "That is not a readable zip file (no end-of-archive record)." };
  const disk = view.getUint16(eocd + 4, true);
  const cdDisk = view.getUint16(eocd + 6, true);
  const entries = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (disk !== 0 || cdDisk !== 0) return { ok: false, error: "Multi-part zip files are not supported." };
  if (entries === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) return { ok: false, error: "Zip64 archives are not supported." };
  if (entries === 0) return { ok: false, error: "The zip is empty." };
  if (entries > limits.maxEntries) return { ok: false, error: `The zip holds ${entries} entries; at most ${limits.maxEntries} are accepted.` };
  if (cdOffset + cdSize > eocd) return { ok: false, error: "The zip's directory is damaged." };

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const files: Record<string, string> = {};
  let claimedTotal = 0;
  let p = cdOffset;
  for (let n = 0; n < entries; n++) {
    if (p + 46 > bytes.length || view.getUint32(p, true) !== SIG_CEN) return { ok: false, error: "The zip's directory is damaged." };
    const flags = view.getUint16(p + 8, true);
    const method = view.getUint16(p + 10, true);
    const crc = view.getUint32(p + 16, true);
    const compSize = view.getUint32(p + 20, true);
    const rawSize = view.getUint32(p + 24, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const localOffset = view.getUint32(p + 42, true);
    if (p + 46 + nameLen > bytes.length) return { ok: false, error: "The zip's directory is damaged." };
    let name: string;
    try {
      name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    } catch {
      return { ok: false, error: "The zip contains a file name that is not valid text." };
    }
    p += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith("/")) continue; // a folder entry
    if (name.startsWith("/") || name.includes("\\") || name.split("/").includes("..")) return { ok: false, error: "The zip contains an unexpected file path." };
    const segments = name.split("/");
    if (segments.length > 2) return { ok: false, error: "The zip contains nested folders; a Search Console export is flat." };
    claimedTotal += rawSize;
    if (claimedTotal > limits.maxTotalBytes) return { ok: false, error: "The zip would unpack to far more data than an export holds." };

    const key = canonical(segments[segments.length - 1]);
    if (key === null) continue; // not one of the files we read: skipped, never inflated
    if (key in files) return { ok: false, error: `The zip contains ${key} more than once.` };
    if (flags & 1) return { ok: false, error: "Encrypted zip files are not supported." };
    if (method !== 0 && method !== 8) return { ok: false, error: `${key} uses an unsupported compression method.` };
    if (rawSize > limits.maxEntryBytes) return { ok: false, error: `${key} is larger than ${Math.round(limits.maxEntryBytes / 1000)} KB.` };
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== SIG_LOC) return { ok: false, error: `${key} could not be located in the zip.` };
    const start = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
    if (start + compSize > bytes.length) return { ok: false, error: `${key} runs past the end of the zip.` };
    const packed = bytes.subarray(start, start + compSize);

    let data: Uint8Array;
    try {
      data = method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: limits.maxEntryBytes + 1 });
    } catch {
      return { ok: false, error: `${key} could not be unpacked (damaged, or larger than allowed).` };
    }
    if (data.length !== rawSize) return { ok: false, error: `${key} is not the size the zip says it is.` };
    if (crc32(data) !== crc) return { ok: false, error: `${key} failed its integrity check (CRC-32). The file may be damaged.` };
    try {
      files[key] = decoder.decode(data);
    } catch {
      return { ok: false, error: `${key} is not UTF-8 text.` };
    }
  }
  return { ok: true, files };
}
