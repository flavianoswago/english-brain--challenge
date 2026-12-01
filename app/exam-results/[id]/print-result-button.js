"use client";

export default function PrintResultButton() {
  return <button className="exam-secondary-button print-result-button" type="button" onClick={() => window.print()}>Print or save PDF</button>;
}
