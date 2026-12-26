import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { resolveRange } from "@/app/lib/intelligence/ranges";

vi.mock("@/app/components/admin/AdminShell", () => ({ default: ({ children }: { children: React.ReactNode }) => <div data-shell>{children}</div> }));
import IntelligenceFrame from "./IntelligenceFrame";

const range = resolveRange({ range: "30d" });
const render = (variant?: "default" | "executive") =>
  renderToStaticMarkup(<IntelligenceFrame active="ai" range={range} collectionStart="2026-11-02T08:00:00Z" variant={variant}><p>body</p></IntelligenceFrame>);

describe("IntelligenceFrame: the default variant is what every other tab uses", () => {
  const out = render();
  it("keeps the full header, the five visible range buttons and the original Custom form", () => {
    expect(out).toContain("First-party, cookieless measurement of this website");
    for (const label of ["Today", "Yesterday", "Last 7 days", "Last 30 days", "Last 90 days"]) expect(out).toContain(label);
    expect(out).toContain(">Custom</button>");
    expect(out).toContain("Showing <strong");
  });
  it("shows none of the executive-only controls", () => {
    expect(out).not.toContain("Custom dates");
    expect(out).not.toContain("Custom range");
    expect(out).not.toContain("How visible the business is");
    expect(out).not.toContain("overflow-x-auto");
    expect(render("default")).toBe(out);
  });
});

describe("IntelligenceFrame: the executive variant", () => {
  const out = render("executive");
  it("has one compact period selector for small screens, collapsed, with presets and an on-demand custom range", () => {
    const mobile = out.slice(out.indexOf('class="group relative sm:hidden"') - 10, out.indexOf("hidden sm:block"));
    expect(mobile).toContain("sm:hidden");
    expect(mobile).toContain("Period");
    expect(mobile).toContain("Last 30 days");
    expect(mobile).toContain("Custom range");
    for (const label of ["Today", "Yesterday", "Last 7 days", "Last 90 days"]) expect(mobile).toContain(label);
    const first = mobile.slice(mobile.indexOf("<details"), mobile.indexOf(">", mobile.indexOf("<details")));
    expect(first).not.toMatch(/\sopen(=|\s|$)/);
  });
  it("keeps the segmented control and custom dates for larger screens", () => {
    const desktop = out.slice(out.indexOf("hidden sm:block"));
    expect(desktop).toContain("Custom dates");
    expect(desktop).toContain("Showing <strong");
  });
  it("marks the current range with aria-current in both layouts", () => {
    expect((out.match(/aria-current="true"/g) ?? []).length).toBe(2);
  });
  it("keeps the explanation of the period, anonymity and UTC available on small screens", () => {
    const mobile = out.slice(0, out.indexOf("hidden sm:block"));
    expect(mobile).toContain("Counts are anonymous per-tab sessions, not people, and all days are UTC.");
    expect(mobile).toContain("Collection began 2026-11-02.");
  });
  it("keeps the view tabs in one scrollable row on small screens", () => {
    expect(out).toContain("overflow-x-auto");
    expect(out).toContain('aria-label="Website Intelligence views"');
  });
});
