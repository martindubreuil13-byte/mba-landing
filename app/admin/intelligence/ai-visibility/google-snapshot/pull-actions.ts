"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/app/lib/supabase/admin-session";
import { runGooglePull, type PullResult } from "@/app/lib/intelligence/google-pull";
import { supabasePullStore } from "@/app/lib/intelligence/google-pull-store";

// Takes nothing from the browser: the property, window and credential are all fixed on the server.
export async function googlePullAction(): Promise<PullResult> {
  await requireAdmin();
  const result = await runGooglePull({ store: supabasePullStore(), now: new Date() });
  revalidatePath("/admin/intelligence/ai-visibility");
  revalidatePath("/admin/intelligence/ai-visibility/google-snapshot");
  return result;
}
