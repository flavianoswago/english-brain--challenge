"use server";

import { createClient } from "../lib/supabase/server";
import { isSupabaseConfigured } from "../lib/supabase/config";

export async function getDownloadMaterials() {
  if (!isSupabaseConfigured()) return { materials:[], configured:false };
  const supabase = await createClient();
  if (!supabase) return { materials:[], configured:false };
  const { data:{ user } } = await supabase.auth.getUser();
  if (!user) return { materials:[], configured:true };
  const { data, error } = await supabase.from("learning_materials")
    .select("id,title,description,category,file_name,file_type,file_size,owner_id,is_published,created_at")
    .order("created_at",{ascending:false}).limit(300);
  return { materials:error?[]:data||[], configured:true };
}

export async function getDownloadManagerAccess() {
  if (!isSupabaseConfigured()) return { allowed:false, message:"Connect Supabase and run the downloads migration to enable teacher uploads." };
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  const allowed=["admin","teacher"].includes(user?.app_metadata?.role);
  return {allowed,userId:user?.id||null,role:user?.app_metadata?.role||"student",message:allowed?"":"Sign in as an authorized teacher or administrator to upload materials."};
}
