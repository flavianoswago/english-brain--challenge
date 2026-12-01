"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "./lib/supabase/client";

const STORAGE_KEY = "ebc-accessibility-v1";
const defaults = { size: "medium", theme: "light", contrast: false, readableFont: false, lineSpacing: "normal" };
const AccessibilityContext = createContext(null);

function validSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return defaults;
  return {
    size: ["small", "medium", "large"].includes(value.size) ? value.size : defaults.size,
    theme: ["light", "dark"].includes(value.theme) ? value.theme : defaults.theme,
    contrast: value.contrast === true,
    readableFont: value.readableFont === true,
    lineSpacing: ["normal", "relaxed", "wide"].includes(value.lineSpacing) ? value.lineSpacing : defaults.lineSpacing,
  };
}

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(defaults);
  const [userId, setUserId] = useState(null);
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading preferences…");

  useEffect(() => {
    let active = true;
    async function loadPreferences() {
      let saved = defaults;
      try { saved = validSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")); } catch { /* use accessible defaults */ }
      let accountId = null;
      const supabase = createClient();
      if (supabase) {
        try {
          const { data: auth } = await supabase.auth.getUser();
          accountId = auth?.user?.id || null;
          if (accountId) {
            const { data } = await supabase.from("accessibility_preferences").select("preferences").eq("student_id", accountId).maybeSingle();
            if (data?.preferences) saved = validSettings(data.preferences);
          }
        } catch { /* local settings remain available if the database is unavailable */ }
      }
      if (!active) return;
      setSettings(saved);
      setUserId(accountId);
      setSyncStatus(accountId ? "Preferences are saved to your account." : "Preferences are saved on this device.");
      setReady(true);
    }
    loadPreferences();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset.readerSize = settings.size;
    root.dataset.readerTheme = settings.theme;
    root.dataset.readerContrast = String(settings.contrast);
    root.dataset.readerFont = String(settings.readableFont);
    root.dataset.readerSpacing = settings.lineSpacing;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* active until the page closes */ }
  }, [ready, settings]);

  useEffect(() => {
    if (!ready || !userId) return;
    const supabase = createClient();
    if (!supabase) return;
    const timer = window.setTimeout(async () => {
      setSyncStatus("Saving preferences to your account…");
      const { error } = await supabase.from("accessibility_preferences").upsert(
        { student_id: userId, preferences: settings, updated_at: new Date().toISOString() },
        { onConflict: "student_id" },
      );
      setSyncStatus(error ? "Saved on this device. Account sync is unavailable until the accessibility migration is installed." : "Preferences are saved to your account.");
    }, 650);
    return () => window.clearTimeout(timer);
  }, [ready, settings, userId]);

  useEffect(() => {
    const assignMainTarget = () => {
      const main = document.querySelector("main");
      if (main && main.id !== "main-content") main.id = "main-content";
    };
    assignMainTarget();
    const observer = new MutationObserver(assignMainTarget);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const value = useMemo(() => ({ settings, setSettings, ready, syncStatus }), [settings, ready, syncStatus]);
  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error("Accessibility controls must be rendered inside AccessibilityProvider.");
  return context;
}

function SettingsControls() {
  const { settings, setSettings, ready, syncStatus } = useAccessibility();
  const [speechMessage, setSpeechMessage] = useState("");

  function speakSelection() {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setSpeechMessage("Text-to-speech is not available in this browser.");
      return;
    }
    const text = window.getSelection()?.toString().trim();
    if (!text) {
      setSpeechMessage("Select lesson, passage, or exercise text first, then choose Read selected text aloud.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.onstart = () => setSpeechMessage("Reading selected text aloud.");
    utterance.onend = () => setSpeechMessage("Finished reading.");
    utterance.onerror = () => setSpeechMessage("Speech could not start. Try your browser's available English voice.");
    window.speechSynthesis.speak(utterance);
  }

  function update(key, value) { setSettings((current) => ({ ...current, [key]: value })); }

  return <>
    <fieldset disabled={!ready}>
      <legend>Text size</legend>
      <div className="accessibility-choice-row">{["small", "medium", "large"].map((size) => <button type="button" key={size} aria-pressed={settings.size === size} onClick={() => update("size", size)}>{size[0].toUpperCase() + size.slice(1)}</button>)}</div>
    </fieldset>
    <fieldset disabled={!ready}>
      <legend>Colour theme</legend>
      <div className="accessibility-choice-row">{["light", "dark"].map((theme) => <button type="button" key={theme} aria-pressed={settings.theme === theme} onClick={() => update("theme", theme)}>{theme[0].toUpperCase() + theme.slice(1)}</button>)}</div>
    </fieldset>
    <label className="accessibility-toggle"><input type="checkbox" checked={settings.contrast} disabled={!ready} onChange={(event) => update("contrast", event.target.checked)} /> High contrast</label>
    <label className="accessibility-toggle"><input type="checkbox" checked={settings.readableFont} disabled={!ready} onChange={(event) => update("readableFont", event.target.checked)} /> Dyslexia-friendly font</label>
    <fieldset disabled={!ready}>
      <legend>Line spacing</legend>
      <div className="accessibility-choice-row">{[["normal", "Normal"], ["relaxed", "Relaxed"], ["wide", "Wide"]].map(([value, label]) => <button type="button" key={value} aria-pressed={settings.lineSpacing === value} onClick={() => update("lineSpacing", value)}>{label}</button>)}</div>
    </fieldset>
    <div className="accessibility-speech">
      <button type="button" onClick={speakSelection}>Read selected text aloud</button>
      <button type="button" onClick={() => { window.speechSynthesis?.cancel(); setSpeechMessage("Speech stopped."); }}>Stop speech</button>
      <small>Select text in a lesson, reading passage, or exercise first. Speech uses your browser&apos;s English voice.</small>
      <small role="status" aria-live="polite">{speechMessage}</small>
    </div>
    <p className="accessibility-sync-status" role="status" aria-live="polite">{syncStatus}</p>
  </>;
}

export function AccessibilitySettingsPage() {
  return <section className="accessibility-page" aria-labelledby="accessibility-page-title">
    <div className="accessibility-page-heading"><span className="accessibility-page-eyebrow">LEARN YOUR WAY</span><h1 id="accessibility-page-title">Accessibility settings</h1><p>Adjust reading preferences to make lessons, passages, and practice more comfortable. Your choices apply across the learning platform.</p></div>
    <div className="accessibility-page-card"><SettingsControls /><p className="accessibility-keyboard-note">All controls work with a keyboard. Use Tab or Shift+Tab to move, and Enter or Space to choose. Use the skip link at the top of each page to jump to its main content.</p></div>
  </section>;
}

export default function AccessibilitySettings() {
  return <details className="accessibility-widget">
      <summary aria-label="Open reading and accessibility settings">Reading settings</summary>
      <div className="accessibility-panel" aria-label="Accessibility settings">
        <h2>Reading settings</h2>
        <SettingsControls />
        <p>Preferences remain active when you return. Open the <a href="/accessibility">full accessibility settings page</a> for a larger view.</p>
      </div>
    </details>;
}
