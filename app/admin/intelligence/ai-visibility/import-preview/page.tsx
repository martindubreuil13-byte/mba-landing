import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/app/components/admin/AdminShell";
import ImportPreview from "@/app/components/admin/intelligence/ai-visibility/ImportPreview";
import { requireAdmin } from "@/app/lib/supabase/admin-session";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Check an export | AI Visibility | Website Intelligence" };
export const dynamic = "force-dynamic";

export default async function AiVisibilityImportPreviewPage() {
  await requireAdmin();
  return (
    <AdminShell>
      <header className="mb-7 border-t-4 border-[#6b1f1f] bg-[#faf5eb] px-5 py-6 text-[#1a1816] sm:px-8 sm:py-8">
        <p className="text-xs uppercase tracking-[0.25em] text-[#6b1f1f]">Website Intelligence · AI Visibility</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">Check an export</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5a5049]">
          A preview of how a Google Search Console or Bing Webmaster export would be validated and summarised. It is for checking a file before any connection is built.
        </p>
      </header>
      <Link href="/admin/intelligence/ai-visibility#google-ai" className="mb-6 inline-block text-xs uppercase tracking-widest text-[#6b1f1f]">← Back to AI Visibility</Link>
      <p className="mb-6 max-w-3xl text-sm text-[#5a5049]">
        This page never saves anything. To keep a Google &ldquo;Generative AI features&rdquo; export as the dashboard snapshot, use{" "}
        <Link href="/admin/intelligence/ai-visibility/google-snapshot" className="font-semibold text-[#6b1f1f] underline underline-offset-4">Save a Google snapshot</Link>.
      </p>
      <ImportPreview />
    </AdminShell>
  );
}
