import "server-only";
import { quizQuestionBank } from "../quizzes/quiz-bank";

const objectivePool=["spelling","grammar","vocabulary","punctuation"].flatMap((area)=>Object.values(quizQuestionBank[area]).flat().map((q,index)=>({id:`${area}-${index}`,area:area[0].toUpperCase()+area.slice(1),type:"multiple",prompt:q.prompt,options:q.options,answer:q.answer,explanation:q.explanation})));
const fillTemplates=[
  {area:"Grammar",prompt:"Complete the sentence with the correct verb: My brother ___ to school every day.",answer:"walks",explanation:"A singular subject in the present simple takes a verb ending in -s."},
  {area:"Grammar",prompt:"Complete the sentence with the past tense: Yesterday, we ___ the new library.",answer:"visited",explanation:"The time marker yesterday calls for the simple past tense."},
  {area:"Grammar",prompt:"Complete the sentence with a suitable preposition: The book is ___ the table.",answer:"on",alternatives:["upon"],explanation:"On describes the book's position on the surface of the table."},
  {area:"Grammar",prompt:"Complete the sentence with a conjunction: I revised carefully ___ I wanted to feel ready.",answer:"because",alternatives:["as","since"],explanation:"Because introduces the reason for revising."},
  {area:"Grammar",prompt:"Replace the name with a pronoun: Amina and I finished the project. ___ presented it.",answer:"we",explanation:"We is the subject pronoun for Amina and the speaker together."},
  {area:"Grammar",prompt:"Name the adjective: The patient teacher explained the rule.",answer:"patient",explanation:"Patient describes the noun teacher."},
  {area:"Grammar",prompt:"Complete with the correct adverb: The careful reader spoke ___.",answer:"quietly",explanation:"Quietly describes how the reader spoke."},
  {area:"Vocabulary",prompt:"Write a synonym for cheerful.",answer:"happy",alternatives:["joyful","glad"],explanation:"Cheerful means feeling or showing happiness."},
  {area:"Vocabulary",prompt:"Write an antonym for ancient.",answer:"modern",alternatives:["new","recent"],explanation:"Modern describes something of the present or recent times."},
  {area:"Spelling",prompt:"Write the correctly spelled word: necesary / necessary.",answer:"necessary",explanation:"Necessary has one c and two s letters."},
  {area:"Punctuation",prompt:"Add the correct end mark: What a wonderful performance___",answer:"!",explanation:"An exclamation mark ends an exclamation."},
  {area:"Sentence construction",prompt:"Correct the sentence: She go to the market yesterday.",answer:"She went to the market yesterday.",alternatives:["Yesterday she went to the market."],explanation:"Use went, the past tense of go, with yesterday."},
  {area:"Correct word usage",prompt:"Choose and write the correct word: ___ going to join the reading club. (Their / They're)",answer:"They're",alternatives:["They’re","they're","they’re"],explanation:"They're is the contraction for they are."},
  {area:"Parts of speech",prompt:"Write the verb in this sentence: Birds build nests in spring.",answer:"build",explanation:"Build names the action performed by the birds."},
];
const passages=[
  {title:"A garden for everyone",text:"When the school yard had an unused corner, the learners asked their teacher if they could make a garden. They cleared the weeds, loosened the soil and planted beans, spinach and marigolds. Each class took turns watering the seedlings. A nearby carpenter gave them a small wooden sign. By the end of the term, the garden provided vegetables for the school kitchen and a quiet place where learners could read at lunchtime.",questions:[["What did learners plant?","Beans, spinach and marigolds."],["Who gave the group a wooden sign?","A nearby carpenter."],["How did classes care for the seedlings?","They took turns watering them."],["Give one benefit the garden provided.","Vegetables for the kitchen or a quiet reading place."],["When did learners use the quiet garden to read?","At lunchtime."]] },
  {title:"The late bus",text:"On Monday, Kito arrived at the bus stop early because he had a science book to return to his friend. The bus was delayed by road repairs. Instead of becoming upset, Kito called his friend and explained. When the bus arrived, the driver told passengers that a temporary route would avoid the work. Kito reached school safely, returned the book during break and thanked his friend for waiting.",questions:[["Why was Kito at the bus stop?","He needed to return a science book to his friend."],["What caused the delay?","Road repairs."],["How did Kito respond to the delay?","He called his friend and explained."],["What did the driver do to avoid the road work?","The driver used a temporary route."],["When did Kito return the book?","During break."]] },
  {title:"A message in the bottle",text:"During a beach clean-up, Lela found a glass bottle under a piece of driftwood. Inside was a folded note asking whoever found it to plant a tree for the future. The note had no name or address. Lela showed it to the group leader, who suggested planting a native tree near the community hall. Everyone agreed to help. They kept the note on the hall noticeboard to remind visitors that small actions can last for years.",questions:[["Where did Lela find the bottle?","Under a piece of driftwood."],["What did the note ask its finder to do?","Plant a tree for the future."],["Who did Lela show the note to?","The group leader."],["Where did they decide to plant the tree?","Near the community hall."],["Why was the note put on the noticeboard?","To remind visitors that small actions can have a lasting effect."]] },
  {title:"The library helper",text:"Every Wednesday after lessons, Musa helped at the village library. He returned books to the shelves, wiped the reading tables and helped younger children choose stories. One afternoon he noticed that several books about animals were missing from the catalogue. Musa checked the shelves carefully and found them in the wrong section. The librarian showed him how to update the catalogue so readers could find the books more easily.",questions:[["When did Musa help at the library?","Every Wednesday after lessons."],["Name one task Musa did there.","He returned books, cleaned tables or helped children choose stories."],["What problem did Musa notice in the catalogue?","Some animal books were missing from it."],["Where were the missing books?","In the wrong section."],["What skill did the librarian teach Musa?","How to update the catalogue."]] },
  {title:"A bridge of words",text:"The community reading group wanted families who spoke different home languages to feel welcome. They made a notice with a short greeting in each language represented in the group. A volunteer checked every translation with a fluent speaker before printing it. At the first meeting, parents and children read together, shared favourite stories and taught one another new words. The group planned to add more languages as new families joined.",questions:[["Why did the group make the multilingual notice?","To help families feel welcome."],["Who checked the translations?","A fluent speaker checked each translation."],["What did families do at the first meeting?","They read stories and shared or taught new words."],["How did they plan to respond when new families joined?","They planned to add more languages."],["What is one message supported by the passage?","Reading can bring people together across languages."]] },
];
const writingPrompts=[
  ["Correct this sentence and explain the change: The children was excited because they has won.","The children were excited because they had won.","Use were with the plural subject children and had with the completed earlier action."],
  ["Write a polite two-sentence request asking a teacher for help with a difficult word.","Could you please help me understand this word? I have tried using the context clues.","Award for a courteous request, clear purpose, complete sentences and suitable punctuation."],
  ["Construct one sentence using a prepositional phrase and underline (or identify) the phrase.","The cat slept beneath the warm chair.","Award for a complete sentence, a correct preposition and an identifiable prepositional phrase."],
  ["Write a short paragraph of 3–4 sentences about a useful habit for learning English.","One useful habit is reading a little each day. I keep a list of unfamiliar words. I look up their meanings and use them in new sentences. This helps me remember them.","Award for a clear topic, two relevant supporting details, sentence clarity and punctuation."],
  ["Combine these ideas into one clear sentence using a conjunction: The rain stopped. The team continued the match.","The rain stopped, so the team continued the match.","Accept a suitable conjunction and correct punctuation; both ideas must remain clear."],
];
const additionalWritingPrompts=[
  [
    ["Correct this sentence: They was waiting outside since noon.","They were waiting outside since noon.","Use were with the plural subject they; preserve the intended action."],
    ["Write two polite sentences asking a classmate to return a borrowed dictionary.","Could you please return the dictionary I lent you? I need it for my homework today.","Award for a courteous request, clear reference to the dictionary and correct sentence punctuation."],
    ["Join using although: The path was muddy. We reached the hall on time.","Although the path was muddy, we reached the hall on time.","Use although to show contrast and punctuate the introductory clause correctly."],
    ["Write 3–4 sentences about a helpful person in your community.","My neighbour is helpful. She checks on older residents. She also shares vegetables from her garden. Her kindness brings people together.","Award for a clear topic, relevant details, complete sentences and punctuation."],
    ["Write a sentence with a prepositional phrase that tells where a bag is.","The bag is beside the classroom door.","Award for a complete sentence and a phrase beginning with a suitable preposition."],
  ],
  [
    ["Correct this sentence: Each of the players have a water bottle.","Each of the players has a water bottle.","Each is singular and takes the verb has."],
    ["Write two sentences inviting a friend to join a reading group.","Would you like to join our reading group on Friday? We are sharing short stories.","Award for a clear invitation, useful detail, correct spelling and punctuation."],
    ["Combine with because: Nuru carried an umbrella. Dark clouds were gathering.","Nuru carried an umbrella because dark clouds were gathering.","Because correctly introduces the reason."],
    ["Write 3–4 sentences explaining how to care for a class plant.","Place the plant where it gets light. Water it when the soil is dry. Remove dead leaves carefully. Check it each week for new growth.","Award for at least two relevant steps in a logical order, with clear sentences."],
    ["Write a sentence using a comparative adjective to compare two books.","The blue book is shorter than the green book.","Award for a clear comparison with a correctly formed comparative adjective."],
  ],
  [
    ["Correct this sentence: Me and Asha is reading the notice.","Asha and I are reading the notice.","Use the subject pronoun I and the plural verb are."],
    ["Write a polite two-sentence question asking where the science room is.","Could you please tell me where the science room is? I am new to this building.","Award for a courteous question, clear meaning and correct punctuation."],
    ["Join using but: The story was short. It contained a powerful message.","The story was short, but it contained a powerful message.","But correctly connects two contrasting ideas."],
    ["Write 3–4 sentences about a place where you enjoy learning.","I enjoy learning in the library. It is quiet and has many books. I can read without distractions. The librarian also helps me find information.","Award for a clear topic, relevant supporting details and correct sentences."],
    ["Write one sentence with an adverb describing how someone listens.","Mina listened carefully to the instructions.","Award for a complete sentence with an adverb modifying the verb."],
  ],
  [
    ["Correct this sentence: The news are encouraging.","The news is encouraging.","News is an uncountable singular noun and takes is."],
    ["Write two polite sentences requesting a turn to use a classroom computer.","May I please use the computer when you have finished? I need to type my assignment.","Award for a courteous request, clear timing and purpose."],
    ["Combine with so: The bell rang. The learners packed their books.","The bell rang, so the learners packed their books.","So correctly shows the result."],
    ["Write 3–4 sentences about a useful way to prepare for a spelling test.","I prepare for a spelling test by practising a few words each day. I say each word slowly and look for its difficult part. Then I cover it and write it from memory. Finally, I check my spelling.","Award for a clear topic and at least two logical revision steps in complete sentences."],
    ["Change to the past tense: We make a poster for the event.","We made a poster for the event.","Made is the simple past tense of make."],
  ],
];
const normalize=(value)=>{const clean=String(value||"").normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase();return clean.length>1?clean.replace(/[.!?]+$/g,""):clean;};

export const examPapers=Array.from({length:5},(_,paperIndex)=>{
  const paperNumber=paperIndex+1;const passage=passages[paperIndex];const offset=paperIndex*7;
  const mc=Array.from({length:30},(_,i)=>{const source=objectivePool[(offset+i)%objectivePool.length];return {...source,id:`mc-${i+1}`,marks:2};});
  const fills=Array.from({length:10},(_,i)=>{const source=fillTemplates[(paperIndex*3+i)%fillTemplates.length];return {...source,id:`fill-${i+1}`,type:"short",marks:1};});
  const reading=passage.questions.map(([prompt,answer],i)=>({id:`reading-${i+1}`,area:"Reading comprehension",type:"multiple",prompt:`${passage.title}: ${prompt}`,passage:passage.text,options:[answer,...["The passage does not say.","A different detail from the passage.","An idea that contradicts the passage."].slice(0,3)].sort((a,b)=>((a.length+paperNumber*3)%7)-((b.length+paperNumber*3)%7)),answer,explanation:`The passage states this detail directly or supports it with the events described.`,marks:3}));
  const writingSet=paperIndex===0?writingPrompts:additionalWritingPrompts[paperIndex-1];
  const written=writingSet.map(([prompt,sampleAnswer,criteria],i)=>({id:`written-${i+1}`,area:"Writing and sentence construction",type:"written",prompt,marks:3,sampleAnswer,criteria}));
  const questions=[...mc,...fills,...reading,...written].map((q,index)=>({...q,number:index+1}));
  return {number:paperNumber,title:`English Examination Paper ${paperNumber}`,durationMinutes:90,totalQuestions:questions.length,totalMarks:questions.reduce((sum,q)=>sum+q.marks,0),instructions:["Answer all 50 questions.","Questions 1–30 carry 2 marks each; Questions 31–40 carry 1 mark each; Questions 41–50 carry 3 marks each.","For short answers, use clear English. Written responses are reviewed by a teacher.","These are original practice papers and are not official past examination papers."],questions};
});

export function sanitizePaper(paper){return {number:paper.number,title:paper.title,durationMinutes:paper.durationMinutes,totalQuestions:paper.totalQuestions,totalMarks:paper.totalMarks,instructions:paper.instructions,questions:paper.questions.map(({answer,alternatives,explanation,sampleAnswer,criteria,...safe})=>safe)};}
export function markExam(paper,answers){
  let awarded=0,correct=0,wrong=0,unanswered=0,pendingMarks=0;const topicTotals={};const review=[];
  paper.questions.forEach((question,index)=>{const selected=String(answers?.[index]||"").slice(0,2000);const topic=question.area;topicTotals[topic]??={awarded:0,total:0,attempted:0};topicTotals[topic].total+=question.marks;
    if(question.type==="written"){pendingMarks+=question.marks;review.push({number:index+1,area:topic,prompt:question.prompt,selected,sampleAnswer:question.sampleAnswer,criteria:question.criteria,marks:question.marks,awarded:null,explanation:"Awaiting teacher review."});return;}
    const hasAnswer=Boolean(normalize(selected));if(!hasAnswer){unanswered++;}else{const accepted=[question.answer,...(question.alternatives||[])].map(normalize);if(accepted.includes(normalize(selected))){awarded+=question.marks;correct++;topicTotals[topic].awarded+=question.marks;topicTotals[topic].attempted++;}else{wrong++;topicTotals[topic].attempted++;}}
    review.push({number:index+1,area:topic,prompt:question.prompt,selected,correctAnswer:question.answer,explanation:question.explanation,marks:question.marks,awarded:acceptedAnswer(question,selected)?question.marks:0});
  });
  const topics=Object.entries(topicTotals).map(([name,result])=>({name,...result,percentage:result.total?Math.round(result.awarded/result.total*100):0}));
  return {score:awarded,totalMarks:paper.totalMarks,percentage:awarded,correct,wrong,unanswered,pendingMarks,pendingQuestions:paper.questions.filter((question)=>question.type==="written").length,isProvisional:pendingMarks>0,topics,review};
}
function acceptedAnswer(question,selected){return [question.answer,...(question.alternatives||[])].some((answer)=>normalize(answer)===normalize(selected));}
