"use client";

import { useActionState } from "react";
import { updateStudentProfile } from "../auth/actions";

const initialState = {};

export default function ProfileForm({ fullName, email, profile = {} }) {
  const [state, action, pending] = useActionState(updateStudentProfile, initialState);
  const level = ["Beginner","Intermediate","Advanced"].includes(profile.learning_level) ? profile.learning_level : "Beginner";

  return <section className="dashboard-panel profile-settings" aria-labelledby="profile-settings-title">
    <div className="dashboard-panel-heading"><div><div className="dashboard-eyebrow">YOUR ACCOUNT</div><h2 id="profile-settings-title">Student profile</h2></div></div>
    <form action={action} className="profile-settings-form">
      <label>Full name<input name="fullName" type="text" autoComplete="name" minLength={2} maxLength={100} defaultValue={fullName} required /></label>
      <label>Email address<input type="email" value={email} readOnly aria-describedby="profile-email-note" /></label>
      <span id="profile-email-note" className="profile-readonly-note">Email is managed through your sign-in account.</span>
      <label>Current learning level<select name="learningLevel" defaultValue={level}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
      <label className="profile-goal-field">Learning goal<input name="learningGoal" type="text" maxLength={160} defaultValue={profile.learning_goal || ""} placeholder="For example, practice English for 15 minutes each day" /></label>
      <div className="profile-settings-footer"><span role={state.error ? "alert" : "status"}>{state.error || state.success || "Your profile is private to your account."}</span><button className="dashboard-logout" type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button></div>
    </form>
  </section>;
}
