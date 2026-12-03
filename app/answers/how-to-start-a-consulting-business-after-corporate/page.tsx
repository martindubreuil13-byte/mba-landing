import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import Navigation from "@/app/components/Navigation";
import { SITE_URL } from "@/app/lib/seo";
import CopyLinkButton from "./CopyLinkButton";
import { BYLINE, CLOSING_INVITATION, CLOSING_QUESTION, CTA_HREF, HEADLINE, INTRO, PATH, PUBLISHED, PUBLISHED_LABEL, RELATED, SECTIONS, STANDFIRST } from "./content";

// A server component on purpose: the whole article is in the initial HTML and nothing starts hidden.

const H2_STYLE = { fontSize: "1.5rem", fontWeight: "300", marginTop: "3rem", marginBottom: "1.75rem", lineHeight: "1.4", color: "#1a1816" } as const;
const LINK_CLASS = "text-[#6b1f1f] border-b border-[#6b1f1f] hover:text-[#6b1f1f]/80 hover:border-[#6b1f1f]/80 transition-colors";
const SHARE_CLASS = "text-sm font-semibold tracking-widest uppercase text-[#6b1f1f] border-b-2 border-[#6b1f1f] pb-1 transition-all hover:border-[#6b1f1f]/60";
const MORE_CLASS = "text-sm font-semibold tracking-widest uppercase text-[#1a1816]/60 border-b-2 border-[#1a1816]/30 pb-1 transition-all hover:text-[#1a1816] hover:border-[#1a1816]/60";

const url = `${SITE_URL}${PATH}`;
const encodedUrl = encodeURIComponent(url);

// Renders the content module's inline markup: **bold** and [text](href).
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let n = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${n++}`;
    if (match[1] !== undefined) nodes.push(<strong key={key}>{renderInline(match[1], key)}</strong>);
    else nodes.push(<Link key={key} href={match[3]} className={LINK_CLASS}>{match[2]}</Link>);
    last = pattern.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

// Renders blocks separated by blank lines: paragraphs and "- " lists.
function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={i} style={{ marginBottom: "1.75rem", paddingLeft: "1.5rem", listStyleType: "disc" }}>
              {lines.map((line, j) => <li key={j} style={{ marginBottom: "0.35rem" }}>{renderInline(line.slice(2), `u${i}-${j}`)}</li>)}
            </ul>
          );
        }
        return (
          <p key={i} style={{ marginBottom: "1.75rem" }}>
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
            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#6b1f1f] font-semibold mb-6">Answer</p>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight tracking-tight mb-8">{HEADLINE}</h1>
                <p className="text-lg md:text-xl italic leading-relaxed text-[#1a1816]/65 mb-6">{STANDFIRST}</p>
              </div>
              <div className="border-t border-[#1a1816]/8 pt-8 flex flex-col gap-1">
                <p className="text-sm text-[#1a1816]/75">{BYLINE}</p>
                <p className="text-sm text-[#1a1816]/65"><time dateTime={PUBLISHED}>{PUBLISHED_LABEL}</time></p>
              </div>
            </div>
          </header>

          <div className="w-full px-6 md:px-12 lg:px-16 pb-24 md:pb-32">
            <div className="max-w-3xl mx-auto" style={{ fontSize: "1.125rem", lineHeight: "1.8", color: "#1a1816" }}>
              <Paragraphs text={INTRO} />
              {SECTIONS.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-24">
                  <h2 id={`${section.id}-heading`} style={H2_STYLE}>{section.heading}</h2>
                  <Paragraphs text={section.body} />
                </section>
              ))}
            </div>
          </div>

          <section aria-labelledby="lets-talk-heading" className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#1a1816]/8">
            <div className="max-w-3xl mx-auto space-y-8">
              <h2 id="lets-talk-heading" className="text-2xl md:text-3xl lg:text-4xl font-light italic leading-snug text-[#1a1816]">{CLOSING_QUESTION}</h2>
              <p className="text-lg italic leading-relaxed">
                <Link href={CTA_HREF} className={LINK_CLASS}>{CLOSING_INVITATION}</Link>
              </p>
            </div>
          </section>
        </article>

        <div className="w-full px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#1a1816]/8">
          <div className="max-w-3xl mx-auto space-y-12">
            <div className="space-y-4">
              <p className="text-sm text-[#1a1816]/60 tracking-widest uppercase">Share</p>
              <div className="flex flex-wrap gap-6">
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className={SHARE_CLASS}>LinkedIn</a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer" className={SHARE_CLASS}>Facebook</a>
                <CopyLinkButton url={url} className={SHARE_CLASS} />
              </div>
            </div>

            <nav aria-labelledby="related-heading" className="pt-8 border-t border-[#1a1816]/8 space-y-8">
              <h2 id="related-heading" className="text-sm text-[#1a1816]/60 tracking-widest uppercase">Related</h2>
              <ul className="space-y-6">
                {RELATED.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="group block space-y-2">
                      <h3 className="text-lg font-light text-[#1a1816] group-hover:text-[#6b1f1f] transition-colors">{item.title}</h3>
                      <p className="text-sm text-[#1a1816]/65 leading-relaxed">{item.summary}</p>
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
