"use server";

import { createClient } from "../lib/supabase/server";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const allowedSubjects = new Set(["spelling", "grammar", "vocabulary", "punctuation", "reading"]);

export async function syncOfflineActivityAction(event) {
  if (!event || typeof event !== "object" || !/^[0-9a-f-]{36}$/i.test(event.eventId || "")) return { ok:false };
  if (!allowedSubjects.has(event.subject) || !event.ownerId) return { ok:false, reason:"account_required" };
  const completedAt = Date.parse(event.completedAt);
  if (!Number.isFinite(completedAt) || completedAt > Date.now() + 5 * 60 * 1000) return { ok:false, reason:"invalid_event" };
  let quizSummary = null;
  if (event.quizSummary !== null && event.quizSummary !== undefined) {
    const { correct, total, answered } = event.quizSummary;
    if (![correct,total,answered].every(Number.isInteger) || total < 1 || total > 100 || correct < 0 || correct > answered || answered > total) return { ok:false, reason:"invalid_quiz_summary" };
    quizSummary = { correct, total, answered };
  }
  const supabase = isSupabaseConfigured() ? await createClient() : null;
  if (!supabase) return { ok:false, reason:"not_configured" };
  const { data:{ user }, error } = await supabase.auth.getUser();
  if (error || !user || user.id !== event.ownerId) return { ok:false, reason:"same_account_required" };
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { ok:false, reason:"not_configured" };
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL, serviceKey, { auth:{ autoRefreshToken:false, persistSession:false } });
  const { data, error:syncError } = await admin.rpc("sync_offline_activity", {
    p_student_id:user.id,
    p_event_id:event.eventId,
    p_subject:event.subject,
    p_kind:String(event.kind || "offline_practice").slice(0,24),
    p_title:String(event.title || "Offline learning activity").slice(0,120),
    p_content_id:String(event.contentId || "").slice(0,100),
    p_completed_at:new Date(completedAt).toISOString(),
    p_quiz_summary:quizSummary,
  });
  return { ok:!syncError, synced:!syncError, duplicate:!syncError && data === false };
}
