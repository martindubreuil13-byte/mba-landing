"use client";

import { useState } from "react";
import { Panel, ReportTable } from "@/app/components/admin/intelligence/parts";
import { SAMPLE_EXPORTS } from "@/app/lib/intelligence/ai-visibility-fixtures";
import {
  EXPORT_FORMAT_NOTE, MAX_NATIVE_BYTES, formatPercent, parseNativeExport, summarizeBing, summarizeGoogle,
  type BingDay, type BingPage, type GoogleDay, type GooglePage, type NativeSource, type NativeTable,
} from "@/app/lib/intelligence/native-reports-model";
import { BingFigures, GoogleFigures } from "./NativeReportView";
import { IllustrativeNote } from "./parts";

const COLUMNS: Record<`${NativeSource}:${NativeTable}`, string> = {
  "google:dates": "Date, Clicks, Impressions (CTR optional)",
  "google:pages": "Top pages (or Page), Clicks, Impressions (CTR optional)",
  "bing:dates": "Date, Citations (Cited pages optional)",
  "bing:pages": "Page, Citations",
};

const field = "mt-1 block w-full border border-[#1a1816]/15 bg-white px-3 py-2 text-sm normal-case tracking-normal";
const label = "block text-xs uppercase tracking-widest text-[#5a5049]";
const btn = "border border-[#1a1816]/15 bg-white px-3 py-2 text-xs uppercase tracking-widest hover:border-[#1a1816]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]";

/**
 * Read-only import preview. It parses a pasted or chosen export with the same validator the panel will use, entirely in
 * this browser: no server action, no request, no storage. Closing or reloading the page discards it.
 */
export default function ImportPreview() {
  const [source, setSource] = useState<NativeSource>("google");
  const [table, setTable] = useState<NativeTable>("dates");
  const [text, setText] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sample, setSample] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const expected = from && to ? { from, to } : undefined;
  const result = text.trim() ? parseNativeExport(source, table, text, expected) : null;

  function loadSample(key: keyof typeof SAMPLE_EXPORTS) {
    const s = SAMPLE_EXPORTS[key];
    const [src, tbl] = key.split(":") as [NativeSource, NativeTable];
    setSource(src); setTable(tbl); setText(s.csv); setFrom(s.expected.from); setTo(s.expected.to); setSample(true); setFileError(null);
  }

  async function onFile(file: File | undefined) {
    setFileError(null);
    if (!file) return;
    if (file.size > MAX_NATIVE_BYTES) return setFileError(`That file is ${(file.size / 1000).toFixed(0)} KB; the limit is ${MAX_NATIVE_BYTES / 1000} KB.`);
    setText(await file.text());
    setSample(false);
  }

  return (
    <div className="space-y-6">
      <p role="note" className="border border-[#1a1816]/15 bg-white px-4 py-3 text-sm text-[#1a1816]/75">
        <strong className="font-semibold uppercase tracking-widest">Read-only preview.</strong>{" "}
        This page checks an export in your browser and shows how it would appear. Nothing is uploaded, stored or sent anywhere, and no platform is contacted. Reloading clears it.
      </p>

      <div className="grid gap-4 bg-[#faf5eb] p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className={label}>Platform
          <select className={field} value={source} onChange={(e) => { setSource(e.target.value as NativeSource); setSample(false); }}>
            <option value="google">Google Search Console: Generative AI</option>
            <option value="bing">Bing Webmaster: AI Performance</option>
          </select>
        </label>
        <label className={label}>Export tab
          <select className={field} value={table} onChange={(e) => { setTable(e.target.value as NativeTable); setSample(false); }}>
            <option value="dates">Dates (one row per day)</option>
            <option value="pages">Pages (one row per page)</option>
          </select>
        </label>
        <label className={label}>Period starts (optional)
          <input type="date" className={field} value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className={label}>Period ends (optional)
          <input type="date" className={field} value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <p className="text-sm text-[#5a5049] sm:col-span-2 lg:col-span-4">
          Expected columns: <strong className="font-semibold text-[#1a1816]/80">{COLUMNS[`${source}:${table}`]}</strong>. Dates as YYYY-MM-DD; CTR as 2.5% or 0.025. {EXPORT_FORMAT_NOTE} Setting the period lets the preview list days the export is missing.
        </p>
      </div>

      <div>
        <label className={label} htmlFor="export-text">Export (CSV)</label>
        <textarea
          id="export-text" rows={9} spellCheck={false} value={text}
          onChange={(e) => { setText(e.target.value); setSample(false); }}
          className="mt-1 block w-full border border-[#1a1816]/15 bg-white p-3 font-mono text-xs leading-relaxed"
          placeholder={"Paste the exported CSV here, header row first."}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className={`${btn} cursor-pointer`}>
            Choose a CSV file
            <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {(Object.keys(SAMPLE_EXPORTS) as (keyof typeof SAMPLE_EXPORTS)[]).map((k) => (
            <button key={k} type="button" className={btn} onClick={() => loadSample(k)}>Load sample: {SAMPLE_EXPORTS[k].label}</button>
          ))}
          <button type="button" className={btn} onClick={() => { setText(""); setSample(false); setFileError(null); }}>Clear</button>
        </div>
        {fileError ? <p role="alert" className="mt-2 text-sm text-[#8a1c1c]">{fileError}</p> : null}
      </div>

      {sample ? <IllustrativeNote>This sample is synthetic. It exists to show the layout and the validation, and describes nothing real.</IllustrativeNote> : null}

      {!result ? (
        <p className="border border-dashed border-[#1a1816]/15 px-4 py-6 text-sm text-[#5a5049]">Nothing to check yet. Paste an export, choose a file, or load an illustrative sample.</p>
      ) : result.errors.length ? (
        <section aria-labelledby="preview-errors" className="border border-[#8a1c1c]/40 bg-white p-5">
          <h2 id="preview-errors" role="alert" className="font-serif text-2xl text-[#8a1c1c]">Not valid: {result.errors.length} problem{result.errors.length === 1 ? "" : "s"}</h2>
          <p className="mt-1 text-sm text-[#5a5049]">No summary is shown for an export that does not validate, and nothing from it is used.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{result.errors.slice(0, 25).map((e) => <li key={e}>{e}</li>)}</ul>
          {result.errors.length > 25 ? <p className="mt-2 text-sm text-[#5a5049]">…and {result.errors.length - 25} more.</p> : null}
        </section>
      ) : (
        <Preview result={result} expected={expected} />
      )}
    </div>
  );
}

function Preview({ result, expected }: { result: ReturnType<typeof parseNativeExport>; expected?: { from: string; to: string } }) {
  const parsed = result.parsed!;
  return (
    <section aria-labelledby="preview-ok" className="space-y-5">
      <div>
        <h2 id="preview-ok" className="font-serif text-2xl text-[#244a2e]">Valid: {parsed.rows.length} row{parsed.rows.length === 1 ? "" : "s"}</h2>
        <p className="mt-1 text-sm text-[#5a5049]">This is how the figures would be summarised in the panel. It is a preview of this paste only; no history is kept.</p>
        {result.warnings.length ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#5e3d00]" aria-label="Warnings">{result.warnings.slice(0, 15).map((w) => <li key={w}>{w}</li>)}</ul>
        ) : null}
      </div>
      {parsed.source === "google" && parsed.table === "dates" ? (
        <GoogleFigures data={{ summary: summarizeGoogle(parsed.rows as GoogleDay[], expected), days: parsed.rows as GoogleDay[], pages: [], warnings: [] }} />
      ) : parsed.source === "bing" && parsed.table === "dates" ? (
        <BingFigures data={{ summary: summarizeBing(parsed.rows as BingDay[], expected), days: parsed.rows as BingDay[], pages: [], warnings: [] }} />
      ) : (
        <PagesPreview rows={parsed.rows as (GooglePage | BingPage)[]} google={parsed.source === "google"} />
      )}
    </section>
  );
}

function PagesPreview({ rows, google }: { rows: (GooglePage | BingPage)[]; google: boolean }) {
  return (
    <Panel nested title="Pages" note="Rows as they would be listed. No total is shown because a Pages export does not have to add up to the daily figures.">
      <ReportTable label="Pages preview">
        <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
          <caption className="sr-only">Pages in the export</caption>
          <thead className="text-xs uppercase tracking-widest text-[#5a5049]"><tr><th scope="col" className="py-2 pr-4 font-normal">Page</th>{google ? <><th scope="col" className="pr-4 text-right font-normal">Impressions</th><th scope="col" className="pr-4 text-right font-normal">Clicks</th><th scope="col" className="text-right font-normal">CTR</th></> : <th scope="col" className="text-right font-normal">Citations</th>}</tr></thead>
          <tbody>
            {rows.slice(0, 50).map((r) => {
              const g = r as GooglePage;
              return (
                <tr key={r.page} className="border-t border-[#1a1816]/10">
                  <th scope="row" className="max-w-md py-2 pr-4 font-normal [overflow-wrap:anywhere]">{r.page}</th>
                  {google ? <><td className="pr-4 text-right">{g.impressions.toLocaleString("en-CA")}</td><td className="pr-4 text-right">{g.clicks.toLocaleString("en-CA")}</td><td className="text-right">{g.impressions > 0 ? formatPercent(g.clicks / g.impressions) : "Unavailable"}</td></> : <td className="text-right">{(r as BingPage).citations.toLocaleString("en-CA")}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ReportTable>
      {rows.length > 50 ? <p className="mt-2 text-xs text-[#5a5049]">Showing the first 50 of {rows.length} rows.</p> : null}
    </Panel>
  );
}
