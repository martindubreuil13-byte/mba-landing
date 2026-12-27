"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/app/lib/supabase/admin-session";
import { SITE_URL } from "@/app/lib/seo";
import { MAX_UPLOAD_BYTES, processGoogleSnapshotUpload, type SnapshotFormState } from "@/app/lib/intelligence/google-ai-snapshot-action";
import { propertyHost } from "@/app/lib/intelligence/google-ai-snapshot-model";
import { supabaseSnapshotStore } from "@/app/lib/intelligence/google-ai-snapshots";

// Every action re-checks the admin session itself: the route guard in proxy.ts is not the only line of defence.
export async function googleSnapshotAction(_previous: SnapshotFormState, form: FormData): Promise<SnapshotFormState> {
  await requireAdmin();
  const file = form.get("export");
  const upload = file instanceof File && file.size > 0 ? file : null;
  const tooLarge = upload !== null && upload.size > MAX_UPLOAD_BYTES;
  const state = await processGoogleSnapshotUpload({
    bytes: upload && !tooLarge ? new Uint8Array(await upload.arrayBuffer()) : null,
    tooLarge,
    fileName: upload?.name ?? null,
    intent: form.get("intent") === "save" ? "save" : "check",
    confirmed: form.get("confirm") === "yes",
    siteHost: propertyHost(SITE_URL) ?? "",
    store: supabaseSnapshotStore(),
    now: new Date(),
  });
  if (state.status === "saved") {
    revalidatePath("/admin/intelligence/ai-visibility");
    revalidatePath("/admin/intelligence/ai-visibility/google-snapshot");
  }
  return state;
}
