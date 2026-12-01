import Link from "next/link";

const content = {
  lessons: { title: "Your next little win starts here.", lead: "Pick a path and build your English skills one friendly lesson at a time.", icon: "✦", options: ["Spelling Academy", "Grammar Academy", "Vocabulary Builder", "Quiz Challenge"], hrefs: ["/spelling", "/grammar", "/vocabulary", "/quizzes"] },
  spelling: { title: "Spelling Academy", lead: "Learn the patterns behind the words, then practice until they stick.", icon: "✎", options: ["Common letter patterns", "Tricky word endings", "Everyday spelling practice"], hrefs: ["#practice", "#practice", "/quizzes"] },
  grammar: { title: "Grammar Academy", lead: "Make your meaning clear with practical lessons for everyday writing.", icon: "Aa", options: ["Build a clear sentence", "Punctuation that makes sense", "Tenses in real life"], hrefs: ["#practice", "#practice", "/quizzes"] },
  vocabulary: { title: "Vocabulary Builder", lead: "Grow a useful word collection and feel at home using it.", icon: "✳", options: ["Words for daily life", "Word families", "Put new words to work"], hrefs: ["#practice", "#practice", "/quizzes"] },
  quizzes: { title: "Quiz Challenge", lead: "A quick, low-pressure way to see what you know and what to try next.", icon: "☷", options: ["Spelling warm-up", "Grammar check-in", "Vocabulary sprint"], hrefs: ["/spelling", "/grammar", "/vocabulary"] },
};

export default function LearningPage({ kind }) {
  const page = content[kind];
  return <main className="destination"><header className="site-header"><div className="nav-wrap"><Link href="/" className="brand"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><Link href="/" className="text-link">← Back home</Link></div></header><section className="destination-inner"><div className="destination-icon">{page.icon}</div><div className="section-kicker">YOUR LEARNING JOURNEY</div><h1>{page.title}</h1><p>{page.lead}</p><h2 id="practice">Choose what sounds good</h2><div className="destination-options">{page.options.map((option, index) => <Link href={page.hrefs[index]} key={option}><span>0{index + 1}</span>{option}<b>↗</b></Link>)}</div><Link className="button button-primary" href="/lessons">Browse all lessons <span>↗</span></Link></section><footer className="site-footer"><div className="footer-inner"><span className="footer-note">A little better, every day.</span><Link href="/" className="footer-links">English Brain Challenge</Link></div></footer></main>;
}
