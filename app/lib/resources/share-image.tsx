import sharp from "sharp";
import { buildCoverElement } from "./cover-image";

/**
 * The share image (Open Graph and X) of one resource: its published cover artwork, whole and uncropped, on the
 * site's ivory ground, in the 1200×630 landscape that previews use. A portrait cover stands beside the title; a wide
 * cover fills the frame by itself. With no cover (or one that cannot be read) the existing typographic card is used.
 * Nothing is generated, drawn or altered: the artwork is only scaled down.
 */

export const SHARE_SIZE = { width: 1200, height: 630 };

const GROUND = "#f5f1ed";
const INK = "#1a1816";
const OXBLOOD = "#6b1f1f";
/** The muted rose the Library cards use for small labels on dark grounds (about 9:1 on the card's ink). */
const LABEL_ON_DARK = "#e8b4b4";
/** Frame inside the padding. */
const BOX_HEIGHT = 518;
const WIDE_BOX_WIDTH = 1024;
/** From this width-to-height ratio on a cover is treated as landscape. */
export const WIDE_RATIO = 1.3;

export type ShareCover = { src: string; width: number; height: number; wide: boolean };

/** ImageResponse (satori) cannot draw WebP, so the stored artwork is re-encoded as a PNG sized for the card. */
export async function prepareShareCover(bytes: Buffer | Uint8Array): Promise<ShareCover | null> {
  try {
    const input = sharp(bytes);
    const meta = await input.metadata();
    if (!meta.width || !meta.height) return null;
    const wide = meta.width / meta.height >= WIDE_RATIO;
    const png = await input
      .resize(wide ? { width: WIDE_BOX_WIDTH, height: BOX_HEIGHT, fit: "inside", withoutEnlargement: true } : { height: BOX_HEIGHT, withoutEnlargement: true })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (!png.info.width || !png.info.height) return null;
    return { src: `data:image/png;base64,${png.data.toString("base64")}`, width: png.info.width, height: png.info.height, wide };
  } catch {
    return null;
  }
}

export function shareImageElement({ title, resourceType, cover }: { title: string; resourceType: string; cover: ShareCover | null }) {
  if (!cover) return buildCoverElement({ title, resourceType, orientation: "landscape", labelColor: LABEL_ON_DARK });

  const shadow = "0 18px 40px rgba(26,24,22,0.28)";
  if (cover.wide) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: GROUND }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.src} alt="" width={cover.width} height={cover.height} style={{ width: cover.width, height: cover.height, boxShadow: shadow }} />
      </div>
    );
  }
  const label = resourceType === "Other" ? "Resource" : resourceType;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: GROUND, padding: "56px 88px" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover.src} alt="" width={cover.width} height={cover.height} style={{ width: cover.width, height: cover.height, boxShadow: shadow }} />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 72, flex: 1 }}>
        <div style={{ fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: OXBLOOD }}>{label}</div>
        <div style={{ fontSize: title.length > 40 ? 52 : 68, lineHeight: 1.08, color: INK, marginTop: 28, fontFamily: "serif" }}>{title}</div>
        <div style={{ fontSize: 26, color: INK, opacity: 0.7, marginTop: 28 }}>The Modern Business Architect</div>
      </div>
    </div>
  );
}
