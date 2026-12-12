import Link from "next/link";
import type { PublicationCoverView, PublicPublication } from "@/app/lib/publications/types";
import PublicationCover from "./PublicationCover";
import RetailerLinks from "./RetailerLinks";
import { availabilityLabel, paragraphs } from "./format";

/**
 * The catalogue: one substantial presentation for a single title, otherwise editorial rows (a cover on its stand
 * beside the title, author and introduction). Rows scale to any number of titles; there is no grid to leave half
 * empty, and no filter or carousel to operate. The stand is the Library's stone panel and shelf line (see
 * components/resources/ResourcesIndexList), given more room: the books are the Library's flagship.
 */
export default function PublicationCatalogue({ publications }: { publications: PublicPublication[] }) {
  if (publications.length === 1) return <SingleTitle publication={publications[0]} />;
  return (
    <ol className="divide-y divide-[#1a1816]/12">
      {publications.map((p) => (
        <li key={p.slug}>
          <Row publication={p} />
        </li>
      ))}
    </ol>
  );
}

function SingleTitle({ publication: p }: { publication: PublicPublication }) {
  return (
    <div className={p.cover ? "grid gap-10 pt-8 md:pt-14 lg:grid-cols-12 lg:items-start lg:gap-16" : "pt-8 md:pt-14"}>
      {p.cover ? (
        <Link
          href={`/publications/${p.slug}`}
          aria-label={`${p.title}: view the publication`}
          className="group mx-auto block w-full max-w-sm lg:col-span-5 lg:mx-0 lg:max-w-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
        >
          <CoverStand cover={p.cover} priority sizes="(min-width: 1024px) 22rem, 18rem" />
        </Link>
      ) : null}
      <div className={p.cover ? "lg:col-span-7" : "max-w-3xl border-l-2 border-[#6b1f1f] pl-6 md:pl-10"}>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6b1f1f]">{availabilityLabel(p.availability)}</p>
        <h2 className="mt-6 font-serif text-4xl leading-[1.08] tracking-tight [overflow-wrap:anywhere] md:text-6xl">
          <Link href={`/publications/${p.slug}`} className="hover:text-[#6b1f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]">
            {p.title}
          </Link>
        </h2>
        {p.subtitle ? <p className="mt-5 font-serif text-xl italic leading-snug text-[#1a1816]/75 md:text-2xl">{p.subtitle}</p> : null}
        <p className="mt-6 text-sm uppercase tracking-widest text-[#1a1816]/70">By {p.author}</p>
        <div className="mt-8 space-y-4 font-serif text-lg leading-relaxed text-[#1a1816]/90 md:text-xl">
          {paragraphs(p.introduction).map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        <Link
          href={`/publications/${p.slug}`}
          className="mt-10 inline-block border-b-2 border-[#6b1f1f] pb-1 text-sm font-semibold uppercase tracking-widest text-[#6b1f1f] hover:border-[#6b1f1f]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
        >
          About the publication →
        </Link>
        {p.retailers.length > 0 ? (
          <div className="mt-12">
            <RetailerLinks retailers={p.retailers} label={p.availability === "available" ? "Where to find it" : "Links"} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The whole cover at its own proportions, standing on the shelf line of a stone panel: never cropped or stretched.
 * The overrides apply here only; the homepage, the book page and the admin preview use the cover as before.
 */
function CoverStand({ cover, sizes, priority }: { cover: PublicationCoverView; sizes: string; priority?: boolean }) {
  return (
    <span className="relative block aspect-[4/5] w-full overflow-hidden bg-[#e9e2d9]">
      <span aria-hidden="true" className="absolute inset-x-0 bottom-[7%] h-px bg-[#1a1816]/25" />
      <span className="absolute bottom-[7%] left-[9%] right-[9%] top-[9%]">
        <PublicationCover
          cover={cover}
          priority={priority}
          sizes={sizes}
          className="h-full! w-full! bg-transparent! object-contain object-bottom shadow-none! drop-shadow-[0_12px_14px_rgba(26,24,22,0.26)] transition-transform duration-500 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
        />
      </span>
    </span>
  );
}

/** On phones the cover sits beside the availability and title, and the rest runs the full width below. */
function Row({ publication: p }: { publication: PublicPublication }) {
  const href = `/publications/${p.slug}`;
  return (
    <div
      className={
        p.cover
          ? "grid grid-cols-2 gap-x-4 gap-y-5 py-9 sm:grid-cols-[15rem_minmax(0,1fr)] sm:grid-rows-[auto_auto] sm:gap-x-10 sm:gap-y-0 md:grid-cols-[18rem_minmax(0,1fr)] md:py-14 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-x-16"
          : "py-9 md:py-14"
      }
    >
      {p.cover ? (
        <Link
          href={href}
          aria-label={`${p.title}: view the publication`}
          className="group block self-center sm:row-span-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
        >
          <CoverStand cover={p.cover} sizes="(min-width: 1024px) 17rem, (min-width: 640px) 13rem, 9rem" />
        </Link>
      ) : null}
      <div className={p.cover ? "self-center sm:self-end" : "max-w-3xl border-l-2 border-[#6b1f1f] pl-6 md:pl-10"}>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6b1f1f]">{availabilityLabel(p.availability)}</p>
        <h2 className="mt-3 font-serif text-xl leading-tight tracking-tight [overflow-wrap:anywhere] min-[390px]:text-2xl md:mt-4 md:text-4xl">
          <Link href={href} className="hover:text-[#6b1f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]">
            {p.title}
          </Link>
        </h2>
      </div>
      <div className={p.cover ? "col-span-2 sm:col-span-1 sm:col-start-2 sm:self-start" : "max-w-3xl border-l-2 border-[#6b1f1f] pl-6 md:pl-10"}>
        {p.subtitle ? <p className="font-serif text-lg italic text-[#1a1816]/75 sm:mt-3 md:text-xl">{p.subtitle}</p> : null}
        <p className="mt-3 text-xs uppercase tracking-widest text-[#1a1816]/70 md:mt-4">By {p.author}</p>
        <p className="mt-4 max-w-2xl font-serif text-lg leading-relaxed text-[#1a1816]/85 line-clamp-4 md:mt-5">{p.introduction}</p>
        <Link
          href={href}
          className="mt-6 inline-block border-b-2 border-[#6b1f1f] pb-1 text-sm font-semibold uppercase tracking-widest text-[#6b1f1f] hover:border-[#6b1f1f]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1f1f]"
        >
          About the publication →
        </Link>
      </div>
    </div>
  );
}
