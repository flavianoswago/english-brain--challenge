import "./globals.css";
import "./exams/exams.css";
import "./exams/exam-responsive.css";
import "./downloads/downloads.css";
import SocialFooter from "./social-footer";
import AccessibilitySettings, { AccessibilityProvider } from "./accessibility-settings";
import OfflineSupport from "./offline/offline-support";

export const metadata = {
  title: "English Brain Challenge | Learn a little every day",
  description: "A brighter way to build your spelling, grammar, and vocabulary with bite-sized English lessons and quizzes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col"><AccessibilityProvider><a className="skip-link" href="#main-content">Skip to main content</a>{children}<SocialFooter /><AccessibilitySettings /><OfflineSupport /></AccessibilityProvider></body>
    </html>
  );
}
