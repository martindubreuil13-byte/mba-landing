import { ImageResponse } from "next/og";
import { getPublishedResourceBySlug } from "@/app/lib/resources/queries";
import { getPublicCoverUrl } from "@/app/lib/resources/storage";
import { SHARE_SIZE, prepareShareCover, shareImageElement } from "@/app/lib/resources/share-image";

export const dynamic = "force-dynamic";

/**
 * Share image for one resource (see app/lib/resources/share-image.tsx). Published resources only; anything else is a
 * plain 404 that reveals nothing. The page's metadata links here for Open Graph and X.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resource = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= 120 ? await getPublishedResourceBySlug(slug) : null;
  if (!resource) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  let cover = null;
  if (resource.cover_image_path) {
    try {
      const response = await fetch(getPublicCoverUrl(resource.cover_image_path), { signal: AbortSignal.timeout(8000) });
      if (response.ok) cover = await prepareShareCover(Buffer.from(await response.arrayBuffer()));
    } catch {
      cover = null; // fall back to the typographic card
    }
  }

  return new ImageResponse(shareImageElement({ title: resource.title, resourceType: resource.resource_type, cover }), {
    ...SHARE_SIZE,
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600" },
  });
}
