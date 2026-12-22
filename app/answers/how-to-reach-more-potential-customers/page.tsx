import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import Navigation from "@/app/components/Navigation";
import { SITE_URL } from "@/app/lib/seo";
import CopyLinkButton from "./CopyLinkButton";
import { DistributionDiagram, JourneyDiagram, ReachFrameworkDiagram } from "./diagrams";
import { ABOUT, BYLINE, CLOSING_INVITATION, CLOSING_QUESTION, CTA_HREF, FRAMEWORK, HEADLINE, INTRO, PATH, PUBLISHED, PUBLISHED_LABEL, RELATED, SECTIONS, STANDFIRST } from "./content";

// A server component on purpose: the whole article, framework included, is in the initial HTML and nothing starts hidden.

// Reading column: about 736px, so lines stay comfortable at the larger laptop size.
const COLUMN = "max-w-[46rem] mx-auto";
const H2_CLASS = "mt-16 md:mt-20 mb-6 text-[1.625rem] md:text-[1.875rem] font-normal leading-[1.3] tracking-[-0.005em] text-[#1a1816]";
const H3_CLASS = "mt-12 mb-5 text-[1.375rem] md:text-[1.5rem] font-normal leading-snug text-[#1a1816]";
const GAP_SHORT = "0.875rem"; // between consecutive one-line paragraphs
const GAP_LONG = "1.5rem"; // around longer paragraphs
const LINK_CLASS = "text-[#6b1f1f] border-b border-[#6b1f1f] hover:text-[#6b1f1f]/80 hover:border-[#6b1f1f]/80 transition-colors";
const SHARE_CLASS = "relative inline-block after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60";
const MORE_CLASS = "relative inline-block after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] text-sm font-semibold tracking-widest uppercase text-[#1a1816]/75 border-b-2 border-[#1a1816]/35 pb-1 transition-all hover:text-[#1a1816] hover:border-[#1a1816]/60";

const url = `${SITE_URL}${PATH}`;
const encodedUrl = encodeURIComponent(url);

// Renders the content module's inline markup: **bold**, *italic* and [text](href). External links open in a new tab.
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /\*\*(.+?)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let n = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${n++}`;
    if (match[1] !== undefined) nodes.push(<strong key={key}>{renderInline(match[1], key)}</strong>);
    else if (match[2] !== undefined) nodes.push(<em key={key}>{match[2]}</em>);
    else if (match[4].startsWith("http")) nodes.push(<a key={key} href={match[4]} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>{match[3]}</a>);
    else nodes.push(<Link key={key} href={match[4]} className={LINK_CLASS}>{match[3]}</Link>);
    last = pattern.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

// Renders blocks separated by blank lines: paragraphs, "- " lists, "> " pull quotes, "### " sub-headings and "[[diagram:name]]" figures.
// A pull quote is the sentence itself set larger, not a repeated copy, so no text appears twice in the HTML.
// Rhythm: consecutive one-line paragraphs sit close together; longer paragraphs, lists and figures get more room.
const DIAGRAMS: Record<string, () => ReactNode> = {
  distribution: () => <DistributionDiagram />,
  journey: () => <JourneyDiagram />,
};

const plain = (text: string) => text.replace(/\*\*|\*|\[([^\]]+)\]\([^)]+\)/g, "$1");
const isShort = (block: string) => !block.includes("\n") && !/^(- |> |### |\[\[)/.test(block) && plain(block).length <= 100;

function Paragraphs({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const diagram = /^\[\[diagram:(\w+)\]\]$/.exec(block);
        if (diagram) return <Fragment key={i}>{DIAGRAMS[diagram[1]]()}</Fragment>;
        if (block.startsWith("### ")) return <h3 key={i} className={H3_CLASS}>{block.slice(4)}</h3>;
        if (lines.every((line) => line.startsWith("> "))) {
          return (
            <p key={i} className="my-12 border-l border-[#6b1f1f] pl-6 md:pl-8 text-[1.625rem] md:text-[2rem] font-normal italic leading-snug text-[#1a1816]">
              {lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}{renderInline(line.slice(2), `q${i}-${j}`)}</Fragment>)}
            </p>
          );
        }
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={i} style={{ marginBottom: GAP_LONG, paddingLeft: "1.5rem", listStyleType: "disc" }}>
              {lines.map((line, j) => <li key={j} style={{ marginBottom: "0.4rem" }}>{renderInline(line.slice(2), `u${i}-${j}`)}</li>)}
            </ul>
          );
        }
        const next = blocks[i + 1];
        const gap = isShort(block) && next !== undefined && isShort(next) ? GAP_SHORT : GAP_LONG;
        return (
          <p key={i} style={{ marginBottom: gap }}>
            {lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}{renderInline(line, `p${i}-${j}`)}</Fragment>)}
          </p>
        );
      })}
    </>
  );
}

export default function AnswerPage() {
  return (
    <>
      <Navigation />
      <div className="h-16" />
      <main className="w-full bg-white text-[#1a1816]">
        <article>
          <header className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-40">
            <div className={`${COLUMN} space-y-8`}>
              <div>
                <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-6">Answer</p>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight tracking-tight mb-8">{HEADLINE}</h1>
                <p className="text-[1.1875rem] md:text-[1.3125rem] italic leading-relaxed text-[#1a1816]/75 mb-6">{STANDFIRST}</p>
              </div>
              <div className="border-t border-[#1a1816]/8 pt-8 flex flex-col gap-1">
                <p className="text-[0.9375rem] text-[#1a1816]/85">{BYLINE}</p>
                <p className="text-[0.9375rem] text-[#1a1816]/75"><time dateTime={PUBLISHED}>{PUBLISHED_LABEL}</time></p>
              </div>
            </div>
          </header>

          <div className="w-full px-6 md:px-12 lg:px-16 pb-24 md:pb-32">
            <div className={`${COLUMN} text-[1.125rem] lg:text-[1.1875rem] leading-[1.7] text-[#1a1816]`}>
              <Paragraphs text={INTRO} />
              {SECTIONS.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-24">
                  <h2 id={`${section.id}-heading`} className={H2_CLASS}>{section.heading}</h2>
                  <Paragraphs text={section.body} />
                  {section.figure && (
                    <>
                      <h3 id="reach-framework-heading" className={H3_CLASS}>{FRAMEWORK.heading}</h3>
                      <Paragraphs text={FRAMEWORK.intro} />
                      <ReachFrameworkDiagram />
                    </>
                  )}
                  {section.bodyAfter && <Paragraphs text={section.bodyAfter} />}
                </section>
              ))}
              <aside aria-labelledby="about-heading" className="mt-16 pt-8 border-t border-[#1a1816]/15 text-base lg:text-[1.0625rem] leading-[1.65] text-[#1a1816]/80">
                <h2 id="about-heading" className="text-[0.8125rem] tracking-widest uppercase text-[#1a1816]/75 font-semibold mb-3">{ABOUT.heading}</h2>
                <Paragraphs text={ABOUT.body} />
              </aside>
            </div>
          </div>

          <section aria-labelledby="lets-talk-heading" className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#1a1816]/8">
            <div className={`${COLUMN} space-y-8`}>
              <h2 id="lets-talk-heading" className="text-[1.75rem] md:text-4xl lg:text-[2.5rem] font-normal italic leading-snug text-[#1a1816]">{CLOSING_QUESTION}</h2>
              <p className="text-[1.25rem] md:text-[1.375rem] italic leading-relaxed">
                <Link href={CTA_HREF} className={`${LINK_CLASS} inline-block py-1.5`}>{CLOSING_INVITATION}</Link>
              </p>
            </div>
          </section>
        </article>

        <div className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#1a1816]/8">
          <div className={`${COLUMN} space-y-12`}>
            <div className="space-y-4">
              <p className="text-[0.8125rem] text-[#1a1816]/75 tracking-widest uppercase font-semibold">Share</p>
              <div className="flex flex-wrap gap-6">
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className={SHARE_CLASS}>LinkedIn</a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className={SHARE_CLASS}>Facebook</a>
                <CopyLinkButton url={url} className={SHARE_CLASS} />
              </div>
            </div>

            <nav aria-labelledby="related-heading" className="pt-8 border-t border-[#1a1816]/8 space-y-8">
              <h2 id="related-heading" className="text-[0.8125rem] text-[#1a1816]/75 tracking-widest uppercase font-semibold">Related</h2>
              <ul className="space-y-6">
                {RELATED.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="group block space-y-2">
                      <h3 className="text-[1.1875rem] font-normal text-[#1a1816] group-hover:text-[#6b1f1f] transition-colors">{item.title}</h3>
                      <p className="text-[0.9375rem] text-[#1a1816]/80 leading-relaxed">{item.summary}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="pt-8 border-t border-[#1a1816]/8 space-y-4">
              <Link href="/work" className="block"><span className={MORE_CLASS}>Explore business architecture work →</span></Link>
              <Link href="/martin" className="block"><span className={MORE_CLASS}>About Martin Dubreuil →</span></Link>
            </div>
          </div>
        </div>

        <div className="h-24 md:h-32" />
      </main>
    </>
  );
}
