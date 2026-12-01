export const quizDifficulties = ["Beginner", "Intermediate", "Advanced"];
export const timerModes = [
  {id:"30", label:"30 seconds", detail:"quick round"},
  {id:"60", label:"60 seconds", detail:"extra thinking time"},
  {id:"untimed", label:"Untimed", detail:"practice at your pace"},
];

export const quizCategories = [
  {id:"spelling", title:"Spelling Challenge", icon:"✎", tone:"mint", description:"Spot the correctly spelled word and sharpen your spelling skills.", minutes:2},
  {id:"grammar", title:"Grammar Challenge", icon:"Aa", tone:"lilac", description:"Build clear sentences and choose the right words.", minutes:2},
  {id:"vocabulary", title:"Vocabulary Challenge", icon:"✳", tone:"peach", description:"Explore meanings, synonyms, and useful new words.", minutes:2},
  {id:"punctuation", title:"Punctuation Challenge", icon:"?!", tone:"blue", description:"Use punctuation and capitals to make meaning clear.", minutes:2},
  {id:"reading", title:"Reading Comprehension Challenge", icon:"▤", tone:"sky", description:"Read a short passage and answer questions about its details.", minutes:3},
  {id:"mixed", title:"Mixed English Challenge", icon:"✦", tone:"gold", description:"Switch between all five English learning areas.", minutes:4},
];

const q = (prompt, options, answer, explanation, area) => ({prompt,options,answer,explanation,area});

export const quizQuestionBank = {
  spelling:{
    Beginner:[
      q("Which word is spelled correctly?",["frend","friend","freind","frind"],"friend","Friend is spelled f-r-i-e-n-d.","Spelling"),
      q("Choose the correct spelling.",["tomorrow","tommorow","tomorow","tomorro"],"tomorrow","Tomorrow has one m and two r’s.","Spelling"),
      q("Which word completes the sentence? We planted a ___ behind the house.",["gardin","garden","gaarden","gardan"],"garden","Garden is the correct spelling for a place where plants grow.","Spelling"),
    ],
    Intermediate:[
      q("Which word is spelled correctly?",["separate","seperate","seperrate","seperete"],"separate","Separate has a in the middle: sep-a-rate.","Spelling"),
      q("Choose the correct spelling.",["necessary","neccessary","necesary","necessery"],"necessary","Necessary has one c and two s’s.","Spelling"),
      q("Which word completes the sentence? Please ___ the package arrived.",["confirm","conferm","confurm","conform"],"confirm","Confirm is c-o-n-f-i-r-m; it means to verify.","Spelling"),
    ],
    Advanced:[
      q("Which word is spelled correctly?",["accommodate","accomodate","acommodate","accommadate"],"accommodate","Accommodate has two c’s and two m’s.","Spelling"),
      q("Choose the correct spelling.",["indispensable","indispensible","indispencable","indispensabel"],"indispensable","Indispensable ends in -able.","Spelling"),
      q("Which word completes the sentence? The report was clear and ___.",["concise","concice","consise","conscise"],"concise","Concise means brief but clear; it is spelled c-o-n-c-i-s-e.","Spelling"),
    ],
  },
  grammar:{
    Beginner:[
      q("Choose the correct sentence.",["The puppy chase the ball.","The puppy chases the ball.","The puppy chasing the ball.","The puppy are chase the ball."],"The puppy chases the ball.","The singular subject puppy agrees with the verb chases.","Grammar"),
      q("Which word is the verb? “Maya sings sweetly.”",["Maya","sings","sweetly","the"],"sings","Sings tells what Maya does.","Grammar"),
      q("Choose the correct article: I saw ___ owl.",["a","an","are","thee"],"an","Use an before a vowel sound like the first sound in owl.","Grammar"),
    ],
    Intermediate:[
      q("Choose the sentence with correct subject-verb agreement.",["The list of books are long.","The list of books is long.","The lists of book is long.","The list of books be long."],"The list of books is long.","List is the singular subject, so it takes is.","Grammar"),
      q("Which sentence uses the past tense?",["We visit the museum.","We will visit the museum.","We visited the museum.","We are visiting tomorrow."],"We visited the museum.","Visited describes an action that happened in the past.","Grammar"),
      q("Choose the correct pronoun: Sam and ___ walked home.",["me","I","mine","my"],"I","I is the subject pronoun doing the action walked.","Grammar"),
    ],
    Advanced:[
      q("Choose the sentence with correct agreement.",["Neither of the answers are correct.","Neither of the answers is correct.","Neither answers is correct.","Neither of answers are correct."],"Neither of the answers is correct.","In formal standard English, neither is singular and takes is.","Grammar"),
      q("Which sentence is in passive voice?",["Nora painted the mural.","Nora paints murals.","The mural was painted by Nora.","Nora is painting the mural."],"The mural was painted by Nora.","The subject mural receives the action; was painted is passive voice.","Grammar"),
      q("Choose the correctly punctuated indirect speech.",["Mina said, “I am ready.”","Mina said that she was ready.","Mina said that “I am ready.”","Mina said, that she was ready."],"Mina said that she was ready.","Indirect speech reports the words without quotation marks and adjusts the pronoun.","Grammar"),
    ],
  },
  vocabulary:{
    Beginner:[
      q("Which word is closest in meaning to “tiny”?",["huge","small","noisy","brave"],"small","Tiny means very small.","Vocabulary"),
      q("What does “cheerful” mean?",["Feeling happy","Feeling sleepy","Moving slowly","Very loud"],"Feeling happy","Cheerful means feeling or showing happiness.","Vocabulary"),
      q("Which word is the opposite of “begin”?",["start","open","finish","create"],"finish","Begin means start; finish is an opposite.","Vocabulary"),
    ],
    Intermediate:[
      q("What does “reluctant” mean?",["Eager to begin","Unwilling or hesitant","Very noisy","Easy to see"],"Unwilling or hesitant","A reluctant person is not willing or eager to do something.","Vocabulary"),
      q("Which is a synonym for “observe”?",["ignore","watch","forget","hide"],"watch","Observe means to watch carefully.","Vocabulary"),
      q("Choose the opposite of “generous.”",["kind","giving","selfish","helpful"],"selfish","Generous people are willing to give; selfish is an opposite.","Vocabulary"),
    ],
    Advanced:[
      q("What does “meticulous” mean?",["Careless and hurried","Very careful about details","Easy to persuade","Full of energy"],"Very careful about details","Meticulous describes careful attention to details.","Vocabulary"),
      q("Which word is closest in meaning to “abundant”?",["plentiful","scarce","fragile","ordinary"],"plentiful","Abundant means existing in large amounts; plentiful is a synonym.","Vocabulary"),
      q("What does “ambiguous” mean?",["Having more than one possible meaning","Very easy to understand","Completely accurate","Unusually colorful"],"Having more than one possible meaning","Ambiguous language can be understood in more than one way.","Vocabulary"),
    ],
  },
  punctuation:{
    Beginner:[
      q("Which ending mark belongs here? “Where is my notebook___”",[".","?","!",","],"?","A direct question ends with a question mark.","Punctuation"),
      q("Choose the correctly punctuated list.",["We packed socks hats and shoes.","We packed socks, hats, and shoes.","We packed, socks hats, and shoes.","We packed socks; hats and, shoes."],"We packed socks, hats, and shoes.","Commas separate items in a list.","Punctuation"),
      q("Which sentence uses capitals correctly?",["my friend ali lives in dublin.","My friend Ali lives in Dublin.","My Friend ali lives in dublin.","my Friend Ali lives in Dublin."],"My friend Ali lives in Dublin.","Capitalize the start of a sentence and proper names.","Punctuation"),
    ],
    Intermediate:[
      q("Choose the correctly punctuated direct quotation.",["Leo said “I found it.”","Leo said, “I found it.”","Leo said, “I found it”.","Leo, said “I found it.”"],"Leo said, “I found it.”","A comma introduces the quotation; in US style, the period goes inside the closing quotation mark.","Punctuation"),
      q("Which sentence uses an apostrophe correctly?",["The rabbits ears were long.","The rabbit’s ears were long.","The rabbit ears’ were long.","The rabbits’ ears was long. (one rabbit)"],"The rabbit’s ears were long.","The singular possessive rabbit’s shows the ears belong to one rabbit.","Punctuation"),
      q("Choose the correct comma placement.",["After the game we walked home.","After the game, we walked home.","After, the game we walked home.","After the game; we, walked home."],"After the game, we walked home.","A comma often follows an introductory phrase.","Punctuation"),
    ],
    Advanced:[
      q("Which sentence uses a semicolon correctly?",["The rain stopped; we went outside.","The rain stopped; because the clouds cleared.","The rain; stopped we went outside.","The rain stopped; and we went outside."],"The rain stopped; we went outside.","A semicolon can join two closely related independent clauses.","Punctuation"),
      q("Which sentence uses a colon correctly?",["We need: one more chair.","We have one goal: finish the mural.","Our plan is: to leave early.","We brought: our coats."],"We have one goal: finish the mural.","A colon can introduce an explanation after a complete clause.","Punctuation"),
      q("Choose the correctly capitalized sentence.",["Professor nguyen teaches history at westlake high school.","Professor Nguyen teaches history at Westlake High School.","Professor Nguyen teaches History at westlake High School.","professor Nguyen teaches history at Westlake high school."],"Professor Nguyen teaches history at Westlake High School.","Capitalize a title before a name and proper names, but ordinary subject names stay lowercase.","Punctuation"),
    ],
  },
  reading:{
    Beginner:[
      q("Nia found a lantern beside the garden ___.",["gate","shop","school","bridge"],"gate","The story says the lantern was beside the garden gate.","Reading"),
      q("Why did Nia carry the lantern to Mr. Lee?",["She knew he used the path after sunset.","She wanted to sell it.","She was going to school.","It belonged to her."],"She knew he used the path after sunset.","Nia remembered Mr. Lee used the path after sunset and brought him the lantern.","Reading"),
      q("What did Omar use to weigh the vegetables?",["A notebook","A small scale","A cloth bag","A ruler"],"A small scale","The market passage says Omar helped weigh the vegetables on a small scale.","Reading"),
    ],
    Intermediate:[
      q("What do pollinators carry from one flower to another?",["Pollen","Soil","Seeds","Water"],"Pollen","The garden passage explains that pollinators carry pollen between flowers.","Reading"),
      q("Why can solar panels still work on cloudy days?",["They can collect some light even when it is cloudy.","They burn extra fuel.","Clouds make electricity.","They only store wind."],"They can collect some light even when it is cloudy.","The passage says panels may still produce some electricity on cloudy days.","Reading"),
      q("What can a short study break help a student do?",["Return with fresh attention","Forget every lesson","Avoid sleeping","Skip reading"],"Return with fresh attention","A short break can help students return to work with fresh attention.","Reading"),
    ],
    Advanced:[
      q("Why did riders change horses at stations?",["To continue their journey","To send electric signals","To print letters","To avoid roads"],"To continue their journey","Changing horses helped riders keep traveling along the route.","Reading"),
      q("Why are mobile libraries especially useful in some areas?",["They reach people far from a town center.","They carry every book ever written.","They replace all schools.","They do not need librarians."],"They reach people far from a town center.","Mobile libraries bring books and learning materials closer to people who live far away.","Reading"),
      q("What is one idea supported by the blue-hour beach description?",["The scene is calm and quiet.","A storm is approaching.","The beach is crowded.","The sun is at midday."],"The scene is calm and quiet.","Quiet waves, a resting gull, and the still evening details create a calm mood.","Reading"),
    ],
  },
};

export function getQuizQuestions(categoryId, difficulty) {
  if (categoryId !== "mixed") return quizQuestionBank[categoryId]?.[difficulty] || [];
  return ["spelling","grammar","vocabulary","punctuation","reading"].map((id) => quizQuestionBank[id][difficulty][0]);
}

export const demoLeaderboard = [
  {rank:1,name:"WordWizard",points:180,tag:"SAMPLE"},
  {rank:2,name:"BrightReader",points:160,tag:"SAMPLE"},
  {rank:3,name:"GrammarGuru",points:140,tag:"SAMPLE"},
];

export function calculateQuizResults(questions, answers) {
  const correct = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);
  const total = questions.length;
  return {correct,incorrect:total-correct,total,score:correct*10,percentage:total ? Math.round(correct/total*100) : 0,answered:Object.keys(answers).filter((index) => answers[index] !== undefined && answers[index] !== "").length};
}

export function getEarnedAchievementIds(categoryId, percentage, isFirstQuiz) {
  const earned = [];
  if (isFirstQuiz) earned.push("first");
  if (percentage === 100) earned.push("perfect");
  if (percentage >= 80 && ["spelling","grammar","vocabulary","reading"].includes(categoryId)) earned.push(categoryId);
  return earned;
}
