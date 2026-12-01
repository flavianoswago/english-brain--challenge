"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured, getSiteUrl } from "../lib/supabase/config";
import { createClient } from "../lib/supabase/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordIsStrong = (password) => password.length >= 8 && /[a-z]/i.test(password) && /\d/.test(password);
const missingSetup = "Authentication is not configured yet. Add the Supabase values from .env.example, then restart the app.";

export async function registerStudent(_previousState, formData) {
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  const acceptedTerms = formData.get("terms") === "on";

  if (fullName.length < 2 || fullName.length > 100) return { error:"Enter your full name (2 to 100 characters)." };
  if (!emailPattern.test(email)) return { error:"Enter a valid email address." };
  if (!passwordIsStrong(password)) return { error:"Use at least 8 characters, including a letter and a number." };
  if (password !== confirmPassword) return { error:"Your passwords do not match." };
  if (!acceptedTerms) return { error:"Please agree to the Terms and Conditions to continue." };
  if (!isSupabaseConfigured()) return { error:missingSetup };

  const supabase = await createClient();
  let registration;
  try {
    registration = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name:fullName },
        emailRedirectTo: `${getSiteUrl()}/auth/callback?next=%2Fdashboard`,
      },
    });
  } catch {
    return { error:"We could not reach the authentication service. Check your Supabase settings and try again." };
  }
  const { data, error } = registration;

  if (error) return { error:"We could not create the account. Check the details and try again." };
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }
  return { success:`Account created. Check ${email} for the verification link before signing in.` };
}

export async function loginStudent(_previousState, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!emailPattern.test(email)) return { error:"Enter a valid email address." };
  if (!password) return { error:"Enter your password." };
  if (!isSupabaseConfigured()) return { error:missingSetup };

  const supabase = await createClient({rememberMe:formData.get("remember") === "on"});
  let login;
  try {
    login = await supabase.auth.signInWithPassword({ email, password });
  } catch {
    return { error:"We could not reach the authentication service. Check your connection and try again." };
  }
  const { error } = login;
  if (error) return { error:"Email or password was not recognized. If you just registered, verify your email first." };
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function updateStudentProfile(_previousState, formData) {
  const fullName = String(formData.get("fullName") || "").trim();
  const learningLevel = String(formData.get("learningLevel") || "");
  const learningGoal = String(formData.get("learningGoal") || "").trim();
  if (fullName.length < 2 || fullName.length > 100) return { error:"Enter a name between 2 and 100 characters." };
  if (!["Beginner","Intermediate","Advanced"].includes(learningLevel)) return { error:"Choose a valid learning level." };
  if (learningGoal.length > 160) return { error:"Keep your learning goal under 160 characters." };

  const supabase = await createClient();
  if (!supabase) return { error:missingSetup };
  try {
    const { data:{ user }, error:userError } = await supabase.auth.getUser();
    if (userError || !user) return { error:"Please sign in again to update your profile." };
    const { error:authError } = await supabase.auth.updateUser({ data:{ full_name:fullName } });
    if (authError) return { error:"Your profile could not be updated. Please try again." };
    const { error:profileError } = await supabase.from("students").update({
      full_name:fullName,
      profile_information:{ learning_level:learningLevel, learning_goal:learningGoal },
    }).eq("student_id",user.id);
    if (profileError) return { error:"Your name was updated, but profile details could not be saved. Please retry." };
    revalidatePath("/dashboard");
    return { success:"Profile saved." };
  } catch {
    return { error:"We could not reach your profile service. Please try again." };
  }
}

export async function requestPasswordReset(_previousState, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!emailPattern.test(email)) return { error:"Enter a valid email address." };
  if (!isSupabaseConfigured()) return { error:missingSetup };

  const supabase = await createClient();
  let reset;
  try {
    reset = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo:`${getSiteUrl()}/auth/callback?next=%2Freset-password`,
    });
  } catch {
    return { error:"We could not reach the authentication service. Check your settings and try again." };
  }
  const { error } = reset;
  if (error) return { error:"We could not send the reset email. Please try again in a moment." };
  return { success:"If an account uses that address, a password reset link is on its way." };
}

export async function setNewPassword(_previousState, formData) {
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  if (!passwordIsStrong(password)) return { error:"Use at least 8 characters, including a letter and a number." };
  if (password !== confirmPassword) return { error:"Your passwords do not match." };

  const supabase = await createClient();
  if (!supabase) return { error:missingSetup };
  let claimsData;
  try {
    ({data:claimsData} = await supabase.auth.getClaims());
  } catch {
    return { error:"We could not verify this password reset link. Request a new one and try again." };
  }
  if (!claimsData?.claims) return { error:"This reset link is no longer valid. Request a new one." };

  let updated;
  try {
    updated = await supabase.auth.updateUser({ password });
  } catch {
    return { error:"We could not reach the authentication service. Try again in a moment." };
  }
  const { error } = updated;
  if (error) return { error:"We could not update your password. Request a new reset link and try again." };
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logoutStudent() {
  const cookieStore = await cookies();
  const supabase = await createClient();
  if (supabase) {
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) await supabase.auth.signOut();
  }
  cookieStore.delete("ebc_auth_persistence");
  revalidatePath("/", "layout");
  redirect("/");
}

