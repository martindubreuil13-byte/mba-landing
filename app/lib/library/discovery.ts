import type { DiscoveryRecord } from "@/app/lib/pick-my-brain/content";
import type { PublicPublication } from "@/app/lib/publications/types";
import { classifyResources } from "@/app/lib/resources/collections";
import type { Resource } from "@/app/lib/resources/types";
import { LIBRARY_TOOLS, type LibraryTool } from "./tools";

/**
 * How the Library's content becomes discoverable: pure functions from published data to Pick My Brain records and the
 * llms.txt section. No database access here (see ./catalogue.ts), so each can be tested with plain fixtures.
 */

type Hints = Record<string, Pick<DiscoveryRecord, "intents" | "topics">>;

/** The page's own title: "Title: Subtitle" when there is a subtitle. */
export const bookTitle = (p: Pick<PublicPublication, "title" | "subtitle">) => (p.subtitle ? `${p.title}: ${p.subtitle}` : p.title);

/** At most `max` characters, ending at a sentence if one fits, else at a word. */
export function concise(text: string, max = 200): string {
  const plain = text.replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence >= max * 0.4) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–—-]+$/, "")}…`;
}

// ---------------------------------------------------------------------------------------------------------
// Pick My Brain
// ---------------------------------------------------------------------------------------------------------

export function toolDiscoveryRecords(tools: readonly LibraryTool[] = LIBRARY_TOOLS): DiscoveryRecord[] {
  return tools.map((t) => ({ href: t.path, type: "Free Resource", title: t.title, description: t.description, intents: t.intents, topics: t.topics }));
}

export function resourceDiscoveryRecord(r: Resource, hints: Hints = {}): DiscoveryRecord {
  return {
    href: `/resources/${r.slug}`,
    type: "Free Resource",
    title: r.title,
    description: r.short_description,
    intents: hints[r.slug]?.intents ?? [],
    topics: [r.resource_type, r.audience ?? "", ...(hints[r.slug]?.topics ?? [])].filter(Boolean),
    body: r.long_description ?? undefined,
  };
}

/** From a published title's own fields: the introduction is the summary, the description and readership are supporting text. */
export function publicationDiscoveryRecord(p: PublicPublication): DiscoveryRecord {
  return {
    href: `/publications/${p.slug}`,
    type: "Book",
    title: bookTitle(p),
    description: concise(p.introduction, 220),
    intents: [],
    topics: ["book", "publication", ...p.themes],
    body: [p.description, p.readership].filter(Boolean).join(" "),
  };
}

// ---------------------------------------------------------------------------------------------------------
// llms.txt
// ---------------------------------------------------------------------------------------------------------


/**
 * The Library part of llms.txt. Only titles, short descriptions and public page addresses (on `origin`, the canonical
 * site address): nothing from a file, form, draft or admin record. A heading is left out when it would be empty.
 */
export function libraryLlmsSection(
  { resources, publications }: { resources: Resource[]; publications: PublicPublication[] },
  origin: string,
  tools: readonly LibraryTool[] = LIBRARY_TOOLS,
): string {
  const line = (title: string, path: string, description: string) => `- [${title}](${origin}${path})${description ? `: ${description}` : ""}`;
  const { guides, worksheets, other } = classifyResources(resources);
  const resourceLines = (list: Resource[]) => list.map((r) => line(r.title, `/resources/${r.slug}`, concise(r.short_description)));
  const groups: Array<[string, string[]]> = [
    ["Interactive tools", tools.map((t) => line(t.title, t.path, concise(t.description)))],
    ["Guides", resourceLines(guides)],
    ["Worksheets and templates", resourceLines(worksheets)],
    ["More resources", resourceLines(other)],
    ["Books", publications.map((p) => line(bookTitle(p), `/publications/${p.slug}`, `${p.availability === "forthcoming" ? "Forthcoming. " : ""}${concise(p.introduction)}`))],
  ];

  const index = [line("Free Resources: interactive tools, guides and worksheets", "/resources", "")];
  if (publications.length > 0) index.push(line("Publications: books by Martin Dubreuil", "/publications", ""));

  return [
    "## Library: free tools, guides, worksheets and books",
    index.join("\n"),
    ...groups.filter(([, lines]) => lines.length > 0).map(([heading, lines]) => `### ${heading}\n${lines.join("\n")}`),
  ].join("\n\n");
}
