import { eachDay } from "./native-reports-model";
import { PROPOSED_QUESTION_SET, type Observation } from "./answer-monitoring-model";

/**
 * ILLUSTRATIVE, SYNTHETIC DATA. Every number, date of capture and competitor name here is invented so the dashboard layout
 * and the import validation can be demonstrated. None of it was read from Google, Bing, an AI assistant or this site's
 * analytics. Competitor names are deliberately fictional. Nothing in this file may be written to a database or shown outside
 * a preview that carries the "Illustrative" label (see illustrativePreviewEnabled in ai-visibility.ts).
 */
export const ILLUSTRATIVE_CAPTURED = "2026-12-25";

// Small deterministic generator so the fixtures are identical on every run.
function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const PAGE_WEIGHTS: [string, number][] = [
  ["/answers/how-to-reach-more-potential-customers", 5],
  ["/answers", 3],
  ["/thinking/how-to-define-your-ideal-customer", 3],
  ["/answers/how-do-i-find-a-business-idea", 2.5],
  ["/answers/how-should-i-use-ai-in-my-business", 2],
  ["/martin", 1.5],
  ["/resources/business-idea-reality-check", 1.5],
];

function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => Math.floor((total * w) / sum));
  parts[0] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

// --- Google: expected period 2026-11-27 to 2026-12-24; the last two days are not reported yet (reporting lag) -----------
export const GOOGLE_EXPECTED = { from: "2026-11-27", to: "2026-12-24" };
const googleDays = eachDay("2026-11-27", "2026-12-22");
const gr = lcg(20261225);
const googleRows = googleDays.map((day) => {
  const weekend = [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());
  const impressions = Math.round((weekend ? 22 : 46) + gr() * 30);
  const clicks = Math.min(impressions, Math.round(impressions * (0.018 + gr() * 0.04)));
  return { day, impressions, clicks };
});
export const GOOGLE_DATES_CSV = ["Date,Clicks,Impressions,CTR", ...googleRows.map((r) => `${r.day},${r.clicks},${r.impressions},${((r.clicks / r.impressions) * 100).toFixed(1)}%`)].join("\n");

const gTotalClicks = googleRows.reduce((a, r) => a + r.clicks, 0);
const gTotalImpr = googleRows.reduce((a, r) => a + r.impressions, 0);
const gPageImpr = allocate(gTotalImpr, PAGE_WEIGHTS.map(([, w]) => w));
const gPageClicks = allocate(gTotalClicks, PAGE_WEIGHTS.map(([, w]) => w)).map((c, i) => Math.min(c, gPageImpr[i]));
export const GOOGLE_PAGES_CSV = ["Top pages,Clicks,Impressions,CTR", ...PAGE_WEIGHTS.map(([page], i) => `https://example.invalid${page},${gPageClicks[i]},${gPageImpr[i]},${gPageImpr[i] ? ((gPageClicks[i] / gPageImpr[i]) * 100).toFixed(1) : "0.0"}%`)].join("\n");

// --- Bing: expected period 2026-11-27 to 2026-12-24; the last day is not reported yet -----------------------------------
export const BING_EXPECTED = { from: "2026-11-27", to: "2026-12-24" };
const br = lcg(1224);
const bingRows = eachDay("2026-11-27", "2026-12-23").map((day) => {
  const citations = Math.floor(br() * 7); // a platform-reported 0 is a real zero
  return { day, citations, cited: citations === 0 ? 0 : Math.min(citations, 1 + Math.floor(br() * 3)) };
});
export const BING_DATES_CSV = ["Date,Citations,Cited pages", ...bingRows.map((r) => `${r.day},${r.citations},${r.cited}`)].join("\n");
const bTotal = bingRows.reduce((a, r) => a + r.citations, 0);
const bPage = allocate(bTotal, PAGE_WEIGHTS.map(([, w]) => w));
export const BING_PAGES_CSV = ["Page,Citations", ...PAGE_WEIGHTS.map(([page], i) => `https://example.invalid${page},${bPage[i]}`)].join("\n");

// --- AI answer monitoring: 8 weeks, 8 questions, 3 platforms ------------------------------------------------------------
export const MONITORING_PLATFORMS = ["ChatGPT", "Gemini", "Perplexity"];
export const MONITORING_WEEKS = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
const FICTIONAL_COMPETITORS = ["Example Advisory Ltd", "Sample Coaching Group", "Placeholder Partners", "Illustrative Mentors Inc.", "Fictional Founders Club"];
const NOT_RUN_WEEK = "2026-11-09"; // nothing was run this week: shown as "not run", never as zero
const BLOCKED = { week: "2026-11-23", platform: "Perplexity" }; // one platform blocked for one week

function buildObservations(): Observation[] {
  const r = lcg(777);
  const out: Observation[] = [];
  MONITORING_WEEKS.forEach((week, w) => {
    for (const q of PROPOSED_QUESTION_SET.questions) {
      for (const platform of MONITORING_PLATFORMS) {
        if (week === NOT_RUN_WEEK || (week === BLOCKED.week && platform === BLOCKED.platform)) {
          out.push({ week, question_id: q.id, platform, ran: false, mentioned: null, cited: null, recommended: null, competitors: [] });
          continue;
        }
        const branded = q.kind === "branded";
        const lift = w * (branded ? 0.01 : 0.02);
        const mentioned = r() < (branded ? 0.88 : 0.06) + lift;
        const cited = r() < (branded ? 0.55 : 0.1) + lift;
        const wantsRecommendation = q.intent === "Recommendation" || q.id === "B04";
        const recommended = r() < 0.04 ? null : mentioned && wantsRecommendation && r() < 0.5;
        const n = branded ? (r() < 0.12 ? 1 : 0) : q.intent === "Recommendation" ? 2 + Math.floor(r() * 2) : Math.floor(r() * 2);
        const competitors = [...new Set(Array.from({ length: n }, () => FICTIONAL_COMPETITORS[Math.floor(r() * FICTIONAL_COMPETITORS.length)]))];
        out.push({ week, question_id: q.id, platform, ran: true, mentioned, cited, recommended, competitors });
      }
    }
  });
  return out;
}
export const MONITORING_OBSERVATIONS: Observation[] = buildObservations();

/** Clearly synthetic export samples for the import preview buttons. */
export const SAMPLE_EXPORTS = {
  "google:dates": { label: "Google, Dates tab (illustrative)", csv: GOOGLE_DATES_CSV, expected: GOOGLE_EXPECTED },
  "google:pages": { label: "Google, Pages tab (illustrative)", csv: GOOGLE_PAGES_CSV, expected: GOOGLE_EXPECTED },
  "bing:dates": { label: "Bing, Dates (illustrative)", csv: BING_DATES_CSV, expected: BING_EXPECTED },
  "bing:pages": { label: "Bing, Pages (illustrative)", csv: BING_PAGES_CSV, expected: BING_EXPECTED },
} as const;
