import "server-only";
import { listPublishedPublications } from "@/app/lib/publications/queries";
import type { PublicPublication } from "@/app/lib/publications/types";
import { listPublishedResources } from "@/app/lib/resources/queries";
import type { Resource } from "@/app/lib/resources/types";

/**
 * What is published in the Library, read once and shared by Pick My Brain and llms.txt, so the two never disagree
 * and one pair of queries serves both.
 *
 * - Freshness: a published or unpublished title shows up within CACHE_TTL_MS (five minutes), per server instance.
 *   The XML sitemap is not cached and reflects a change at once.
 * - A source that fails keeps its last good copy (empty if there never was one) and is retried after RETRY_MS,
 *   so a short outage neither empties the discovery files nor is remembered for five minutes.
 * - Only the public reads are used: published resources and published titles, no file paths and no admin fields.
 */

export const CACHE_TTL_MS = 5 * 60 * 1000;
export const RETRY_MS = 30 * 1000;

type Entry<T> = { data: T; at: number; ok: boolean };
const cache: { resources: Entry<Resource[]> | null; publications: Entry<PublicPublication[]> | null } = { resources: null, publications: null };

async function load<K extends keyof typeof cache>(key: K, read: () => Promise<NonNullable<(typeof cache)[K]>["data"]>, label: string) {
  const current = cache[key];
  if (current && Date.now() - current.at < (current.ok ? CACHE_TTL_MS : RETRY_MS)) return current;
  try {
    const entry = { data: await read(), at: Date.now(), ok: true };
    (cache[key] as unknown) = entry;
    return entry;
  } catch (error) {
    console.error(`Library catalogue: failed to load ${label}.`, error);
    const entry = { data: current?.data ?? [], at: Date.now(), ok: false };
    (cache[key] as unknown) = entry;
    return entry;
  }
}

export type LibraryCatalogue = {
  resources: Resource[];
  publications: PublicPublication[];
  /** Changes whenever either source was read again, so a dependent index knows when to rebuild. */
  stamp: string;
};

export async function getLibraryCatalogue(): Promise<LibraryCatalogue> {
  const [resources, publications] = await Promise.all([
    load("resources", listPublishedResources, "resources"),
    load("publications", listPublishedPublications, "publications"),
  ]);
  return { resources: resources.data as Resource[], publications: publications.data as PublicPublication[], stamp: `${resources.at}-${publications.at}` };
}

/** For tests. */
export function resetLibraryCatalogue() {
  cache.resources = null;
  cache.publications = null;
}
