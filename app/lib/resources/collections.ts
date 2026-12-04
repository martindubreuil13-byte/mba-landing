import type { ResourceType } from "./types";

/** The types, as an author picks them in admin, that make up each named collection on /resources. */
const GUIDE_TYPES: readonly string[] = ["Guide", "Field Guide"] satisfies ResourceType[];
const WORKSHEET_TYPES: readonly string[] = ["Worksheet", "Template", "Checklist"] satisfies ResourceType[];

/**
 * Sorts downloadable resources into the page's collections, keeping the order they arrive in.
 * Any type not named above, known or not, lands in `other`: a published resource never drops off the page.
 */
export function classifyResources<T extends { resource_type: string }>(resources: T[]) {
  const guides: T[] = [];
  const worksheets: T[] = [];
  const other: T[] = [];

  for (const resource of resources) {
    if (GUIDE_TYPES.includes(resource.resource_type)) guides.push(resource);
    else if (WORKSHEET_TYPES.includes(resource.resource_type)) worksheets.push(resource);
    else other.push(resource);
  }

  return { guides, worksheets, other };
}
