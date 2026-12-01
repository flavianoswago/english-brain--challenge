export const difficulties = ["Beginner", "Intermediate", "Advanced"];

export const activities = [
  { id: "spell", title: "Spell the Word", icon: "✎", description: "Use the clue to spell a word from memory." },
  { id: "correct", title: "Correct the Mistake", icon: "✓", description: "Find the misspelling and write it correctly." },
  { id: "arrange", title: "Arrange the Letters", icon: "↔", description: "Put the mixed-up letters in the right order." },
  { id: "choice", title: "Multiple Choice", icon: "☷", description: "Choose the correctly spelled word." },
];

export const wordOfDay = {
  word: "curious",
  pronunciation: "/ˈkyo͝orēəs/ · KYOOR-ee-us",
  definition: "Eager to learn, explore, or know more about something.",
  example: "The curious student asked how the rainbow formed.",
};

export function normalizeSpellingAnswer(value) {
  return value.trim().toLowerCase().replace(/[^a-z]/g, "");
}

export function evaluateSpellingAnswer(submitted, expected) {
  if (!submitted.trim()) return { kind: "empty" };
  return { kind: normalizeSpellingAnswer(submitted) === normalizeSpellingAnswer(expected) ? "correct" : "incorrect" };
}

export const spellingQuestions = {
  Beginner: {
    spell: [
      { answer: "garden", definition: "A place where flowers or vegetables are grown.", example: "We planted tomatoes in the ____ behind our house." },
      { answer: "friend", definition: "A person you like and know well.", example: "My ____ and I walked to school together." },
      { answer: "pencil", definition: "A tool for writing or drawing that can be erased.", example: "I sharpened my ____ before the test." },
      { answer: "yellow", definition: "The color of a lemon or the sun in a drawing.", example: "She picked a ____ flower." },
    ],
    correct: [
      { answer: "because", sentence: "I wore a coat becaus it was cold.", explanation: "Because is spelled b-e-c-a-u-s-e." },
      { answer: "school", sentence: "Our scool library has many books.", explanation: "School has the letter h after c." },
      { answer: "little", sentence: "The litte kitten curled up to sleep.", explanation: "Little has two t's in the middle." },
      { answer: "people", sentence: "Many peple came to the picnic.", explanation: "People is spelled p-e-o-p-l-e." },
    ],
    arrange: ["window", "basket", "rabbit", "summer"].map((answer, index) => ({ answer, scrambled: ["dowwin", "skabte", "bitbar", "mumers"][index] })),
    choice: [
      { answer: "beautiful", options: ["beutiful", "beautiful", "beautifull", "butiful"], explanation: "Beautiful is b-e-a-u-t-i-f-u-l, with one l at the end." },
      { answer: "tomorrow", options: ["tomorow", "tommorow", "tomorrow", "tomorro"], explanation: "Tomorrow has one m and two r's." },
      { answer: "animal", options: ["animel", "animal", "annimal", "anamal"], explanation: "Animal is spelled a-n-i-m-a-l." },
      { answer: "morning", options: ["morining", "mornning", "morning", "moring"], explanation: "Morning has one r and one n after the o." },
    ],
  },
  Intermediate: {
    spell: [
      { answer: "necessary", definition: "Needed or required; something you must have or do.", example: "A helmet is ____ when riding a bicycle." },
      { answer: "separate", definition: "To keep apart or divide into different parts.", example: "Please ____ the clean clothes from the dirty ones." },
      { answer: "calendar", definition: "A chart that shows the days, weeks, and months of a year.", example: "Mark the field trip on your ____ ." },
      { answer: "favorite", definition: "Liked more than all the others.", example: "Blue is my ____ color." },
    ],
    correct: [
      { answer: "library", sentence: "We returned our books to the libary.", explanation: "Library is spelled l-i-b-r-a-r-y; keep both r's." },
      { answer: "beginning", sentence: "At the begining of class, we reviewed our notes.", explanation: "Beginning doubles the n: b-e-g-i-n-n-i-n-g." },
      { answer: "different", sentence: "Each snowflake has a diffrent pattern.", explanation: "Different is spelled d-i-f-f-e-r-e-n-t." },
      { answer: "believe", sentence: "I beleive we can finish the puzzle.", explanation: "Believe follows the i-before-e pattern: b-e-l-i-e-v-e." },
    ],
    arrange: ["knowledge", "surprise", "exercise", "February"].map((answer, index) => ({ answer, scrambled: ["wledgenok", "priserus", "ceexrise", "ruyraFeb"][index] })),
    choice: [
      { answer: "occasion", options: ["occassion", "occasion", "ocasion", "occaasion"], explanation: "Occasion has double c but only one s." },
      { answer: "environment", options: ["enviroment", "envirornment", "environment", "enviornment"], explanation: "Environment contains the word 'iron' in the middle: environ-ment." },
      { answer: "recommend", options: ["reccomend", "recommend", "recomend", "reccommend"], explanation: "Recommend has one c and two m's." },
      { answer: "temperature", options: ["temprature", "temperature", "tempereture", "temparature"], explanation: "Temperature is spelled t-e-m-p-e-r-a-t-u-r-e." },
    ],
  },
  Advanced: {
    spell: [
      { answer: "accommodate", definition: "To provide enough space or meet someone's needs.", example: "The hall can ____ two hundred guests." },
      { answer: "conscience", definition: "An inner sense that helps you judge right from wrong.", example: "Her ____ told her to return the lost wallet." },
      { answer: "rhythm", definition: "A regular pattern of sounds, beats, or movement.", example: "The drummer kept a steady ____ ." },
      { answer: "privilege", definition: "A special right or advantage available to a person or group.", example: "It is a ____ to represent our school." },
    ],
    correct: [
      { answer: "occasionally", sentence: "We ocassionally visit our cousins on weekends.", explanation: "Occasionally has double c, one s, and ends in -ally." },
      { answer: "maintenance", sentence: "The trail is closed for maintenence this week.", explanation: "Maintenance is spelled m-a-i-n-t-e-n-a-n-c-e." },
      { answer: "mischievous", sentence: "The mischievious puppy hid one of my shoes.", explanation: "Mischievous has no extra i after the v: m-i-s-c-h-i-e-v-o-u-s." },
      { answer: "embarrass", sentence: "Try not to embarass your teammate during the speech.", explanation: "Embarrass has two r's and two s's." },
    ],
    arrange: ["entrepreneur", "millennium", "questionnaire", "supersede"].map((answer, index) => ({ answer, scrambled: ["runepretnere", "nilelmnium", "nairequestion", "sedepruse"][index] })),
    choice: [
      { answer: "liaison", options: ["liason", "liaison", "liaision", "liasion"], explanation: "Liaison is spelled l-i-a-i-s-o-n." },
      { answer: "definitely", options: ["definately", "definitly", "definitely", "definetely"], explanation: "Definitely contains the word 'finite': definite + ly." },
      { answer: "supersede", options: ["supercede", "superscede", "supersede", "superseede"], explanation: "Supersede is the only common English word ending in -sede." },
      { answer: "perseverance", options: ["perseverence", "perseverance", "perserverance", "perseveranse"], explanation: "Perseverance ends in -ance, not -ence." },
    ],
  },
};
