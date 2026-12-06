import "server-only";
import { publicationDiscoveryRecord, resourceDiscoveryRecord } from "@/app/lib/library/discovery";
import { getLibraryCatalogue } from "@/app/lib/library/catalogue";
import { STATIC_DISCOVERY_RECORDS, RESOURCE_HINTS } from "./content";
import { buildIndex, type SearchIndex } from "./search";

// Free Resources and Books are DB-driven, so the index follows the shared Library catalogue (refreshed every few
// minutes, see app/lib/library/catalogue.ts) rather than being fixed at deploy: a title published in Admin becomes
// searchable within minutes without a redeploy. The index is rebuilt only when the catalogue was read again.
let cached: { index: SearchIndex; stamp: string } | null = null;

export async function getSearchIndex(): Promise<SearchIndex> {
  // Never throws: a source that cannot be read leaves its last good copy (or nothing) and search still works over static content.
  const catalogue = await getLibraryCatalogue();
  if (cached && cached.stamp === catalogue.stamp) return cached.index;
  const index = buildIndex([
    ...STATIC_DISCOVERY_RECORDS,
    ...catalogue.resources.map((r) => resourceDiscoveryRecord(r, RESOURCE_HINTS)),
    ...catalogue.publications.map(publicationDiscoveryRecord),
  ]);
  cached = { index, stamp: catalogue.stamp };
  return index;
}
