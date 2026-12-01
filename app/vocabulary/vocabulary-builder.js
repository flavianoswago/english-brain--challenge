"use client";

import { useState } from "react";
import Link from "next/link";
import AuthNav from "../auth/auth-nav";
import { evaluateSentenceUse, evaluateVocabularyAnswer, findVocabularyWords, synonymPractice, vocabularyCategories, vocabularyLevels, vocabularyQuiz, vocabularyWords, wordOfDay } from "./vocabulary-data";
import { recordActivityCompletion } from "../lib/progress-store";
import DictionaryTools from "./dictionary-tools";
import SpacedReview from "./spaced-review";

function VocabularyChoiceButtons({ options, selected, answer, checked, onSelect }) {
  return <div className="vocab-choice-grid">{options.map((option, index) => {
    const state = checked ? option === answer ? "right" : selected === option ? "wrong" : "" : selected === option ? "picked" : "";
    return <button type="button" key={option} className={state} onClick={() => onSelect(option)} disabled={checked}><span>{String.fromCharCode(65 + index)}</span>{option}</button>;
  })}</div>;
}

export default function VocabularyBuilder() {
  const [level, setLevel] = useState("Beginner");
  const [search, setSearch] = useState("");
  const [dictionaryLevel, setDictionaryLevel] = useState("All levels");
  const [category, setCategory] = useState("All categories");
  const [flashIndex, setFlashIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [relationIndex, setRelationIndex] = useState(0);
  const [relationChoice, setRelationChoice] = useState("");
  const [relationFeedback, setRelationFeedback] = useState(null);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [sentence, setSentence] = useState("");
  const [sentenceFeedback, setSentenceFeedback] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState("");
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [quizRoundCorrect, setQuizRoundCorrect] = useState(0);
  const [quizRoundIncorrect, setQuizRoundIncorrect] = useState(0);

  const levelWords = vocabularyWords.filter((item) => item.level === level);
  const flashcards = levelWords;
  const flashcard = flashcards[flashIndex % flashcards.length];
  const sentenceWord = levelWords[sentenceIndex % levelWords.length];
  const searchResults = findVocabularyWords(search.slice(0,60), dictionaryLevel, category);
  const relationQuestions = synonymPractice[level];
  const relationQuestion = relationQuestions[relationIndex];
  const quizQuestions = vocabularyQuiz[level];
  const quizQuestion = quizQuestions[quizIndex];
  const quizComplete = quizIndex >= quizQuestions.length;
  const quizProgress = quizComplete ? 100 : ((quizIndex + (quizFeedback && quizFeedback.kind !== "empty" ? 1 : 0)) / quizQuestions.length) * 100;

  function changeLevel(nextLevel) {
    setLevel(nextLevel);
    setFlashIndex(0);
    setFlipped(false);
    setRelationIndex(0);
    setRelationChoice("");
    setRelationFeedback(null);
    setSentenceIndex(0);
    setSentence("");
    setSentenceFeedback(null);
    setQuizIndex(0);
    setQuizChoice("");
    setQuizFeedback(null);
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setQuizRoundCorrect(0);
    setQuizRoundIncorrect(0);
  }

  function moveFlashcard(direction) {
    setFlashIndex((current) => (current + direction + flashcards.length) % flashcards.length);
    setFlipped(false);
  }

  function submitRelationAnswer() {
    if (relationFeedback && relationFeedback.kind !== "empty") return;
    const result = evaluateVocabularyAnswer(relationChoice, relationQuestion.answer);
    if (result.kind === "empty") {
      setRelationFeedback({ kind:"empty", message:"Choose an answer to check." });
      return;
    }
    setRelationFeedback({ kind:result.kind, message:result.kind === "correct" ? "You found the right connection!" : `Good try. The answer is “${relationQuestion.answer}”.`, explanation:relationQuestion.explanation });
  }

  function nextRelationQuestion() {
    setRelationIndex((current) => (current + 1) % relationQuestions.length);
    setRelationChoice("");
    setRelationFeedback(null);
  }

  function checkSentence() {
    const result = evaluateSentenceUse(sentence, sentenceWord.word);
    if (result.kind === "empty") setSentenceFeedback({ kind:"empty", message:"Write a sentence first. There is no single perfect sentence." });
    else if (result.kind === "short") setSentenceFeedback({ kind:"try", message:"Add a little more detail. Try writing at least four words." });
    else if (result.kind === "missing") setSentenceFeedback({ kind:"try", message:`Remember to use “${sentenceWord.word}” in your sentence.` });
    else setSentenceFeedback({ kind:"correct", message:`Great sentence! You used “${sentenceWord.word}” correctly.`, example:sentenceWord.example });
  }

  function nextSentenceWord() {
    setSentenceIndex((current) => (current + 1) % levelWords.length);
    setSentence("");
    setSentenceFeedback(null);
  }

  function submitQuizAnswer() {
    if ((quizFeedback && quizFeedback.kind !== "empty") || !quizQuestion) return;
    const result = evaluateVocabularyAnswer(quizChoice, quizQuestion.answer);
    if (result.kind === "empty") {
      setQuizFeedback({ kind:"empty", message:"Choose an answer before you check." });
      return;
    }
    const isCorrect = result.kind === "correct";
    setQuizFeedback({ kind:result.kind, message:isCorrect ? "Correct! Word power +10." : `Not quite. The answer is “${quizQuestion.answer}”.`, explanation:quizQuestion.explanation });
    if (isCorrect) {
      setScore((current) => current + 10);
      setCorrectCount((current) => current + 1);
      setQuizRoundCorrect((current) => current + 1);
    } else setIncorrectCount((current) => current + 1);
    if (!isCorrect) setQuizRoundIncorrect((current) => current + 1);
  }

  function nextQuizQuestion() {
    if (quizIndex === quizQuestions.length - 1) {
      recordActivityCompletion({moduleId:"vocabulary",kind:"quiz",title:`${level} vocabulary quiz`,difficulty:level,correct:quizRoundCorrect,incorrect:quizRoundIncorrect,total:quizQuestions.length,points:quizRoundCorrect*10});
    }
    setQuizIndex((current) => current + 1);
    setQuizChoice("");
    setQuizFeedback(null);
  }

  function restartQuiz() {
    setQuizIndex(0);
    setQuizChoice("");
    setQuizFeedback(null);
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setQuizRoundCorrect(0);
    setQuizRoundIncorrect(0);
  }

  return (
    <main className="vocabulary-page">
      <header className="site-header vocabulary-header"><div className="nav-wrap"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br />challenge</span></Link><nav className="vocabulary-nav" aria-label="Learning modules"><Link href="/">Home</Link><Link href="/spelling">Spelling</Link><Link href="/grammar">Grammar</Link><Link href="/flashcards">Flashcards</Link><Link href="/quizzes">Quizzes</Link><AuthNav/></nav><Link href="/" className="vocabulary-home-link">← <span>Back home</span></Link></div></header>

      <div className="vocabulary-shell">
        <section className="vocabulary-welcome"><div className="vocabulary-welcome-copy"><div className="vocabulary-eyebrow"><span /> FIND THE WORDS TO SAY IT</div><h1>Welcome to <em>Vocabulary Builder</em></h1><p>Every new word gives you another way to share an idea. Explore useful words, discover their connections, and practice using them in sentences of your own.</p><a className="vocabulary-primary-link" href="#dictionary">Explore the words <span>↓</span></a></div><div className="vocabulary-welcome-art" aria-hidden="true"><span className="vocabulary-spark spark-left">✦</span><div className="vocabulary-orbit"><div className="vocabulary-art-note"><small>ONE WORD CAN</small><strong>open a<br /><i>new world.</i></strong><span>word → idea → ✨</span></div></div><span className="vocabulary-spark spark-right">✳</span><div className="vocabulary-art-caption">collect words, share ideas</div></div></section>

        <section className="vocabulary-dashboard" aria-label="Vocabulary learning dashboard"><div className="vocab-dashboard-intro"><span>✦</span><div><small>YOUR WORD WORKSHOP</small><strong>Learn a word. Make it yours.</strong></div></div><div className="vocab-dashboard-stat"><small>WORDS TO EXPLORE</small><strong>{vocabularyWords.length}</strong></div><div className="vocab-dashboard-stat"><small>QUIZ POINTS</small><strong>{score}</strong></div><div className="vocab-level-select"><label htmlFor="vocabulary-level">Practice level</label><select id="vocabulary-level" value={level} onChange={(event) => changeLevel(event.target.value)}>{vocabularyLevels.map((item) => <option key={item}>{item}</option>)}</select></div></section>

        <section className="vocabulary-word-day" aria-labelledby="vocabulary-word-day-title"><div className="vocab-word-day-heading"><span>✦</span><div><div className="vocabulary-eyebrow">A WORD TO KEEP</div><h2 id="vocabulary-word-day-title">Word of the Day</h2></div></div><div className="vocab-word-day-main"><div className="vocab-day-word">{wordOfDay.word}<small>{wordOfDay.partOfSpeech} · {wordOfDay.pronunciation}</small></div><div className="vocab-day-meaning"><p>{wordOfDay.definition}</p><div><span>Synonyms</span> {wordOfDay.synonyms.join(" · ")}</div><div><span>Antonyms</span> {wordOfDay.antonyms.join(" · ")}</div><i>“{wordOfDay.example}”</i></div></div><span className="vocab-word-day-decoration" aria-hidden="true">Aa</span></section>

        <section className="vocabulary-dictionary" id="dictionary" aria-labelledby="dictionary-title"><div className="vocabulary-section-heading"><div><div className="vocabulary-eyebrow">YOUR GROWING WORD COLLECTION</div><h2 id="dictionary-title">Explore the dictionary</h2><p>Search by word, meaning, category, or a related word.</p></div><span className="dictionary-total">{searchResults.length} words</span></div><div className="dictionary-tools"><label className="dictionary-search"><span aria-hidden="true">⌕</span><input type="search" value={search} maxLength={60} onChange={(event) => setSearch(event.target.value.slice(0,60))} placeholder="Try “brave”, “happy”, or “small”" aria-label="Search vocabulary words"/><span className="search-limit">{search.length}/60</span>{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}</label><div className="dictionary-filters"><label>Level <select value={dictionaryLevel} onChange={(event) => setDictionaryLevel(event.target.value)}><option>All levels</option>{vocabularyLevels.map((item) => <option key={item}>{item}</option>)}</select></label><label>Category <select value={category} onChange={(event) => setCategory(event.target.value)}>{vocabularyCategories.map((item) => <option key={item}>{item}</option>)}</select></label></div></div><div className="dictionary-grid">{searchResults.length ? searchResults.map((item) => <article className="dictionary-card" key={item.word}><div className="dictionary-card-top"><span>{item.level}</span><small>{item.category}</small></div><h3>{item.word}</h3><div className="dictionary-pronunciation">{item.partOfSpeech} · {item.pronunciation}</div><p>{item.definition}</p><div className="dictionary-related"><span>Similar</span>{item.synonyms.slice(0,2).join(" · ")}<span>Opposite</span>{item.antonyms.slice(0,2).join(" · ")}</div><i>“{item.example}”</i></article>) : <div className="dictionary-empty"><span>⌕</span><strong>No matching words yet</strong><p>Try a shorter search or choose a different level or category.</p><button type="button" onClick={() => { setSearch(""); setDictionaryLevel("All levels"); setCategory("All categories"); }}>Show all words</button></div>}</div></section>

        <DictionaryTools words={searchResults} query={search} onChoose={(word)=>setSearch(word)} />
        <SpacedReview />

        <section className="vocabulary-practice-grid">
          <article className="vocabulary-panel flashcard-panel" aria-labelledby="flashcard-title"><div className="vocab-panel-heading"><div><div className="vocabulary-eyebrow">FLIP, LEARN, REPEAT</div><h2 id="flashcard-title">Vocabulary flashcards</h2></div><span className="vocab-panel-count">{flashIndex + 1} / {flashcards.length}</span></div><button type="button" className={`vocab-flashcard ${flipped ? "is-flipped" : ""}`} onClick={() => setFlipped((current) => !current)} aria-pressed={flipped} aria-label={flipped ? `Hide the meaning of ${flashcard.word}` : `Reveal the meaning of ${flashcard.word}`}><span className="flashcard-hint">{flipped ? "WORD CARD · MEANING" : "TAP TO REVEAL"}</span>{!flipped ? <><strong>{flashcard.word}</strong><small>{flashcard.partOfSpeech} · {flashcard.pronunciation}</small><span className="flashcard-tap">↻</span></> : <><strong className="flashcard-meaning">{flashcard.definition}</strong><small>Similar: {flashcard.synonyms.slice(0,2).join(", ")}</small><small>Opposite: {flashcard.antonyms.slice(0,2).join(", ")}</small><i>“{flashcard.example}”</i></>}</button><div className="flashcard-navigation"><button type="button" onClick={() => moveFlashcard(-1)}>← Previous</button><button type="button" onClick={() => setFlipped((current) => !current)}>{flipped ? "See the word" : "Show meaning"}</button><button type="button" onClick={() => moveFlashcard(1)}>Next →</button></div></article>

          <article className="vocabulary-panel relation-panel" aria-labelledby="relation-title"><div className="vocab-panel-heading"><div><div className="vocabulary-eyebrow">WORDS IN RELATION</div><h2 id="relation-title">Synonyms & antonyms</h2></div><span className="vocab-panel-count">{relationIndex + 1} / {relationQuestions.length}</span></div><div className="relation-question"><small>Choose a {relationQuestion.relation} for</small><strong>{relationQuestion.word}</strong><span>{relationQuestion.relation === "synonym" ? "a word with a similar meaning" : "a word with an opposite meaning"}</span></div><VocabularyChoiceButtons options={relationQuestion.options} selected={relationChoice} answer={relationQuestion.answer} checked={Boolean(relationFeedback && relationFeedback.kind !== "empty")} onSelect={(choice) => { setRelationChoice(choice); if (relationFeedback?.kind === "empty") setRelationFeedback(null); }}/>{relationFeedback && <div className={`vocab-feedback ${relationFeedback.kind}`} role="status">{relationFeedback.message}{relationFeedback.explanation && <span>{relationFeedback.explanation}</span>}</div>}<div className="relation-actions">{relationFeedback && relationFeedback.kind !== "empty" ? <button type="button" className="vocab-action-button" onClick={nextRelationQuestion}>Next question <span>→</span></button> : <button type="button" className="vocab-action-button" onClick={submitRelationAnswer}>Check answer <span>→</span></button>}</div></article>
        </section>

        <section className="vocabulary-sentence-builder" aria-labelledby="sentence-builder-title"><div className="sentence-builder-heading"><div><div className="vocabulary-eyebrow">MAKE THE WORD YOURS</div><h2 id="sentence-builder-title">Sentence builder</h2><p>Write your own sentence using this word.</p></div><button type="button" className="sentence-new-word" onClick={nextSentenceWord}>Try another word ↻</button></div><div className="sentence-builder-content"><div className="sentence-target"><small>YOUR WORD</small><strong>{sentenceWord.word}</strong><span>{sentenceWord.partOfSpeech} · {sentenceWord.pronunciation}</span><p>{sentenceWord.definition}</p></div><div className="sentence-entry"><label htmlFor="sentence-input">Your sentence</label><textarea id="sentence-input" rows="3" maxLength={240} value={sentence} onChange={(event) => { setSentence(event.target.value.slice(0,240)); if (sentenceFeedback) setSentenceFeedback(null); }} placeholder={`Write a sentence with “${sentenceWord.word}”...`}/><div className="sentence-entry-footer"><span>{sentence.length}/240 characters</span><button type="button" className="vocab-action-button" onClick={checkSentence}>Check my sentence <span>→</span></button></div>{sentenceFeedback && <div className={`vocab-feedback ${sentenceFeedback.kind}`} role="status">{sentenceFeedback.message}{sentenceFeedback.example && <span>Sample: “{sentenceFeedback.example}”</span>}</div>}</div></div></section>

        <section className="vocabulary-quiz" id="vocabulary-quiz" aria-labelledby="vocabulary-quiz-title"><div className="vocabulary-section-heading"><div><div className="vocabulary-eyebrow">A LITTLE WORD CHALLENGE</div><h2 id="vocabulary-quiz-title">Vocabulary quiz</h2><p>Choose the best answer. Each correct answer earns 10 points.</p></div><div className="vocab-quiz-score"><span>★</span><div><small>YOUR SCORE</small><strong>{score} <i>pts</i></strong></div></div></div><div className="vocabulary-quiz-controls"><div className="vocabulary-level-pills" role="group" aria-label="Choose quiz difficulty">{vocabularyLevels.map((item) => <button type="button" className={level === item ? "active" : ""} key={item} onClick={() => changeLevel(item)} aria-pressed={level === item}>{item}</button>)}</div><div className="vocab-quiz-totals"><span>✓ {correctCount} correct</span><span>↗ {incorrectCount} to practice</span></div></div><div className="vocab-quiz-board"><div className="vocab-quiz-top"><span>{level}</span><span>{quizComplete ? `${quizQuestions.length} of ${quizQuestions.length}` : `${quizIndex + (quizFeedback && quizFeedback.kind !== "empty" ? 1 : 0)} of ${quizQuestions.length}`}</span></div><div className="vocab-quiz-progress"><span style={{width:`${quizProgress}%`}}/></div>{!quizComplete ? <div className="vocab-quiz-content"><div className="vocabulary-eyebrow">QUESTION {quizIndex + 1}</div><h3>{quizQuestion.prompt}</h3><VocabularyChoiceButtons options={quizQuestion.options} selected={quizChoice} answer={quizQuestion.answer} checked={Boolean(quizFeedback && quizFeedback.kind !== "empty")} onSelect={(choice) => { setQuizChoice(choice); if (quizFeedback?.kind === "empty") setQuizFeedback(null); }}/>{quizFeedback && <div className={`vocab-feedback ${quizFeedback.kind}`} role="status">{quizFeedback.message}{quizFeedback.explanation && <span>{quizFeedback.explanation}</span>}</div>}<div className="vocab-quiz-actions">{quizFeedback && quizFeedback.kind !== "empty" ? <button type="button" className="vocab-action-button" onClick={nextQuizQuestion}>{quizIndex === quizQuestions.length - 1 ? "See my results" : "Next question"} <span>→</span></button> : <button type="button" className="vocab-action-button" onClick={submitQuizAnswer}>Check answer <span>→</span></button>}</div></div> : <div className="vocab-quiz-results" role="status"><span>✦</span><div className="vocabulary-eyebrow">ROUND COMPLETE</div><h3>Word work well done!</h3><p>You finished the {level.toLowerCase()} vocabulary quiz.</p><div className="vocab-result-stats"><div><strong>{correctCount}<small>/{quizQuestions.length}</small></strong><span>correct</span></div><div><strong>{score}<small> pts</small></strong><span>earned</span></div><div><strong>{incorrectCount}</strong><span>to practice</span></div></div><button type="button" className="vocab-action-button" onClick={restartQuiz}>Play again <span>↻</span></button></div>}</div></section>

        <section className="vocabulary-encouragement"><span>✦</span><p>The more words you know, the more stories you can tell.<br/><strong>Keep collecting words and sharing your ideas.</strong></p><Link href="/grammar">Visit Grammar Academy ↗</Link></section>
      </div>
      <footer className="site-footer vocabulary-footer"><div className="footer-inner"><Link href="/" className="brand brand-light"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><span className="footer-note">A little better, every day. © 2026 English Brain Challenge.</span><div className="footer-links"><Link href="/spelling">Spelling</Link> · <Link href="/grammar">Grammar</Link> · <Link href="/quizzes">Quizzes</Link></div></div></footer>
    </main>
  );
}
