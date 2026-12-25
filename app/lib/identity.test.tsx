import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

import ArticleOnly from "@/app/components/identity/ArticleOnly";
import AuthorAttribution from "@/app/components/identity/AuthorAttribution";
import { DISCIPLINE_SUMMARY, IDENTITY_STATEMENT, LINKEDIN_URL, PRINCIPAL_ROLE, SUBSTACK_URL, WHO_HE_WORKS_WITH } from "@/app/lib/identity";
import { siteStructuredData } from "@/app/site-structured-data";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Claims the owner has not yet confirmed. They must not appear in the new identity copy or structured data until he does.
const UNCONFIRMED = /certified|\bMBA\b|master|20\+|more than 20|serial entrepreneur|MINDRA|AI coach|AI coaching/i;

describe("professional identity", () => {
  it("states the approved positioning and nothing the owner has not confirmed", () => {
    expect(IDENTITY_STATEMENT).toBe("Martin Dubreuil is a Business Architect & Business Coach, specializing in entrepreneurship and AI-enabled businesses.");
    for (const text of [IDENTITY_STATEMENT, DISCIPLINE_SUMMARY, WHO_HE_WORKS_WITH, JSON.stringify(siteStructuredData)]) {
      expect(text).not.toMatch(UNCONFIRMED);
    }
  });

  it("describes the person and business in the site-wide graph with unique, resolvable nodes", () => {
    const graph = siteStructuredData["@graph"] as Record<string, unknown>[];
    const ids = graph.map((n) => n["@id"]);
    expect(new Set(ids).size).toBe(ids.length);
    const person = graph.find((n) => n["@type"] === "Person")!;
    const business = graph.find((n) => n["@type"] === "ProfessionalService")!;
    expect(person.jobTitle).toBe(PRINCIPAL_ROLE);
    expect(person.description).toBe(IDENTITY_STATEMENT);
    expect(person.sameAs).toEqual([LINKEDIN_URL, SUBSTACK_URL]);
    expect(person.worksFor).toEqual({ "@id": business["@id"] });
    expect(business.founder).toEqual({ "@id": person["@id"] });
    expect((person.knowsAbout as string[]).length).toBeGreaterThan(3);
  });
});

describe("author attribution", () => {
  it("names the author, links to the About page and states the same identity", () => {
    const html = renderToStaticMarkup(<AuthorAttribution />);
    expect(html).toContain('href="/martin"');
    expect(html).toContain("Martin Dubreuil");
    expect(html).toContain("Business Architect &amp; Business Coach");
  });

  it("shows on an article but not on the section index", () => {
    const render = (pathname: string, base: string) => {
      nav.pathname = pathname;
      return renderToStaticMarkup(<ArticleOnly base={base}><span>author</span></ArticleOnly>);
    };
    expect(render("/answers/how-to-reach-more-potential-customers", "/answers")).toContain("author");
    expect(render("/thinking/the-business-architects-frame", "/thinking")).toContain("author");
    expect(render("/answers", "/answers")).toBe("");
    expect(render("/answers/", "/answers")).toBe("");
    expect(render("/thinking", "/thinking")).toBe("");
  });
});

describe("structured data on the Answers", () => {
  it("emits the /answers page node once, from the index page only, and never from the section layout", () => {
    const layout = read("app/answers/layout.tsx");
    expect(layout).not.toContain("#webpage");
    expect(layout).not.toContain("application/ld+json");
    expect(layout).not.toContain("PageStructuredData");
    const index = read("app/answers/page.tsx");
    expect((index.match(/<PageStructuredData/g) ?? []).length).toBe(1);
    expect(index).toContain('path="/answers"');
  });
});
