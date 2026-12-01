"use server";

import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const validSubjects = new Set(["spelling","grammar","vocabulary","punctuation","reading"]);

export async function saveLearningActivity(activity) {
  if (!isSupabaseConfigured() || !activity || !validSubjects.has(activity.moduleId)) return { ok:false };
  const supabase = await createClient();
  if (!supabase) return { ok:false };
  const { data:{ user }, error } = await supabase.auth.getUser();
  if (error || !user) return { ok:false };
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { ok:false };
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
  const { error:saveError } = await admin.rpc("record_learning_activity",{
    p_student_id:user.id,
    p_subject:activity.moduleId,
    p_activity:{kind:String(activity.kind || "practice").slice(0,20),title:String(activity.title || "Learning activity").slice(0,160),difficulty:String(activity.difficulty || "Beginner").slice(0,24)},
  });
  return {ok:!saveError};
}
