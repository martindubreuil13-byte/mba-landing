import { it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

/** Runs the recorded migration SQL and its rollback in an in-memory Postgres: no network, no Supabase, no production. */
const SQL = readFileSync(`${process.cwd()}/supabase/migrations/20261230132052_wi_google_daily_pull.sql`, "utf8");
const ROLLBACK = readFileSync(`${process.cwd()}/docs/website-intelligence/rollback-google-daily-pull.sql`, "utf8");
const P = "https://example.invalid/";
const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";

it("grants are minimal, pulls are exclusive, atomic and idempotent, and rollback works", async () => {
  const db = new PGlite();
  const claim = async (token) => (await db.query("select public.wi_google_claim_pull($1,$2) as r", [P, token])).rows[0].r;
  const apply = async (token, rows, from = "2026-12-01", to = "2026-12-28") => (await db.query("select public.wi_google_apply_pull($1,$2,$3,$4,$5::jsonb) as r", [P, token, from, to, JSON.stringify(rows)])).rows[0].r;
  const later = () => db.exec("update public.wi_google_pull_state set last_attempt_at = now() - interval '2 minutes'");
  const all = async () => (await db.query("select series, to_char(day,'YYYY-MM-DD') as day, clicks, impressions from public.wi_google_daily order by series, day")).rows;
  const r = (series, day, clicks, impressions) => ({ series, day, clicks, impressions });
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    // Reproduce hosted Supabase: every role gets every right on new tables and functions by default.
    await db.exec("alter default privileges in schema public grant all on tables to anon, authenticated, service_role");
    await db.exec("alter default privileges in schema public grant execute on functions to anon, authenticated, service_role");
    await db.exec(SQL);

    for (const table of ["wi_google_daily", "wi_google_pull_state"]) {
      const privs = async (role) => (await db.query("select p from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p where has_table_privilege($1,$2,p) order by p", [role, `public.${table}`])).rows.map((x) => x.p);
      assert.deepEqual(await privs("service_role"), ["INSERT", "SELECT", "UPDATE"]);
      assert.deepEqual(await privs("anon"), []);
      assert.deepEqual(await privs("authenticated"), []);
      assert.equal((await db.query("select relrowsecurity as on from pg_class where relname=$1", [table])).rows[0].on, true);
    }
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      await assert.rejects(claim(A), /permission denied/);
      await assert.rejects(apply(A, []), /permission denied/);
      await assert.rejects(db.query("select * from public.wi_google_daily"), /permission denied/);
      await db.exec("reset role");
    }

    await db.exec("set role service_role");
    assert.equal(await claim(A), "claimed");
    assert.equal(await claim(B), "busy");
    assert.equal(await apply(B, []), "lost_lease", "another token cannot write");
    const first = [r("generative_ai", "2026-12-20", 1, 5), r("web", "2026-12-20", 4, 50), r("web", "2026-12-21", 2, 40)];
    assert.equal(await apply(A, first), "ok");
    assert.equal(await apply(A, first), "lost_lease", "the lease is released once used");
    assert.equal(await claim(B), "cooldown");

    // The same data again: same rows, same values, no duplicates.
    await later();
    assert.equal(await claim(B), "claimed");
    assert.equal(await apply(B, first), "ok");
    assert.equal((await all()).length, 3);
    // An overlapping pull with revised and new days updates and adds; a day it omits is kept, not deleted or zeroed.
    await later();
    await claim(A);
    assert.equal(await apply(A, [r("web", "2026-12-21", 3, 45), r("web", "2026-12-22", 1, 30)]), "ok");
    assert.deepEqual((await all()).map((x) => `${x.series} ${x.day} ${x.impressions}`), ["generative_ai 2026-12-20 5", "web 2026-12-20 50", "web 2026-12-21 45", "web 2026-12-22 30"]);

    // All or nothing: AI above the (stored) Web figure refuses the whole pull.
    const before = await all();
    await later();
    await claim(B);
    await assert.rejects(apply(B, [r("web", "2026-12-23", 1, 10), r("generative_ai", "2026-12-21", 0, 46)]), /wi_ai_exceeds_web/);
    await assert.rejects(apply(B, [r("web", "2027-01-05", 0, 1)]), /wi_bad_pull/, "outside the window");
    await assert.rejects(apply(B, [], "2026-01-01", "2026-12-28"), /wi_bad_pull/, "window bound");
    await assert.rejects(apply(B, [r("web", "2026-12-23", 2, 1)]), /clicks_within_impressions/);
    await assert.rejects(apply(B, [r("bing", "2026-12-23", 0, 1)]), /series/);
    assert.deepEqual(await all(), before);
    // A lease that expired cannot write late, and a new pull can take over.
    await db.exec("reset role");
    await db.exec("update public.wi_google_pull_state set lease_until = now() - interval '1 second', last_attempt_at = now() - interval '5 minutes'");
    await db.exec("set role service_role");
    assert.equal(await apply(B, first), "lost_lease");
    assert.equal(await claim(A), "claimed");
    await db.exec("reset role");

    await db.exec(ROLLBACK);
    assert.equal((await db.query("select to_regclass('public.wi_google_daily') as t")).rows[0].t, null);
    assert.equal((await db.query("select count(*)::int as n from pg_proc where proname like 'wi_google_%'")).rows[0].n, 0);
    await db.exec(SQL);
  } finally {
    await db.close();
  }
}, 60_000);
