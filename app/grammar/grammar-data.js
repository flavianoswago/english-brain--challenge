export const grammarLevels = ["Beginner", "Intermediate", "Advanced"];

export const grammarCategories = ["All topics", "Parts of speech", "Word forms", "Sentences & punctuation"];

export const grammarLessons = [
  { id:"nouns", title:"Nouns", category:"Parts of speech", level:"Beginner", definition:"A noun names a person, place, thing, or idea.", explanation:"Nouns can be common (teacher, park) or proper (Maya, London). Proper nouns begin with capital letters.", example:"The artist painted a picture.", correct:"The puppy chased the ball.", incorrect:"The puppy chased ball.", practice:{prompt:"Name the noun in: The robin built a nest.",answer:"robin or nest",explanation:"Robin names an animal; nest names a thing."}, quiz:{prompt:"Which word is the noun in ‘the mountain’?",options:["quickly","mountain","blue","jump"],answer:"mountain",explanation:"Mountain names a landform."} },
  { id:"pronouns", title:"Pronouns", category:"Parts of speech", level:"Beginner", definition:"A pronoun takes the place of a noun.", explanation:"Pronouns such as I, you, she, it, we, and they help us avoid repeating names and things.", example:"Lena has a book. She reads it every night.", correct:"She is ready.", incorrect:"Her is ready.", practice:{prompt:"Replace ‘The children’ with a pronoun: The children are ready.",answer:"They are ready.",explanation:"They is a subject pronoun that replaces the children."}, quiz:{prompt:"Choose the subject pronoun: ‘We found our seats.’",options:["found","seats","We","our"],answer:"We",explanation:"We is the subject pronoun. Our shows possession."} },
  { id:"verbs", title:"Verbs", category:"Parts of speech", level:"Beginner", definition:"A verb shows an action or a state of being.", explanation:"Action verbs tell what someone or something does. Forms of be, such as is and were, tell a state of being.", example:"The clouds drifted across the sky.", correct:"The soup smells delicious.", incorrect:"The soup delicious.", practice:{prompt:"Find the verb: My cousins laughed at the joke.",answer:"laughed",explanation:"Laughed tells what the cousins did."}, quiz:{prompt:"Which word is the verb? ‘The baby sleeps.’",options:["baby","the","sleeps","soft"],answer:"sleeps",explanation:"Sleeps tells what the baby does."} },
  { id:"adjectives", title:"Adjectives", category:"Parts of speech", level:"Beginner", definition:"An adjective describes a noun or pronoun.", explanation:"Adjectives can tell what kind, which one, or how many.", example:"Three bright kites floated overhead.", correct:"We saw a tiny green frog.", incorrect:"We saw a greenly frog.", practice:{prompt:"Which word describes the puppy? ‘The playful puppy wagged its tail.’",answer:"playful",explanation:"Playful describes what kind of puppy."}, quiz:{prompt:"Choose the adjective: ‘A noisy bus stopped.’",options:["stopped","noisy","bus","a"],answer:"noisy",explanation:"Noisy describes the bus."} },
  { id:"adverbs", title:"Adverbs", category:"Parts of speech", level:"Intermediate", definition:"An adverb describes a verb, adjective, or another adverb.", explanation:"Adverbs often tell how, when, where, or how often. Many end in -ly, but not all do.", example:"The team practiced carefully.", correct:"We arrived early.", incorrect:"She sang beautiful.", practice:{prompt:"What does the adverb tell you? ‘He spoke softly.’",answer:"how",explanation:"Softly tells how he spoke."}, quiz:{prompt:"Which word is an adverb? ‘The turtle moved slowly.’",options:["turtle","moved","slowly","the"],answer:"slowly",explanation:"Slowly describes how the turtle moved."} },
  { id:"prepositions", title:"Prepositions", category:"Parts of speech", level:"Intermediate", definition:"A preposition shows a relationship, often in place or time.", explanation:"Prepositions such as under, beside, through, before, and during connect a noun or pronoun to the rest of a sentence. The noun phrase is the object of the preposition.", example:"The keys are under the cushion.", correct:"We walked through the tunnel.", incorrect:"We walked through.", practice:{prompt:"Find the preposition: The bird flew above the trees.",answer:"above",explanation:"Above shows where the bird flew in relation to the trees."}, quiz:{prompt:"Which word is the preposition? ‘We met after lunch.’",options:["met","after","lunch","we"],answer:"after",explanation:"After relates the meeting to a time."} },
  { id:"conjunctions", title:"Conjunctions", category:"Parts of speech", level:"Intermediate", definition:"A conjunction joins words, phrases, or clauses.", explanation:"Coordinating conjunctions include for, and, nor, but, or, yet, and so. Use them to connect ideas of equal importance.", example:"I wanted to play, but it began to rain.", correct:"Mina packed socks and a sweater.", incorrect:"Mina packed socks, a sweater.", practice:{prompt:"Choose a conjunction to show a contrast: I was tired, ___ I finished my book.",answer:"but or yet",explanation:"But and yet both show a contrast between the two ideas."}, quiz:{prompt:"Which word joins the ideas? ‘We can walk or take the bus.’",options:["can","walk","or","the"],answer:"or",explanation:"Or joins two choices."} },
  { id:"interjections", title:"Interjections", category:"Parts of speech", level:"Beginner", definition:"An interjection is a word or short phrase that expresses a sudden feeling.", explanation:"Interjections stand apart from the sentence. A comma often follows a mild interjection; an exclamation mark can show a stronger feeling.", example:"Hooray! Our class won the garden award.", correct:"Oh, I left my notebook at home.", incorrect:"Oh I left my notebook at home.", practice:{prompt:"Add an interjection to show surprise: ‘___, that rainbow is huge!’",answer:"Wow",explanation:"Wow expresses surprise; a comma follows it in this sentence."}, quiz:{prompt:"Which word is an interjection? ‘Oops, I dropped my pencil.’",options:["dropped","pencil","Oops","my"],answer:"Oops",explanation:"Oops expresses a sudden feeling about a small mistake."} },
  { id:"articles", title:"Articles", category:"Parts of speech", level:"Beginner", definition:"Articles are the words a, an, and the, used before nouns.", explanation:"Use a before a consonant sound and an before a vowel sound. Use the for a specific person or thing. The sound, not just the first letter, matters.", example:"An hour passed before the bus arrived.", correct:"She adopted a puppy and named it Comet.", incorrect:"He ate a apple.", practice:{prompt:"Choose the article: We saw ___ eagle in the tree.",answer:"an",explanation:"Eagle begins with a vowel sound, so use an."}, quiz:{prompt:"Which sentence uses an article correctly?",options:["I saw a owl.","I saw an owl.","I saw an dog.","I saw a apple."],answer:"I saw an owl.",explanation:"Owl begins with a vowel sound; an is correct."} },
  { id:"singular-plural", title:"Singular and Plural", category:"Word forms", level:"Beginner", definition:"A singular noun names one; a plural noun names more than one.", explanation:"Most nouns add -s or -es for a plural. Some change spelling (child/children, mouse/mice), so check irregular forms.", example:"One child drew a picture; two children shared crayons.", correct:"The boxes are by the door.", incorrect:"The boxs are by the door.", practice:{prompt:"Write the plural of ‘leaf’.",answer:"leaves",explanation:"Leaf changes f to v and adds -es: leaves."}, quiz:{prompt:"What is the plural of ‘child’?",options:["childs","childes","children","childrens"],answer:"children",explanation:"Children is the irregular plural of child."} },
  { id:"tenses", title:"Present, Past and Future Tenses", category:"Word forms", level:"Intermediate", definition:"Verb tense shows when an action happens.", explanation:"Present tense describes what happens now or regularly; past tense describes what already happened; future tense describes what will happen.", example:"Today I walk. Yesterday I walked. Tomorrow I will walk.", correct:"Next week, we will visit the museum.", incorrect:"Yesterday, we will visit the museum.", practice:{prompt:"Change to past tense: ‘The dog jumps over the log.’",answer:"The dog jumped over the log.",explanation:"Jumped is the regular past-tense form of jump."}, quiz:{prompt:"Which sentence is in the future tense?",options:["We visit the library.","We visited the library.","We will visit the library.","We are at the library."],answer:"We will visit the library.",explanation:"Will visit marks a future action."} },
  { id:"agreement", title:"Subject-Verb Agreement", category:"Word forms", level:"Intermediate", definition:"A sentence’s subject and verb must agree in number.", explanation:"A singular subject usually takes a singular present-tense verb; a plural subject takes a plural verb. Do not be distracted by words between them.", example:"The basket of apples is on the table.", correct:"My friends bring their lunches.", incorrect:"My friends brings their lunches.", practice:{prompt:"Choose the verb: The list of supplies (is / are) on the desk.",answer:"is",explanation:"List is the singular subject; of supplies is a phrase describing it."}, quiz:{prompt:"Choose the correct sentence.",options:["The birds sings at dawn.","The bird sing at dawn.","The birds sing at dawn.","The birds is singing at dawn."],answer:"The birds sing at dawn.",explanation:"The plural subject birds agrees with the base-form verb sing."} },
  { id:"sentence-construction", title:"Sentence Construction", category:"Sentences & punctuation", level:"Beginner", definition:"A complete sentence expresses a complete thought, usually with a subject and a predicate.", explanation:"The subject tells who or what the sentence is about. The predicate tells what the subject does or is. A complete sentence begins with a capital letter and ends with suitable punctuation.", example:"The little boat sailed across the lake.", correct:"Because the rain stopped, we went outside.", incorrect:"Because the rain stopped.", practice:{prompt:"What is missing? ‘Ran to the gate.’",answer:"a subject",explanation:"The sentence needs to say who ran, such as ‘Maya ran to the gate.’"}, quiz:{prompt:"Which is a complete sentence?",options:["Under the old bridge.","While we waited.","The train arrived on time.","Running through the park."],answer:"The train arrived on time.",explanation:"It has a subject (train) and a predicate (arrived on time) and expresses a complete thought."} },
  { id:"voice", title:"Active and Passive Voice", category:"Sentences & punctuation", level:"Advanced", definition:"Voice shows whether the subject performs or receives the action.", explanation:"In active voice, the subject does the action. In passive voice, the subject receives it; a form of be plus a past participle is used, and the doer may be named in a by-phrase.", example:"Active: The class planted a tree. Passive: A tree was planted by the class.", correct:"The librarian organized the books. (active)", incorrect:"The books was organized by the librarian.", practice:{prompt:"Change to passive voice: ‘The coach praised the team.’",answer:"The team was praised by the coach.",explanation:"The team receives the action; use was + praised."}, quiz:{prompt:"Which sentence is in passive voice?",options:["Nora painted the mural.","The mural was painted by Nora.","Nora is painting the mural.","Nora paints murals."],answer:"The mural was painted by Nora.",explanation:"The mural receives the action and is followed by was painted."} },
  { id:"speech", title:"Direct and Indirect Speech", category:"Sentences & punctuation", level:"Advanced", definition:"Direct speech quotes a speaker’s exact words; indirect speech reports what the speaker said.", explanation:"Use quotation marks around direct speech. In indirect speech, remove the quotation marks and adjust pronouns or verb tense when needed to fit the reporting sentence.", example:"Direct: Ravi said, ‘I am ready.’ Indirect: Ravi said that he was ready.", correct:"Mia said, ‘I found the key.’", incorrect:"Mia said that ‘I found the key.’ (quotation marks do not fit this indirect report)", practice:{prompt:"Report indirectly: Ella said, ‘I am hungry.’",answer:"Ella said that she was hungry.",explanation:"Change I to she and am to was to fit the reporting clause."}, quiz:{prompt:"Which is indirect speech?",options:["‘We are leaving,’ they said.","They said, ‘We are leaving.’","They said that they were leaving.","‘They were leaving.’"],answer:"They said that they were leaving.",explanation:"It reports the idea without quoting the exact words."} },
  { id:"punctuation", title:"Punctuation in Sentences", category:"Sentences & punctuation", level:"Intermediate", definition:"Punctuation marks organize writing and help readers understand meaning.", explanation:"Use a period for a statement, a question mark for a direct question, and an exclamation mark for strong feeling. Commas separate items in a list and set off some introductory words.", example:"Before lunch, we visited the museum.", correct:"Where did you put the map?", incorrect:"Where did you put the map.", practice:{prompt:"Add the correct ending mark: ‘What time is the show’",answer:"?",explanation:"It is a direct question, so it ends with a question mark."}, quiz:{prompt:"Which sentence uses punctuation correctly?",options:["First, wash your hands.","First wash, your hands.","First wash your hands,.","First wash your hands?"],answer:"First, wash your hands.",explanation:"The comma follows the introductory word First, and the instruction ends with a period."} },
];

export const grammarActivities = [
  { id:"identify", title:"Identify Parts of Speech", icon:"Aa", description:"Spot nouns, verbs, adjectives, and more in a sentence." },
  { id:"complete", title:"Complete the Sentence", icon:"✦", description:"Choose a word that makes the sentence work." },
  { id:"correct", title:"Correct the Grammar", icon:"✓", description:"Edit a sentence and explain what needs fixing." },
  { id:"arrange", title:"Arrange the Words", icon:"↔", description:"Put the words in order to build a clear sentence." },
  { id:"multiple", title:"Grammar Multiple Choice", icon:"☷", description:"Use what you know to choose the best answer." },
];

export function normalizeGrammarAnswer(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ");
}

export function evaluateGrammarAnswer(submitted, expected, acceptedAnswers = []) {
  if (!submitted.trim()) return { kind:"empty" };
  const normalized = normalizeGrammarAnswer(submitted);
  const accepted = [expected, ...acceptedAnswers].map(normalizeGrammarAnswer);
  return { kind:accepted.includes(normalized) ? "correct" : "incorrect" };
}

export const grammarQuestions = {
  Beginner: {
    identify: [
      { sentence:"The puppy chased a red ball.", focus:"Which word is the noun that names an animal?", answer:"puppy", options:["chased","red","puppy","the"], explanation:"Puppy is a noun naming an animal." },
      { sentence:"Maya sings sweetly.", focus:"Which word is the verb?", answer:"sings", options:["Maya","sings","sweetly","the"], explanation:"Sings tells what Maya does." },
      { sentence:"The tall tree swayed.", focus:"Which word is the adjective?", answer:"tall", options:["tree","swayed","tall","the"], explanation:"Tall describes the noun tree." },
    ],
    complete: [
      { sentence:"The birds ___ in the morning.", answer:"sing", options:["sings","sing","sang (every morning)","singing"], explanation:"Birds is plural, so the present-tense verb is sing." },
      { sentence:"I saw ___ owl in the tree.", answer:"an", options:["a","an","the (any owl)","are"], explanation:"An comes before a vowel sound, as in owl." },
      { sentence:"Sam and ___ walked to class.", answer:"I", options:["me","I","mine","my"], explanation:"I is the subject pronoun doing the action walked." },
    ],
    correct: [
      { sentence:"She walk to school every day.", answer:"She walks to school every day.", explanation:"A singular present-tense subject she takes walks." },
      { sentence:"We saw a elephant at the zoo.", answer:"We saw an elephant at the zoo.", explanation:"Use an before the vowel sound at the start of elephant." },
      { sentence:"The cats is sleeping.", answer:"The cats are sleeping.", explanation:"The plural subject cats agrees with are." },
    ],
    arrange: [
      { words:["reads","Every","night,","Ava","a","story."], answer:"Ava reads a story every night.", explanation:"Ava is the subject; reads is the verb. Put the time phrase at the end." },
      { words:["is","The","very","sky","blue."], answer:"The sky is very blue.", explanation:"The subject (sky) comes before the linking verb is and its description." },
      { words:["our","We","finished","homework."], answer:"We finished our homework.", explanation:"A complete statement places the subject before the verb and its object." },
    ],
    multiple: [
      { prompt:"Which sentence is complete?", answer:"The kitten curled up.", options:["Under the warm blanket.","The kitten curled up.","Because the door opened.","Running across the yard."], explanation:"The kitten curled up has a subject, a verb, and a complete thought." },
      { prompt:"Choose the correct plural of ‘box.’", answer:"boxes", options:["boxs","boxes","boxies","box's"], explanation:"Nouns ending in x usually add -es: boxes." },
      { prompt:"Which word is a pronoun?", answer:"they", options:["garden","bright","they","climbed"], explanation:"They can take the place of a plural noun." },
    ],
  },
  Intermediate: {
    identify: [
      { sentence:"The careful driver stopped suddenly.", focus:"Which word is the adverb?", answer:"suddenly", options:["careful","driver","stopped","suddenly"], explanation:"Suddenly tells how the driver stopped." },
      { sentence:"We walked through the garden.", focus:"Which word is the preposition?", answer:"through", options:["walked","through","garden","we"], explanation:"Through shows the relationship between walked and the garden." },
      { sentence:"I wanted tea, but I chose water.", focus:"Which word is the conjunction?", answer:"but", options:["wanted","tea","but","water"], explanation:"But joins two contrasting clauses." },
    ],
    complete: [
      { sentence:"The basket of peaches ___ on the counter.", answer:"is", options:["are","is","were","be"], explanation:"Basket is the singular subject; the phrase of peaches does not change its number." },
      { sentence:"Nina has ___ umbrella for the rain.", answer:"an", options:["a","an","some","is"], explanation:"Umbrella begins with a vowel sound, so use an." },
      { sentence:"The class completed the project ___ shared it.", answer:"and", options:["under","and","quickly","soft"], explanation:"And joins two actions of equal importance." },
    ],
    correct: [
      { sentence:"The group of hikers are ready.", answer:"The group of hikers is ready.", explanation:"Group is the singular subject, so use is." },
      { sentence:"He finished the puzzle quick.", answer:"He finished the puzzle quickly.", explanation:"Quickly is the adverb describing how he finished." },
      { sentence:"I put the book in top of the table.", answer:"I put the book on top of the table.", explanation:"The phrase for a surface location is ‘on top of.’" },
    ],
    arrange: [
      { words:["carefully","The","glass","carried","was","by","Noah."], answer:"The glass was carried carefully by Noah.", explanation:"The glass receives the action in passive voice; was carried is the verb phrase." },
      { words:["although","We","continued","raining,","it","was"], answer:"Although it was raining, we continued.", explanation:"The although-clause introduces the contrast and takes a comma before the main clause." },
      { words:["usually","My","arrives","bus","early."], answer:"My bus usually arrives early.", explanation:"The subject my bus comes first; usually modifies arrives." },
    ],
    multiple: [
      { prompt:"Which sentence has correct subject-verb agreement?", answer:"Each of the players is ready.", options:["Each of the players are ready.","Each of the players is ready.","Each players is ready.","Each of the player are ready."], explanation:"Each is singular, so it takes is." },
      { prompt:"Which sentence uses an adverb correctly?", answer:"The choir sang beautifully.", options:["The choir sang beautiful.","The choir sang beautifully.","The beautifully choir sang.","The choir beautifully song."], explanation:"Beautifully modifies the verb sang." },
      { prompt:"Choose the correct conjunction: ‘I can read ___ draw.’", answer:"and", options:["between","and","under","although"], explanation:"And joins the two activities in the list." },
    ],
  },
  Advanced: {
    identify: [
      { sentence:"The report was prepared by the research team.", focus:"Which phrase shows the doer in this passive sentence?", answer:"by the research team", options:["The report","was prepared","by the research team","the report was"], explanation:"The by-phrase names the agent who performed the action." },
      { sentence:"After the bell rang, the students left.", focus:"Which word introduces the dependent clause?", answer:"After", options:["bell","rang","After","students"], explanation:"After is a subordinating conjunction introducing the time clause." },
      { sentence:"‘I am ready,’ Leila said.", focus:"Which punctuation marks enclose the exact spoken words?", answer:"quotation marks", options:["parentheses","quotation marks","commas only","apostrophes"], explanation:"Quotation marks enclose the speaker’s exact words." },
    ],
    complete: [
      { sentence:"The final decision ___ by the committee yesterday.", answer:"was made", options:["made","was made","is making","make"], explanation:"The subject decision receives the action; was made is passive past tense." },
      { sentence:"The captain said that ___ would return before sunset.", answer:"she", options:["I","she","her (subject)","herself"], explanation:"In reported speech, the pronoun changes to match the captain." },
      { sentence:"Neither the coach nor the players ___ available today.", answer:"are", options:["is","are","was","be"], explanation:"With neither/nor, the verb commonly agrees with the nearer subject; players is plural." },
    ],
    correct: [
      { sentence:"The invitations was sent yesterday.", answer:"The invitations were sent yesterday.", explanation:"Plural invitations requires were." },
      { sentence:"Arun said that, ‘I am tired.’", answer:"Arun said that he was tired.", explanation:"Do not combine that with a direct quotation. Report the words without quotation marks and adjust the pronoun." },
      { sentence:"The results were announce this morning.", answer:"The results were announced this morning.", explanation:"Passive voice needs the past participle announced after were." },
    ],
    arrange: [
      { words:["was","by","The","discovered","cave","a","team."], answer:"The cave was discovered by a team.", explanation:"Passive voice uses the receiver (the cave) as subject, followed by was discovered." },
      { words:["that","She","she","explained","had","missed","train.","the"], answer:"She explained that she had missed the train.", explanation:"The reporting clause comes first, followed by that and the reported clause." },
      { words:["unclear,","revised","Although","carefully.","it","was","the","draft","was"], answer:"Although the draft was unclear, it was revised carefully.", explanation:"Place the dependent although-clause first, then the main clause after a comma." },
    ],
    multiple: [
      { prompt:"Which sentence uses passive voice correctly?", answer:"The mural was restored by local artists.", options:["Local artists restored the mural.","The mural was restored by local artists.","The mural restoring by artists.","Local artists was restoring the mural."], explanation:"Was restored is the passive verb phrase; the mural receives the action." },
      { prompt:"Choose the correctly punctuated direct quotation.", answer:"Mara said, ‘We are ready.’", options:["Mara said ‘We are ready’.","Mara said, ‘We are ready.’","Mara said: ‘We are ready’.","Mara said ‘We are ready.’"], explanation:"A comma introduces the quotation, and the period goes inside the closing quotation mark in this style." },
      { prompt:"Which is the correct indirect report of ‘I have finished,’ Jo said?", answer:"Jo said that she had finished.", options:["Jo said that I have finished.","Jo said that she had finished.","Jo said, ‘She had finished.’", "Jo said that she has finish."], explanation:"Change I to she and backshift have finished to had finished in this reported context." },
    ],
  },
};
