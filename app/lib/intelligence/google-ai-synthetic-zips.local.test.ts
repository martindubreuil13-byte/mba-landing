import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { syntheticGoogleAiExport } from "./google-ai-synthetic-export";

/**
 * LOCAL ONLY, skipped unless SYNTH_OUT_DIR is set. Writes SYNTHETIC export zips (invented numbers, fictional pages) for
 * trying the admin snapshot page against the local preview mock:
 *   SYNTH_OUT_DIR=/some/empty/dir npx vitest run app/lib/intelligence/google-ai-synthetic-zips.local.test.ts
 * They carry this site's public property name in the file name (the page checks it); nothing in them is real.
 */
const out = process.env.SYNTH_OUT_DIR;
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const PROPERTY = "https___modernbusinessarchitect.com_";

describe.skipIf(!out)("synthetic export zips for the local preview", () => {
  it("writes the scenarios", () => {
    const scenarios: Record<string, ReturnType<typeof syntheticGoogleAiExport>> = {
      fresh: syntheticGoogleAiExport({ to: day(-3), exportedOn: day(-1), property: PROPERTY }),
      stale: syntheticGoogleAiExport({ to: day(-20), exportedOn: day(-18), property: PROPERTY }),
      older: syntheticGoogleAiExport({ to: day(-30), exportedOn: day(-28), property: PROPERTY }),
      filtered: syntheticGoogleAiExport({ to: day(-3), exportedOn: day(-1), property: PROPERTY, filters: [{ filter: "Search type", value: "Web (text-based)" }, { filter: "Date", value: "Last 28 days" }, { filter: "Page", value: "Contains: /answers" }] }),
      web: syntheticGoogleAiExport({ to: day(-3), exportedOn: day(-1), property: PROPERTY }),
    };
    for (const [name, e] of Object.entries(scenarios)) {
      const dir = join(out as string, name);
      mkdirSync(dir, { recursive: true });
      const fileName = name === "web" ? e.fileName.replace("-Generative-AI-Features", "") : e.fileName;
      writeFileSync(join(dir, fileName), e.bytes);
    }
    expect(Object.keys(scenarios)).toHaveLength(5);
  });
});
