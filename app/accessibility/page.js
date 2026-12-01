import Link from "next/link";
import { AccessibilitySettingsPage } from "../accessibility-settings";

export const metadata = {
  title: "Accessibility Settings | English Brain Challenge",
  description: "Personalize text size, colour contrast, font, line spacing, and speech support.",
};

export default function AccessibilityPage() {
  return <main className="accessibility-route">
    <header className="accessibility-route-header"><Link href="/" aria-label="English Brain Challenge home">English Brain Challenge</Link><Link href="/dashboard">Student dashboard</Link></header>
    <AccessibilitySettingsPage />
  </main>;
}
