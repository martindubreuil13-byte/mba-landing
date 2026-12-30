import { it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

/**
 * Runs the real SQL of the applied migration and its minimal-grants follow-up (and the rollback) in an in-memory Postgres: no network, no Supabase, no production.
 * The column list below must equal the TypeScript SnapshotRow keys (google-ai-snapshot-store.test.ts asserts the same list).
 */
const MIGRATION = readFileSync(`${process.cwd()}/supabase/migrations/20261227101641_wi_google_ai_snapshots.sql`, "utf8");
const MINIMAL_GRANTS = readFileSync(`${process.cwd()}/supabase/migrations/20261227101705_wi_google_ai_snapshots_minimal_grants.sql`, "utf8");
const ROLLBACK = readFileSync(`${process.cwd()}/docs/website-intelligence/rollback-google-ai-snapshots.sql`, "utf8");
export const COLUMNS = ["content_sha256", "countries", "days", "devices", "exported_on", "filters", "imported_at", "pages", "period_from", "period_to", "previous_sha256", "property", "revision", "search_type", "series", "summary", "warnings"];

const sha = (c) => c.repeat(64);
const days = (n) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ day: `2026-12-${String(i + 1).padStart(2, "0")}`, clicks: 0, impressions: i })));
const row = (o = {}) => ({ property: "https://example.invalid/", series: "generative_ai", revision: 1, content_sha256: sha("a"), previous_sha256: null, search_type: "web_text", period_from: "2026-12-01", period_to: "2026-12-28", exported_on: "2026-12-30", filters: "[]", days: days(3), pages: "[]", countries: "[]", devices: "[]", summary: "{}", warnings: "[]", ...o });
const insert = (db, r) => db.query(
  `insert into public.wi_google_ai_snapshots (property, series, revision, content_sha256, previous_sha256, search_type, period_from, period_to, exported_on, filters, days, pages, countries, devices, summary, warnings)
   values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb,$14::jsonb,$15::jsonb,$16::jsonb)`,
  [r.property, r.series, r.revision, r.content_sha256, r.previous_sha256, r.search_type, r.period_from, r.period_to, r.exported_on, r.filters, r.days, r.pages, r.countries, r.devices, r.summary, r.warnings]);
const rejects = async (promise, re, label) => assert.rejects(promise, re, label);

it("the migration creates a locked-down table with the right constraints, and its rollback and re-apply work", async () => {
  const db = new PGlite();
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    // Hosted Supabase gives service_role every right on new public tables through default privileges (found when the migration was applied):
    // reproduce that, so the follow-up that trims the extras is exercised too.
    await db.exec("alter default privileges in schema public grant all on tables to service_role");
    await db.exec(MIGRATION);
    const privs = async () => (await db.query(
      "select p from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p where has_table_privilege('service_role','public.wi_google_ai_snapshots',p) order by p")).rows.map((r) => r.p);
    assert.deepEqual(await privs(), ["DELETE", "INSERT", "REFERENCES", "SELECT", "TRIGGER", "TRUNCATE", "UPDATE"], "with hosted default privileges the first migration alone leaves extra rights");
    await db.exec(MINIMAL_GRANTS);
    assert.deepEqual(await privs(), ["INSERT", "SELECT", "UPDATE"], "after the follow-up the service role has SELECT, INSERT and UPDATE only");

    const cols = (await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='wi_google_ai_snapshots' order by column_name")).rows.map((r) => r.column_name);
    assert.deepEqual(cols, COLUMNS, "the table has exactly the columns the application writes");

    // A valid row, and its defaults.
    await insert(db, row());
    const got = (await db.query("select revision, imported_at is not null as stamped, jsonb_array_length(days) as n from public.wi_google_ai_snapshots")).rows[0];
    assert.deepEqual(got, { revision: 1, stamped: true, n: 3 });

    // One row per property and series: a second insert is a unique violation (the store reports it as a conflict).
    await rejects(insert(db, row({ content_sha256: sha("b") })), /duplicate key|unique/i, "primary key (property, series)");
    await insert(db, row({ property: "sc-domain:example.invalid" })); // a different property is a different row

    // Constraints.
    await rejects(insert(db, row({ property: "https://x.invalid/", series: "web" })), /series/i, "only the generative_ai series");
    await rejects(insert(db, row({ property: "https://y.invalid/", search_type: "web_multimodal" })), /search_type/i, "only text-based web");
    await rejects(insert(db, row({ property: "https://z.invalid/", content_sha256: "nothex" })), /content_sha256/i, "hash shape");
    await rejects(insert(db, row({ property: "https://z.invalid/", previous_sha256: "nothex" })), /previous_sha256/i, "previous hash shape");
    await rejects(insert(db, row({ property: "https://z.invalid/", revision: 0 })), /revision/i, "revision >= 1");
    await rejects(insert(db, row({ property: "https://z.invalid/", period_from: "2026-12-29", period_to: "2026-12-01" })), /period_order/, "period order");
    await rejects(insert(db, row({ property: "https://z.invalid/", days: "[]" })), /days_array/, "at least one day");
    await rejects(insert(db, row({ property: "https://z.invalid/", days: "{}" })), /days_array/, "days must be an array");
    await rejects(insert(db, row({ property: "https://z.invalid/", days: days(501) })), /days_array/, "at most 500 days");
    await rejects(insert(db, row({ property: "https://z.invalid/", pages: JSON.stringify(Array.from({ length: 1001 }, (_, i) => i)) })), /pages_array/, "at most 1000 pages");
    await rejects(insert(db, row({ property: "https://z.invalid/", devices: JSON.stringify(Array.from({ length: 11 }, (_, i) => i)) })), /devices_array/, "at most 10 devices");
    await rejects(insert(db, row({ property: "short" })), /property/i, "property length");

    // The optimistic replacement the store relies on: update where revision = expected.
    const ok = await db.query("update public.wi_google_ai_snapshots set revision = 2, content_sha256 = $1 where property = $2 and series = $3 and revision = $4 returning revision", [sha("c"), "https://example.invalid/", "generative_ai", 1]);
    assert.equal(ok.rows.length, 1);
    const lost = await db.query("update public.wi_google_ai_snapshots set revision = 3 where property = $1 and series = $2 and revision = $3 returning revision", ["https://example.invalid/", "generative_ai", 1]);
    assert.equal(lost.rows.length, 0, "a stale revision updates nothing, which the store reports as a conflict");

    // Access: only the service role. anon and authenticated can neither read nor write.
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      await rejects(db.query("select * from public.wi_google_ai_snapshots"), /permission denied/i, `${role} cannot read`);
      await rejects(insert(db, row({ property: "https://nope.invalid/" })), /permission denied/i, `${role} cannot write`);
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    assert.equal((await db.query("select count(*)::int as n from public.wi_google_ai_snapshots")).rows[0].n, 2, "the service role can read");
    await db.exec("reset role");

    // Rollback removes only this table, and the migration can be applied again.
    await db.exec(ROLLBACK);
    assert.equal((await db.query("select to_regclass('public.wi_google_ai_snapshots') as t")).rows[0].t, null);
    await db.exec(MIGRATION);
    await db.exec(MINIMAL_GRANTS);
    assert.equal((await db.query("select count(*)::int as n from public.wi_google_ai_snapshots")).rows[0].n, 0);
  } finally {
    await db.close();
  }
}, 60_000);
