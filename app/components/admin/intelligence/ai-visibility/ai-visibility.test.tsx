import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { illustrativePreviewEnabled, loadAnswerMonitoring, loadBingAi, loadGoogleAi } from "@/app/lib/intelligence/ai-visibility";
import { parseNativeExport } from "@/app/lib/intelligence/native-reports-model";
import { SAMPLE_EXPORTS } from "@/app/lib/intelligence/ai-visibility-fixtures";
import { AnswerMonitoringView } from "./AnswerMonitoringView";
import { BingReportView, GoogleReportView } from "./NativeReportView";
import ImportPreview from "./ImportPreview";
import { GlanceStrip } from "./GlanceStrip";

const DEV = {};
const ON = { WI_ILLUSTRATIVE_PREVIEW: "1" };
const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const root = process.cwd();
const read = (file: string) => readFileSync(join(root, file), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(rel);
  }
  return out;
}

describe("illustrative data is gated by a server flag and never reaches production", () => {
  it("is off by default and needs the exact flag value", () => {
    expect(illustrativePreviewEnabled(DEV)).toBe(false);
    expect(illustrativePreviewEnabled({ WI_ILLUSTRATIVE_PREVIEW: "true" })).toBe(false);
    expect(illustrativePreviewEnabled({ WI_ILLUSTRATIVE_PREVIEW: "0" })).toBe(false);
    expect(illustrativePreviewEnabled({ APP_ENV: "development", ...ON })).toBe(true);
  });

  it("cannot be switched on in production, on Vercel or elsewhere", () => {
    expect(illustrativePreviewEnabled({ VERCEL_ENV: "production", ...ON })).toBe(false);
    expect(illustrativePreviewEnabled({ APP_ENV: "production", ...ON })).toBe(false);
    expect(illustrativePreviewEnabled({ VERCEL: "1", VERCEL_ENV: "preview", ...ON })).toBe(true);
    for (const env of [{ VERCEL_ENV: "production", ...ON }, { APP_ENV: "production", ...ON }]) {
      expect(loadGoogleAi(env).status).toBe("unavailable");
      expect(loadBingAi(env).status).toBe("unavailable");
      expect(loadAnswerMonitoring(env).history).toBeNull();
    }
  });

  it("is read from the server environment only: the page takes no request parameter for it", () => {
    const page = read("app/admin/intelligence/ai-visibility/page.tsx");
    expect(page).toMatch(/illustrativePreviewEnabled\(\)/);
    expect(page).not.toMatch(/one\(params, "(data|illustrative|preview|demo)"\)/);
  });

  it("only the loader and the import preview import the fixtures", () => {
    const importers = walk("app").filter((f) => /ai-visibility-fixtures["']/.test(read(f)) && !f.includes(".test."));
    expect(importers.sort()).toEqual(["app/components/admin/intelligence/ai-visibility/ImportPreview.tsx", "app/lib/intelligence/ai-visibility.ts"]);
  });
});

describe("unavailable is never rendered as zero", () => {
  const sections = {
    google: html(<GoogleReportView state={loadGoogleAi(DEV)} />),
    bing: html(<BingReportView state={loadBingAi(DEV)} />),
    monitoring: html(<AnswerMonitoringView state={loadAnswerMonitoring(DEV)} />),
  };

  it("labels each section Unavailable and shows no figure", () => {
    for (const [name, out] of Object.entries(sections)) {
      expect(out, name).toContain("Unavailable");
      expect(out, name).not.toMatch(/>\s*0\s*</);
      expect(out, name).not.toMatch(/Illustrative data/);
    }
    expect(sections.google).toContain("No Search Console data is connected");
    expect(sections.bing).toContain("No Bing Webmaster data is connected");
    expect(sections.monitoring).toContain("No weekly history exists");
  });

  it("still shows source, last update, period, definitions and limitations when nothing is connected", () => {
    for (const [name, out] of Object.entries(sections)) {
      for (const label of ["Source", "Last update", "Period", "Metric definitions", "Limitations"]) expect(out, `${name}: ${label}`).toContain(label);
    }
    expect(sections.google).toContain("Never imported");
    expect(sections.monitoring).toContain("No run recorded");
  });

  it("shows the proposed question set, marked as not yet approved", () => {
    expect(sections.monitoring).toContain("Proposed, not yet approved");
    for (const id of ["U01", "U17", "U33", "U42", "U54", "U69", "B01", "B02", "B04"]) expect(sections.monitoring).toContain(id);
  });
});

describe("illustrative sections are labelled and keep the honesty rules", () => {
  const google = html(<GoogleReportView state={loadGoogleAi(ON)} />);
  const bing = html(<BingReportView state={loadBingAi(ON)} />);
  const monitoring = html(<AnswerMonitoringView state={loadAnswerMonitoring(ON)} />);

  it("carries an Illustrative label on every section", () => {
    for (const out of [google, bing, monitoring]) expect(out).toContain("Illustrative data.");
  });

  it("shows days not yet reported as missing, not zero", () => {
    expect(google).toContain("26 of 28");
    expect(google).toContain("2026-12-23, 2026-12-24");
    expect(bing).toContain("27 of 28");
  });

  it("says Google AI figures are part of Web search and Bing reports citations only", () => {
    expect(google).toMatch(/never add it to them/i);
    expect(google).toMatch(/Not extra traffic/);
    expect(bing).toMatch(/never converted into visits/);
  });

  it("keeps branded and unbranded questions in separate tables and marks a week that was not run", () => {
    expect(monitoring).toContain("Unbranded questions (6)");
    expect(monitoring).toContain("Branded questions (3)");
    expect(monitoring).toContain("One complete weekly assessment is 27 responses: 18 unbranded and 9 branded.");
    expect(monitoring).toContain("Not run. No figures exist for this week; this is not a zero.");
    expect(monitoring).toContain("Partial week");
    expect(monitoring).toContain("Example Advisory Ltd");
  });

  it("uses only fictional competitor names and no composite score", () => {
    expect(monitoring).not.toMatch(/\b(overall|composite|total) (visibility )?score\b/i);
    expect(monitoring).not.toMatch(/Dubreuil Advisory|Tony Robbins|McKinsey/);
  });
});

describe("the import preview is read-only and client-side", () => {
  const src = read("app/components/admin/intelligence/ai-visibility/ImportPreview.tsx");

  it("has no network, storage or server-action code", () => {
    for (const banned of ["fetch(", "XMLHttpRequest", "sendBeacon", "localStorage", "sessionStorage", "indexedDB", "use server", "getServiceClient", "supabase"]) {
      expect(src.includes(banned), banned).toBe(false);
    }
    expect(src.startsWith('"use client";')).toBe(true);
  });

  it("starts empty and says nothing is stored", () => {
    const out = html(<ImportPreview />);
    expect(out).toContain("Read-only preview.");
    expect(out).toContain("Nothing is uploaded, stored or sent anywhere");
    expect(out).toContain("Nothing to check yet");
  });

  it("every illustrative sample validates, with no warnings, through the same parser", () => {
    for (const [key, s] of Object.entries(SAMPLE_EXPORTS)) {
      const [source, table] = key.split(":") as ["google" | "bing", "dates" | "pages"];
      const r = parseNativeExport(source, table, s.csv, s.expected);
      expect(r.errors, key).toEqual([]);
      expect(r.warnings, key).toEqual([]);
    }
  });
});

describe("admin access", () => {
  it("both pages call requireAdmin, and the preview page is under the proxy-protected /admin path", () => {
    for (const file of ["app/admin/intelligence/ai-visibility/page.tsx", "app/admin/intelligence/ai-visibility/import-preview/page.tsx"]) {
      expect(existsSync(join(root, file))).toBe(true);
      expect(read(file)).toMatch(/await requireAdmin\(\)/);
    }
  });

  it("adds no API route, server action or collection change", () => {
    const touched = walk("app/components/admin/intelligence/ai-visibility").concat(["app/lib/intelligence/ai-visibility.ts", "app/lib/intelligence/native-reports-model.ts", "app/lib/intelligence/answer-monitoring-model.ts"]);
    for (const f of touched.filter((x) => !x.includes(".test."))) expect(read(f), f).not.toMatch(/"use server"|NextResponse|export async function (GET|POST)/);
  });
});

describe("the at-a-glance strip", () => {
  const items = [
    { id: "ai-referrals", title: "AI referrals", tone: "live" as const, status: "Measured here", headline: "120 AI referral sessions", detail: "4 with a confirmed lead. Last 30 days, UTC.", next: "Already live." },
    { id: "google-ai", title: "Google AI", tone: "unavailable" as const, status: "Not connected", headline: "Unavailable", detail: "Nothing has been imported. No figure exists.", next: "Phase 03B: import." },
  ];
  const out = html(<GlanceStrip items={items} progress="1 of 4 evidence sources connected. The others are unavailable until connected, and none is shown as zero." />);

  it("links each card to its section, names the status in text and states the progress", () => {
    expect(out).toContain('href="#ai-referrals"');
    expect(out).toContain('href="#google-ai"');
    expect(out).toContain("Not connected");
    expect(out).toContain("1 of 4 evidence sources connected");
  });

  it("shows an unconnected source as Unavailable and never as a zero figure", () => {
    expect(out).toContain("Unavailable");
    const google = out.slice(out.indexOf('href="#google-ai"'));
    expect(google).not.toMatch(/>0</);
    expect(google).not.toMatch(/\b0 (clicks|impressions|citations|sessions)/);
  });

  it("is wired into the page from computed state", () => {
    const page = read("app/admin/intelligence/ai-visibility/page.tsx");
    expect(page).toContain("<GlanceStrip");
    expect(page).toContain("weeklyPlanSize(");
    expect(page).toMatch(/of 4 evidence sources connected/);
  });
});
