import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Regression coverage for the three routes that draw images with next/og (satori + resvg): the resource cover, the
 * resource share image and the publication share image. They ran on Next.js 16.2.0; this pins their behaviour across the
 * security upgrade. Synthetic data only: no network, no database, nothing is sent to a real service.
 */
const mocks = vi.hoisted(() => ({ resource: vi.fn(), publication: vi.fn(), download: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/app/lib/resources/queries", () => ({ getPublishedResourceBySlug: mocks.resource }));
vi.mock("@/app/lib/resources/storage", () => ({ getPublicCoverUrl: (p: string) => `https://static.example/${p}` }));
vi.mock("@/app/lib/publications/queries", () => ({ getPublishedCoverPathBySlug: mocks.publication }));
vi.mock("@/app/lib/publications/storage", () => ({ downloadPublic: mocks.download }));

import { GET as cover } from "@/app/api/resources/cover/route";
import { GET as resourceShare } from "@/app/resources/[slug]/og/route";
import { GET as publicationShare } from "@/app/publications/[slug]/og/route";

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
async function png(response: Response) {
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/png");
  const bytes = Buffer.from(await response.arrayBuffer());
  expect([...bytes.subarray(0, 8)]).toEqual(PNG);
  const { width, height } = await sharp(bytes).metadata();
  return { width, height, size: bytes.length };
}
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.resource.mockResolvedValue(null);
  mocks.publication.mockResolvedValue(null);
  mocks.download.mockResolvedValue(null);
});

describe("resource cover (/api/resources/cover)", () => {
  const get = (query: string) => cover(new Request(`https://mba.example/api/resources/cover${query}`));

  it("draws a portrait PNG from a title and a type", async () => {
    expect(await png(await get("?title=Reality%20Check&type=Tool"))).toMatchObject({ width: 1000, height: 1294 });
  });
  it("falls back to its defaults when the query is empty", async () => {
    expect(await png(await get(""))).toMatchObject({ width: 1000, height: 1294 });
  });
  it.each([
    ["a very long title", `?title=${encodeURIComponent("Long ".repeat(500))}&type=${encodeURIComponent("T".repeat(500))}`],
    ["markup-like text, drawn as text", `?title=${encodeURIComponent('<script>alert("x")</script><img src=x onerror=y>')}&type=%3Cb%3E`],
    ["accented, CJK and emoji text", `?title=${encodeURIComponent("Café 事業 architecture 🏗️")}&type=Guide`],
    ["control characters", `?title=${encodeURIComponent("line\u0000one\nline\ttwo")}&type=Guide`],
  ])("handles %s", async (_name, query) => {
    expect(await png(await get(query))).toMatchObject({ width: 1000, height: 1294 });
  });
});

describe("resource share image (/resources/[slug]/og)", () => {
  const get = (slug: string) => resourceShare(new Request(`https://mba.example/resources/${slug}/og`), params(slug));

  it("draws a typographic card for a published resource without a cover", async () => {
    mocks.resource.mockResolvedValue({ title: "Business Idea Reality Check", resource_type: "Tool", cover_image_path: null });
    expect(await png(await get("business-idea-reality-check"))).toMatchObject({ width: 1200, height: 630 });
  });
  it("draws the card with a cover that downloads, and falls back when the cover is not an image", async () => {
    const cover = await sharp({ create: { width: 600, height: 800, channels: 3, background: "#654321" } }).png().toBuffer();
    mocks.resource.mockResolvedValue({ title: "With cover", resource_type: "Guide", cover_image_path: "c.png" });
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    fetchSpy.mockResolvedValueOnce(new Response(new Uint8Array(cover), { status: 200 }));
    expect((await png(await get("with-cover"))).width).toBe(1200);
    fetchSpy.mockResolvedValueOnce(new Response("not an image", { status: 200 }));
    expect((await png(await get("with-cover"))).width).toBe(1200);
    fetchSpy.mockRestore();
  });
  it.each(["not-published", "UPPER", "a/../b", "x".repeat(200), "bad slug"])("answers a plain 404 for %s", async (slug) => {
    const response = await get(slug);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Not found");
  });
});

describe("publication share image (/publications/[slug]/og)", () => {
  const get = (slug: string) => publicationShare(new Request(`https://mba.example/publications/${slug}/og`), params(slug));

  it("draws a typographic card for a publication without a cover", async () => {
    mocks.publication.mockResolvedValue({ title: "A Synthetic Publication", author: "Synthetic Author", coverPath: null });
    expect(await png(await get("synthetic"))).toMatchObject({ width: 1200, height: 630 });
  });
  it("re-encodes a real cover with sharp, and falls back when the stored bytes are not an image", async () => {
    mocks.publication.mockResolvedValue({ title: "Covered", author: "Synthetic Author", coverPath: "p.webp" });
    mocks.download.mockResolvedValueOnce(await sharp({ create: { width: 800, height: 1200, channels: 3, background: "#123456" } }).webp().toBuffer());
    expect((await png(await get("covered"))).width).toBe(1200);
    mocks.download.mockResolvedValueOnce(Buffer.from("not an image"));
    expect((await png(await get("covered"))).width).toBe(1200);
  });
  it("answers a plain 404 for anything that is not a published title", async () => {
    const response = await get("unpublished");
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Not found");
  });
});
