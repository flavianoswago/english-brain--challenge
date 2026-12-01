import { vocabularyWords } from "../vocabulary/vocabulary-data";
import { grammarLessons } from "../grammar/grammar-data";
import { spellingQuestions } from "../spelling/spelling-data";
import { punctuationLessons } from "../punctuation/punctuation-data";
import { readingPassages } from "../reading/reading-data";

export const flashcardCategories = [
  { id:"vocabulary", title:"Vocabulary", icon:"Aa" },
  { id:"spelling", title:"Spelling", icon:"✎" },
  { id:"grammar", title:"Grammar", icon:"¶" },
  { id:"punctuation", title:"Punctuation", icon:"?!" },
  { id:"pronunciation", title:"Pronunciation", icon:"◖" },
  { id:"reading", title:"Reading & Comprehension", icon:"▤" },
  { id:"mistakes", title:"Common English Mistakes", icon:"✓" },
  { id:"everyday", title:"Everyday English", icon:"✦" },
];

function card(category, id, front, back, explanation, difficulty="Beginner") {
  return { id:`${category}:${id}`, category, front, back, explanation, difficulty, deckTitle:flashcardCategories.find((item)=>item.id===category)?.title || category, isOfficial:true };
}

export const builtInFlashcards = [
  ...vocabularyWords.map((word)=>card("vocabulary",word.word.toLowerCase(),`What does “${word.word}” mean?`,word.definition,`${word.partOfSpeech} · ${word.example}`,word.level)),
  card("vocabulary","synonym-rapid","Give a synonym for “rapid”.","Fast or quick.","A synonym has a similar meaning. Example: “The rapid/quick response helped.”"),
  card("vocabulary","antonym-generous","What is an antonym of “generous”?","Selfish or stingy.","An antonym has the opposite meaning. “Generous” means willing to give; “stingy” means unwilling to give."),
  ...Object.entries(spellingQuestions).flatMap(([level,sections])=>sections.choice.map((item)=>card("spelling",`${level.toLowerCase()}-${item.answer.toLowerCase()}`,`Which word is spelled correctly? ${item.options.join(" · ")}`,item.answer,item.explanation,level))),
  ...grammarLessons.map((item)=>card("grammar",item.id, item.quiz?.prompt || `What is ${item.title.toLowerCase()}?`, item.quiz?.answer || item.definition,`Definition: ${item.definition} ${item.quiz?.explanation || item.explanation} Example: ${item.example}`,item.level)),
  card("grammar","preposition-place","Choose the correct preposition: “The book is ___ the table.”","on","Use “on” when something rests on a surface."),
  card("grammar","preposition-time","Complete the sentence: “Our lesson starts ___ nine o’clock.”","at","Use “at” for a specific clock time."),
  card("grammar","subject-verb-agreement","Choose the correct verb: “She ___ to school every day.” (walk / walks)","walks","In the simple present, add -s to the verb with he, she, or it."),
  ...punctuationLessons.map((item)=>card("punctuation",item.id,`When do we use ${item.title.toLowerCase()} (${item.mark})?`,item.definition,`${item.explanation} Example: ${item.correct}`,item.level)),
  ...vocabularyWords.map((word)=>card("pronunciation",word.word.toLowerCase(),`How is “${word.word}” pronounced?`,word.pronunciation,`${word.partOfSpeech} · ${word.definition}`,word.level)),
  ...readingPassages.flatMap((passage)=>passage.questions.filter((item)=>item.type==="multiple"||item.type==="truefalse").map((item,index)=>card("reading",`${passage.id}-${index+1}`,`${passage.title}: ${item.prompt}`,item.answer,item.explanation,passage.level))),
  card("mistakes","your-youre","Choose the correct word: “___ welcome to join us.”","You’re","“You’re” means “you are.” “Your” shows possession."),
  card("mistakes","its-its","Choose the correct word: “The dog wagged ___ tail.”","its","“Its” shows possession. “It’s” means “it is.”"),
  card("mistakes","there-their","Choose the correct word: “The learners left ___ books here.”","their","“Their” shows ownership; “there” refers to a place."),
  card("mistakes","fewer-less","Which fits countable items: fewer or less?","Fewer","Use “fewer” with countable items: fewer books. Use “less” with amounts: less water.","Intermediate"),
  card("mistakes","could-of","Correct this phrase: “I could of helped.”","I could have helped.","After could, use the helping verb “have”. “Could’ve” sounds like “could of” but is short for “could have.”"),
  card("mistakes","alot-a-lot","Which is correct: “alot” or “a lot”?","A lot","“A lot” is written as two words."),
  card("mistakes","your-youre-question","Complete the sentence: “___ going to enjoy this book.”","You’re","“You’re” means “you are.” “Your” shows ownership."),
  card("everyday","greeting","What is a polite greeting when you meet someone in the morning?","Good morning.","A warm greeting can be followed by “How are you?”"),
  card("everyday","thank-you","What can you say to show appreciation?","Thank you.","You can add a reason: “Thank you for helping me.”"),
  card("everyday","request","Make this request polite: “Give me a pencil.”","Could I please borrow a pencil?","“Could I please…” makes a request sound courteous."),
  card("everyday","directions","What question can you ask when you need directions?","Could you tell me how to get to the library?","Use “Could you tell me…” to ask for directions politely.","Intermediate"),
  card("everyday","apology","What can you say when you make a small mistake?","I’m sorry.","A sincere apology can include what happened and how you will fix it."),
  card("everyday","permission","Ask politely to leave the room.","May I leave the room, please?","“May I…?” is a polite way to ask permission."),
  card("everyday","agree-disagree","Give a polite way to disagree with an idea.","I see your point, but I think…","Acknowledge the other person’s view before sharing a different opinion.","Intermediate"),
];

export function makeDailyChallenge(cards, dateKey) {
  if (!cards.length) return [];
  let seed = [...dateKey].reduce((value, character)=>((value * 31) + character.charCodeAt(0)) >>> 0, 7);
  const ordered = [...cards];
  for(let i=ordered.length-1;i>0;i--){ seed = (seed * 1664525 + 1013904223) >>> 0; const j=seed%(i+1); [ordered[i],ordered[j]]=[ordered[j],ordered[i]]; }
  return ordered.slice(0,Math.min(8,ordered.length));
}
