"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export type ResourceListItem = {
  slug: string;
  title: string;
  short_description: string;
  resource_type: string;
  audience: string | null;
  coverUrl: string;
};

type Props = {
  resources: ResourceListItem[];
  /** "shelf" stands covers side by side; "sheets" lays out working documents. */
  layout?: "shelf" | "sheets";
};

const LINK = "group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]";
const TYPE = "text-[0.7rem] font-semibold uppercase tracking-widest text-[#6b1f1f] md:text-xs";
const TITLE = "font-serif leading-snug text-[#1a1816] transition-colors group-hover:text-[#6b1f1f]";
const DESCRIPTION = "text-[0.95rem] leading-relaxed text-[#1a1816]/75 md:text-base";

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.7 },
  viewport: { once: true, margin: "-50px" },
};

/** The whole artwork at its own proportions: never cropped, whatever size it was published at. */
function Artwork({ resource, className }: { resource: ResourceListItem; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resource.coverUrl}
      alt={`Cover of ${resource.title}`}
      loading="lazy"
      className={`absolute object-contain transition-transform duration-500 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 ${className}`}
    />
  );
}

function Audience({ audience }: { audience: string | null }) {
  if (!audience) return null;
  return (
    <p className="border-t border-[#1a1816]/12 pt-3 font-serif text-sm italic leading-snug text-[#1a1816]/65">
      <span className="sr-only">Audience: </span>
      {audience}
    </p>
  );
}

function Action() {
  return (
    <span className="inline-block self-start border-b-2 border-[#6b1f1f] pb-1 text-sm font-semibold uppercase tracking-widest text-[#6b1f1f] transition-transform group-hover:translate-x-0.5">
      Get it free →
    </span>
  );
}

/** One book on the shelf: cover first. On phones the cover sits beside its title instead of filling the screen. */
function ShelfItem({ resource }: { resource: ResourceListItem }) {
  return (
    <Link
      href={`/resources/${resource.slug}`}
      className={`${LINK} grid h-full grid-cols-[minmax(0,5fr)_minmax(0,6fr)] content-start gap-x-4 gap-y-4 sm:flex sm:flex-col sm:gap-y-5`}
    >
      {/* Every cover stands at the same height on the same shelf line; only its width follows the artwork. */}
      <span className="relative block aspect-[4/5] w-full overflow-hidden bg-[#e9e2d9]">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-[7%] h-px bg-[#1a1816]/25" />
        <Artwork resource={resource} className="left-[8%] top-[10%] h-[83%] w-[84%] object-bottom drop-shadow-[0_10px_12px_rgba(26,24,22,0.24)]" />
      </span>
      <div className="flex flex-col gap-2 self-center sm:self-auto">
        <span className={TYPE}>{resource.resource_type}</span>
        <h3 className={`${TITLE} text-lg min-[360px]:text-xl md:text-2xl`}>{resource.title}</h3>
      </div>
      <div className="col-span-2 flex flex-1 flex-col gap-4">
        <p className={DESCRIPTION}>{resource.short_description}</p>
        <div className="mt-auto flex flex-col gap-4">
          <Audience audience={resource.audience} />
          <Action />
        </div>
      </div>
    </Link>
  );
}

/** A working document: the page lies on a drafting grid, with what it is for beside it. */
function SheetItem({ resource }: { resource: ResourceListItem }) {
  return (
    <Link href={`/resources/${resource.slug}`} className={`${LINK} @container block h-full border border-[#1a1816]/15 bg-[#fbf9f5]`}>
      <div className="grid h-full @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <span className="relative block min-h-64 bg-[#e9e2d9] bg-[linear-gradient(rgba(26,24,22,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(26,24,22,0.07)_1px,transparent_1px)] bg-[size:20px_20px] @xl:min-h-80">
          <Artwork resource={resource} className="left-[10%] top-[9%] h-[82%] w-[80%] drop-shadow-[0_8px_10px_rgba(26,24,22,0.2)]" />
        </span>
        <div className="flex flex-col justify-center gap-4 p-5 md:p-8 @3xl:p-12">
          <span className={TYPE}>{resource.resource_type}</span>
          <h3 className={`${TITLE} text-2xl @3xl:text-3xl`}>{resource.title}</h3>
          <p className={`${DESCRIPTION} max-w-xl`}>{resource.short_description}</p>
          <Audience audience={resource.audience} />
          <Action />
        </div>
      </div>
    </Link>
  );
}

export default function ResourcesIndexList({ resources, layout = "shelf" }: Props) {
  if (resources.length === 0) {
    return (
      <p className="text-[#1a1816]/60 max-w-xl">
        The first resource is on its way. Check back shortly.
      </p>
    );
  }

  const sheets = layout === "sheets";
  const Item = sheets ? SheetItem : ShelfItem;

  return (
    <div className={sheets ? "grid gap-6 lg:grid-cols-2 lg:gap-8" : "grid gap-y-12 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-16 lg:grid-cols-3 lg:gap-x-8"}>
      {resources.map((resource) => (
        // A single worksheet takes the whole row; as more are published they pair up.
        <motion.div key={resource.slug} {...reveal} className={sheets ? "lg:only:col-span-2" : "border-t border-[#1a1816]/12 pt-8 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0"}>
          <Item resource={resource} />
        </motion.div>
      ))}
    </div>
  );
}
