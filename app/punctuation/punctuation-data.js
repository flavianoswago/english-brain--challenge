export const punctuationLevels = ["Beginner", "Intermediate", "Advanced"];

export const punctuationLessons = [
  { id:"period", title:"Full stops", mark:".", category:"Sentence endings", level:"Beginner", definition:"A full stop (period) ends a statement or a gentle command.", explanation:"Use one full stop at the end of a complete statement. It signals that the thought is finished.", correct:"The robin built a nest.", incorrect:"The robin built a nest", practice:{prompt:"Add the ending mark: The library closes at six",answer:"The library closes at six.",explanation:"This is a statement, so it ends with a full stop."} },
  { id:"comma", title:"Commas", mark:",", category:"Pauses & lists", level:"Beginner", definition:"A comma separates parts of a sentence to make their meaning easier to follow.", explanation:"Use commas between items in a list, after many introductory phrases, and around some extra information. A comma alone cannot join two complete sentences.", correct:"We packed apples, crackers, and water.", incorrect:"We packed apples crackers and water.", practice:{prompt:"Add commas: After lunch we played chess cards and checkers.",answer:"After lunch, we played chess, cards, and checkers.",explanation:"Use a comma after the introductory phrase and between items in the list."} },
  { id:"question", title:"Question marks", mark:"?", category:"Sentence endings", level:"Beginner", definition:"A question mark ends a direct question.", explanation:"Use a question mark when a sentence directly asks something. An indirect question is part of a statement and usually ends with a full stop.", correct:"Where did you put the map?", incorrect:"Where did you put the map.", practice:{prompt:"Choose the correct ending: Have you seen my blue notebook",answer:"Have you seen my blue notebook?",explanation:"This directly asks a question, so it ends with a question mark."} },
  { id:"exclamation", title:"Exclamation marks", mark:"!", category:"Sentence endings", level:"Beginner", definition:"An exclamation mark ends a sentence that expresses strong feeling or a forceful command.", explanation:"Use an exclamation mark sparingly so it keeps its effect. Do not use it for every ordinary statement.", correct:"What a wonderful surprise!", incorrect:"The bus arrives at noon! (ordinary information)", practice:{prompt:"Add an ending mark: Watch out for that puddle",answer:"Watch out for that puddle!",explanation:"This is an urgent warning, so an exclamation mark fits."} },
  { id:"apostrophe", title:"Apostrophes", mark:"’", category:"Word marks", level:"Intermediate", definition:"An apostrophe shows missing letters in a contraction or possession by a noun.", explanation:"In contractions, an apostrophe replaces omitted letters (do not → don’t). For most singular nouns, add ’s to show possession (the child’s book). Do not use apostrophes to make ordinary plurals.", correct:"Mina’s coat isn’t wet.", incorrect:"The three bird’s flew away.", practice:{prompt:"Show that the bag belongs to the girl: the ___ bag",answer:"girl’s",explanation:"Add ’s to the singular noun girl to show possession."} },
  { id:"quotation", title:"Quotation marks", mark:"“ ”", category:"Speech & detail", level:"Intermediate", definition:"Quotation marks show the exact words someone says or text quoted from a source.", explanation:"In US style, commas and periods usually go inside the closing quotation mark. Use a new paragraph when a new speaker begins in dialogue.", correct:"Leo said, “I found the shell.”", incorrect:"Leo said, “I found the shell.", practice:{prompt:"Punctuate the exact spoken words: Ava said, I am ready.",answer:"Ava said, “I am ready.”",explanation:"Quotation marks surround the exact words Ava said."} },
  { id:"colon", title:"Colons", mark:":", category:"Pauses & lists", level:"Intermediate", definition:"A colon introduces a list, explanation, or example after a complete clause.", explanation:"The words before a colon should form a complete thought. Avoid putting a colon directly between a verb or preposition and its complement.", correct:"Bring three items: a pencil, a notebook, and a ruler.", incorrect:"Bring: a pencil, a notebook, and a ruler.", practice:{prompt:"Add the mark: I need one thing a quiet place to read.",answer:"I need one thing: a quiet place to read.",explanation:"The colon introduces an explanation of the one thing."} },
  { id:"semicolon", title:"Semicolons", mark:";", category:"Pauses & lists", level:"Advanced", definition:"A semicolon can link two closely related independent clauses.", explanation:"Both sides of a linking semicolon must be able to stand as complete sentences. Semicolons can also separate complex list items that already contain commas.", correct:"The path was steep; we climbed slowly.", incorrect:"The path was steep; because it was rocky.", practice:{prompt:"Join the related clauses: The sky grew dark ___ the storm was near.",answer:"The sky grew dark; the storm was near.",explanation:"Both clauses are complete and closely related, so a semicolon can join them."} },
  { id:"parentheses", title:"Brackets and parentheses", mark:"( ) [ ]", category:"Speech & detail", level:"Intermediate", definition:"Parentheses enclose extra information; square brackets can add clarification inside quoted material.", explanation:"Parenthetical information is useful but not essential to the sentence. Keep punctuation outside the closing parenthesis when the parenthetical material is only part of the sentence.", correct:"The museum (built in 1910) opens today.", incorrect:"The museum (built in 1910 opens today.", practice:{prompt:"Enclose the extra detail: The comet visible after sunset will pass again in a century.",answer:"The comet (visible after sunset) will pass again in a century.",explanation:"The detail is extra information, so parentheses can set it apart."} },
  { id:"capitalization", title:"Capitalization", mark:"Aa", category:"Sentence craft", level:"Beginner", definition:"Capitalization uses uppercase letters in specific places, including the start of sentences and proper names.", explanation:"Capitalize the first word of a sentence, the pronoun I, names of people and places, languages, and days and months. Seasons are usually lowercase unless part of a name.", correct:"On Friday, I visited Toronto.", incorrect:"on friday, i visited toronto.", practice:{prompt:"Correct the capitals: my cousin ali speaks spanish.",answer:"My cousin Ali speaks Spanish.",explanation:"Capitalize the first word, the person’s name, and the language name."} },
  { id:"hyphens", title:"Hyphens and dashes", mark:"- —", category:"Word marks", level:"Advanced", definition:"A hyphen joins some word parts; dashes set off a break or added emphasis.", explanation:"Use a hyphen in some compound modifiers before a noun (a well-known author). An em dash marks a stronger break in thought. A hyphen is shorter and does not replace every dash.", correct:"She wrote a well-known story — and illustrated it, too.", incorrect:"She is a well known-author. (the hyphen changes the grouping)", practice:{prompt:"Join the compound modifier: It was a well ___ planned trip.",answer:"It was a well-planned trip.",explanation:"Well-planned is a compound modifier before the noun trip."} },
  { id:"sentence-punctuation", title:"Sentence structure & punctuation", mark:". , ? !", category:"Sentence craft", level:"Intermediate", definition:"Sentence structure and punctuation work together to show how ideas relate.", explanation:"A complete sentence needs a complete thought. Use end marks to distinguish statements, direct questions, and strong exclamations; use commas to guide readers through sentence parts.", correct:"When the bell rang, the students packed their books.", incorrect:"When the bell rang. the students packed their books.", practice:{prompt:"Choose the best punctuation: When the rain stopped ___ we went outside.",answer:"When the rain stopped, we went outside.",explanation:"The introductory dependent clause is followed by a comma before the main clause."} },
];

export const punctuationActivities = [
  { id:"insert", title:"Insert the Missing Punctuation", icon:"…", description:"Add the marks that make each sentence clear." },
  { id:"identify", title:"Identify the Punctuation", icon:"?!", description:"Find the mark that gives a sentence its meaning." },
  { id:"correct", title:"Correct the Sentence", icon:"✎", description:"Rewrite sentences with punctuation errors." },
  { id:"capitalization", title:"Capitalization Challenge", icon:"Aa", description:"Give names and sentence beginnings their capitals." },
  { id:"multiple", title:"Punctuation Quiz", icon:"✓", description:"Choose the best punctuation and explain why." },
];

export const punctuationQuestions = {
  Beginner: {
    insert:[
      { prompt:"Add the right ending mark: The puppy is asleep", answer:"The puppy is asleep.", explanation:"A statement ends with a full stop." },
      { prompt:"Add the right ending mark: Where is my lunchbox", answer:"Where is my lunchbox?", explanation:"A direct question ends with a question mark." },
      { prompt:"Add commas: We saw ducks geese and swans.", answer:"We saw ducks, geese, and swans.", accepted:["We saw ducks, geese and swans."], explanation:"Commas separate the items in a list. The final serial comma is optional in many styles." },
    ],
    identify:[
      { prompt:"Which mark ends this direct question? “Can I borrow your ruler?”",answer:"question mark",options:["full stop","question mark","comma","apostrophe"],explanation:"The question mark at the end shows that this sentence asks a direct question." },
      { prompt:"Which mark separates the items? “We packed socks, hats, and gloves.”",answer:"comma",options:["comma","full stop","colon","exclamation mark"],explanation:"Commas separate items in this list." },
      { prompt:"Which mark ends this statement? “The kite flew high.”",answer:"full stop",options:["question mark","apostrophe","full stop","semicolon"],explanation:"A full stop ends an ordinary statement." },
    ],
    correct:[
      { prompt:"Rewrite with the correct ending mark: Please close the gate?",answer:"Please close the gate.",accepted:["Please close the gate!"],explanation:"As a polite instruction, it usually ends with a full stop. An exclamation mark can show urgency." },
      { prompt:"Rewrite with correct capitalization and punctuation: we saw a fox",answer:"We saw a fox.",explanation:"Start the sentence with a capital and end the statement with a full stop." },
      { prompt:"Add the missing comma: Before class we read quietly.",answer:"Before class, we read quietly.",explanation:"A comma often follows a short introductory phrase." },
    ],
    capitalization:[
      { prompt:"Fix the capitals: my friend zoe lives in dublin.",answer:"My friend Zoe lives in Dublin.",explanation:"Capitalize the start of the sentence and proper names." },
      { prompt:"Fix the capitals: i enjoy reading on monday.",answer:"I enjoy reading on Monday.",explanation:"Capitalize the pronoun I and the name of the day." },
      { prompt:"Fix the capitals: we speak english at school.",answer:"We speak English at school.",explanation:"Capitalize the start of the sentence and the language name." },
    ],
    multiple:[
      { prompt:"Which sentence is punctuated correctly?",answer:"What time does the film start?",options:["What time does the film start.","What time does the film start?","What time, does the film start!","What time does the film start,"],explanation:"A direct question ends with a question mark." },
      { prompt:"Choose the correctly punctuated list.",answer:"I packed a book, a snack, and a pencil.",options:["I packed a book a snack and a pencil.","I packed a book, a snack, and a pencil.","I packed, a book a snack, and a pencil.","I packed a book; a snack and, a pencil."],explanation:"Commas separate the list items; the serial comma before and is a clear, common style." },
      { prompt:"Which mark best completes this strong reaction: What a huge wave___",answer:"!",options:["?",".","!",","],explanation:"An exclamation mark suits a strong reaction." },
    ],
  },
  Intermediate:{
    insert:[
      { prompt:"Add punctuation: Maya said I found the shell.",answer:"Maya said, “I found the shell.”",accepted:["Maya said, \"I found the shell.\""],explanation:"A comma introduces the direct quotation; quotation marks surround the exact words." },
      { prompt:"Add the missing apostrophe: The girls coats are on the hooks.",answer:"The girls’ coats are on the hooks.",accepted:["The girls' coats are on the hooks."],explanation:"The plural noun girls already ends in s, so the possessive apostrophe follows the s." },
      { prompt:"Add punctuation: I need one thing a pencil.",answer:"I need one thing: a pencil.",explanation:"A colon introduces the explanation after a complete clause." },
    ],
    identify:[
      { prompt:"What is the comma doing here? “After the game, we walked home.”",answer:"follows an introductory phrase",options:["joins two sentences","follows an introductory phrase","shows possession","ends a question"],explanation:"The comma separates the introductory phrase from the main clause." },
      { prompt:"What does the apostrophe show? “Nora’s sketch won a prize.”",answer:"possession",options:["a plural","possession","a question","an interruption"],explanation:"Nora’s means the sketch belongs to Nora." },
      { prompt:"What do quotation marks show? “I am ready,” said Jo.",answer:"exact spoken words",options:["a list","exact spoken words","a title of a chapter","a possessive noun"],explanation:"The quotation marks enclose the exact words Jo said." },
    ],
    correct:[
      { prompt:"Correct the punctuation: The sign said “Keep off the grass”.",answer:"The sign said, “Keep off the grass.”",accepted:["The sign said, \"Keep off the grass.\""],explanation:"In US style, a comma introduces the quote and the period goes inside the closing quotation mark." },
      { prompt:"Correct the apostrophe: The childrens books are here.",answer:"The children’s books are here.",accepted:["The children's books are here."],explanation:"Children is an irregular plural that does not end in s, so add ’s." },
      { prompt:"Correct the colon: Please bring: your notebook.",answer:"Please bring your notebook.",explanation:"Do not put a colon between a verb and its object. No colon is needed here." },
    ],
    capitalization:[
      { prompt:"Fix the capitals: on tuesday, lucas visited the pacific science center.",answer:"On Tuesday, Lucas visited the Pacific Science Center.",explanation:"Capitalize the sentence beginning, day, and proper names." },
      { prompt:"Fix the capitals: we studied french in april.",answer:"We studied French in April.",explanation:"Capitalize the sentence beginning, language, and month." },
      { prompt:"Fix the capitals: my aunt lives in new zealand.",answer:"My aunt lives in New Zealand.",explanation:"Capitalize each word in the proper place name New Zealand." },
    ],
    multiple:[
      { prompt:"Choose the correctly punctuated sentence.",answer:"After dinner, we played a board game.",options:["After dinner we, played a board game.","After dinner, we played a board game.","After, dinner we played a board game.","After dinner; we played a board game."],explanation:"A comma after the introductory phrase helps separate it from the main clause." },
      { prompt:"Which sentence uses an apostrophe correctly?",answer:"The rabbit’s ears were long.",options:["The rabbits’ ears was long. (one rabbit)","The rabbit’s ears were long.","The rabbit ears’ were long.","The rabbits ears were long."],explanation:"The singular possessive rabbit’s shows that the ears belong to one rabbit." },
      { prompt:"Choose the correctly punctuated quotation.",answer:"“We found it,” said Ana.",options:["“We found it”, said Ana.","“We found it,” said Ana.","We found it, “said Ana.”","“We found it” said, Ana."],explanation:"The comma belongs inside the closing quotation mark in US style, followed by the speaker tag." },
    ],
  },
  Advanced:{
    insert:[
      { prompt:"Join the related complete thoughts: The trail was steep we climbed slowly.",answer:"The trail was steep; we climbed slowly.",explanation:"A semicolon can join two closely related independent clauses." },
      { prompt:"Add punctuation: The workshop covers three skills planning drafting and editing.",answer:"The workshop covers three skills: planning, drafting, and editing.",accepted:["The workshop covers three skills: planning, drafting and editing."],explanation:"A colon follows a complete clause to introduce the list; commas separate the items." },
      { prompt:"Add punctuation around the extra detail: The lighthouse built in 1890 is still in use.",answer:"The lighthouse (built in 1890) is still in use.",explanation:"Parentheses can enclose extra, nonessential information." },
    ],
    identify:[
      { prompt:"Why is a semicolon used here? “The road was icy; the bus moved slowly.”",answer:"joins two related complete clauses",options:["introduces a list","joins two related complete clauses","marks possession","ends a question"],explanation:"Both parts can stand alone as complete sentences, and they are closely related." },
      { prompt:"Which punctuation mark joins the words in “a well-known author”?",answer:"hyphen",options:["em dash","hyphen","colon","semicolon"],explanation:"A hyphen joins the parts of the compound modifier well-known." },
      { prompt:"What do the parentheses signal in “The comet (visible at dawn) appeared”?",answer:"extra information",options:["a direct question","a list","extra information","exact dialogue"],explanation:"The phrase in parentheses adds detail but is not essential to the sentence." },
    ],
    correct:[
      { prompt:"Correct the semicolon: We stayed indoors; because the storm was strong.",answer:"We stayed indoors because the storm was strong.",explanation:"A semicolon should not separate a dependent because-clause from its main clause." },
      { prompt:"Correct the dash: The award-winning—author spoke to us.",answer:"The award-winning author spoke to us.",explanation:"Award-winning is a compound modifier; join its words with a hyphen, without a dash after it." },
      { prompt:"Correct the punctuation: My sister (who loves birds is visiting today.",answer:"My sister (who loves birds) is visiting today.",explanation:"Close the parenthetical phrase with a matching parenthesis." },
    ],
    capitalization:[
      { prompt:"Fix the capitals: professor nguyen teaches history at westlake high school.",answer:"Professor Nguyen teaches history at Westlake High School.",explanation:"Capitalize a title used before a name, the person’s name, and the school’s proper name." },
      { prompt:"Fix the capitals: we crossed the atlantic ocean in july.",answer:"We crossed the Atlantic Ocean in July.",explanation:"Capitalize the proper name Atlantic Ocean and the month July." },
      { prompt:"Fix the capitals: my brother studies japanese and biology.",answer:"My brother studies Japanese and biology.",explanation:"Capitalize language names. School subjects such as biology are usually lowercase unless part of a formal course title." },
    ],
    multiple:[
      { prompt:"Which sentence uses a semicolon correctly?",answer:"The lights dimmed; the play began.",options:["The lights dimmed; because the play began.","The lights dimmed; the play began.","The lights; dimmed the play began.","The lights dimmed; and the play began."],explanation:"Both clauses are complete, closely related thoughts. A coordinating conjunction is not needed after the semicolon." },
      { prompt:"Choose the sentence with correct US quotation punctuation.",answer:"Milo asked, “Are we there yet?”",options:["Milo asked, “Are we there yet”? ","Milo asked “Are we there yet?”","Milo asked, “Are we there yet?”","Milo asked, “Are we there yet?"],explanation:"The comma introduces the quote, and the question mark belongs inside the quotation marks because the quoted words are a question." },
      { prompt:"Which sentence uses a colon correctly?",answer:"We have one goal: finish the mural.",options:["Our goal is: to finish the mural.","We have one goal: finish the mural.","We have: one goal, finish the mural.","We have one: goal finish the mural."],explanation:"The words before the colon form a complete clause, and the colon introduces the explanation." },
    ],
  },
};

export function normalizePunctuationAnswer(value) {
  return value.trim().toLowerCase().replace(/[“”]/g, '"').replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").replace(/([([{])\s+/g, "$1").replace(/\s+([)\]}])/g, "$1");
}

export function evaluatePunctuationAnswer(submitted, expected, accepted = []) {
  if (!submitted.trim()) return { kind:"empty" };
  const answer = normalizePunctuationAnswer(submitted);
  const choices = [expected, ...accepted].map(normalizePunctuationAnswer);
  return { kind:choices.includes(answer) ? "correct" : "incorrect" };
}
