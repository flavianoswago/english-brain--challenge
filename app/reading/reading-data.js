export const readingLevels = ["Beginner", "Intermediate", "Advanced"];
export const readingCategories = ["All categories", "Short Stories", "Educational Passages", "Descriptive Passages", "Informative Articles"];

export const readingPassages = [
  {
    id:"lantern-on-the-path", title:"The Lantern on the Path", category:"Short Stories", subject:"A story about helping others", level:"Beginner", minutes:3,
    passage:"On her way home, Nia noticed a small lantern beside the garden gate. Its glass was dusty, but a warm light still glowed inside. She remembered that Mr. Lee, who lived nearby, used the path after sunset. Nia carried the lantern to his porch and knocked. Mr. Lee smiled when he saw it. “I thought I had lost this,” he said. He cleaned the glass and placed the lantern by the gate again. The path looked brighter, and Nia walked home feeling glad that she had stopped to help.",
    vocabulary:[{word:"porch",definition:"A covered area at the entrance to a house."},{word:"glowed",definition:"Shone with a soft, steady light."}],
    questions:[
      {type:"multiple",prompt:"Where did Nia find the lantern?",options:["Beside the garden gate","On the road","Inside a shop","At school"],answer:"Beside the garden gate",explanation:"The first sentence says Nia noticed it beside the garden gate."},
      {type:"truefalse",prompt:"Mr. Lee used the path after sunset.",options:["True","False"],answer:"True",explanation:"Nia remembered that Mr. Lee used the path after sunset."},
      {type:"blank",prompt:"Mr. Lee cleaned the glass and placed the lantern by the ___. ",answer:"gate",explanation:"He put the lantern by the gate again."},
      {type:"short",prompt:"Why did Nia feel glad as she walked home?",sampleAnswer:"She felt glad because she had stopped to help Mr. Lee return his lantern.",guidance:"Look for what Nia did for Mr. Lee and how the story says she felt at the end."},
    ],
  },
  {
    id:"market-morning", title:"A Morning at the Market", category:"Educational Passages", subject:"Everyday life", level:"Beginner", minutes:3,
    passage:"Every Saturday, Omar visits the neighborhood market with his grandfather. They bring a cloth bag so they can carry their food without using extra plastic bags. First, they choose apples and carrots from a farmer’s table. Then Omar helps weigh the vegetables on a small scale. His grandfather asks the seller where the carrots grew. They learn that the carrots came from a farm just outside town. Before leaving, Omar writes the price in a notebook. At home, he helps wash the vegetables for lunch. The trip teaches him where food comes from and how to plan a simple shopping list.",
    vocabulary:[{word:"neighborhood",definition:"The area around where people live."},{word:"scale",definition:"A tool used to measure how heavy something is."}],
    questions:[
      {type:"multiple",prompt:"What do Omar and his grandfather bring to the market?",options:["A cloth bag","A large box","A glass jar","A basket of books"],answer:"A cloth bag",explanation:"They bring a cloth bag to carry food without extra plastic bags."},
      {type:"truefalse",prompt:"The carrots came from a farm outside town.",options:["True","False"],answer:"True",explanation:"The seller tells them the carrots came from a nearby farm outside town."},
      {type:"blank",prompt:"Omar writes the price in a ___. ",answer:"notebook",explanation:"Before leaving, Omar writes the price in a notebook."},
      {type:"short",prompt:"Name one thing Omar learns from going to the market.",sampleAnswer:"He learns where food comes from or how to plan a shopping list.",guidance:"Use the last sentence to find one of the lessons from the trip."},
    ],
  },
  {
    id:"water-cycle", title:"A Journey Through the Water Cycle", category:"Educational Passages", subject:"Science", level:"Beginner", minutes:3,
    passage:"Water is always moving between Earth’s surface and the air. Sunlight warms water in oceans, lakes, and rivers. Some of it changes into an invisible gas called water vapor and rises. High in the cooler air, the vapor cools and forms tiny drops in clouds. This change is called condensation. When the drops join and become heavy, they fall as rain or snow. The water then flows into streams, lakes, or the ground, and the cycle can begin again. Plants also release water vapor from their leaves. The water cycle helps move fresh water around our planet.",
    vocabulary:[{word:"vapor",definition:"A gas form of a substance that is usually a liquid or solid."},{word:"condensation",definition:"The change from a gas into tiny liquid drops."}],
    questions:[
      {type:"multiple",prompt:"What provides warmth that changes some surface water into vapor?",options:["Sunlight","Moonlight","Wind","Soil"],answer:"Sunlight",explanation:"The passage says sunlight warms surface water, allowing some to become water vapor."},
      {type:"truefalse",prompt:"Condensation happens when water vapor cools and forms tiny drops.",options:["True","False"],answer:"True",explanation:"The passage defines condensation as vapor cooling into tiny drops."},
      {type:"blank",prompt:"Heavy drops fall from clouds as rain or ___. ",answer:"snow",explanation:"The passage says the drops fall as rain or snow."},
      {type:"short",prompt:"How does the water cycle help Earth?",sampleAnswer:"It moves fresh water around the planet.",guidance:"The final sentence summarizes one important job of the water cycle."},
    ],
  },
  {
    id:"pollinator-garden", title:"A Garden for Pollinators", category:"Educational Passages", subject:"Environment", level:"Intermediate", minutes:4,
    passage:"A school garden can be more than a place to grow vegetables. It can also offer food and shelter to pollinators such as bees, butterflies, and some birds. These animals carry pollen from one flower to another. That transfer helps many plants make seeds and fruit. Gardeners can support pollinators by planting different flowers that bloom at different times of year. A shallow dish of water gives visiting insects a safe place to drink. Pesticides can harm helpful insects, so schools often choose gentler ways to manage garden pests. When students observe the garden, they begin to see how living things depend on one another.",
    vocabulary:[{word:"pollinator",definition:"An animal that moves pollen between flowers."},{word:"pesticide",definition:"A substance used to control insects or other pests."}],
    questions:[
      {type:"multiple",prompt:"What does a pollinator carry between flowers?",options:["Pollen","Seeds","Soil","Water"],answer:"Pollen",explanation:"Pollinators carry pollen from one flower to another."},
      {type:"truefalse",prompt:"A shallow dish of water can give visiting insects a place to drink.",options:["True","False"],answer:"True",explanation:"The passage suggests a shallow dish as a safe water source."},
      {type:"blank",prompt:"Planting flowers that bloom at different times can provide food through more of the ___. ",answer:"year",explanation:"Flowers blooming at different times help support pollinators at different parts of the year."},
      {type:"short",prompt:"Why might a school avoid using pesticides in its garden?",sampleAnswer:"Some pesticides can harm helpful insects, including pollinators.",guidance:"Find the sentence about pesticides and consider which animals they may harm."},
    ],
  },
  {
    id:"solar-panels", title:"How Solar Panels Make Electricity", category:"Educational Passages", subject:"Technology", level:"Intermediate", minutes:4,
    passage:"Solar panels collect energy from sunlight and help turn it into electricity. Each panel contains many small units called solar cells. When light reaches a cell, it can set tiny particles in motion and create an electric current. Wires carry this current to a home or to a battery for later use. Solar panels work best in bright light, but they can still produce some electricity on cloudy days. They do not burn fuel while making power, so generating electricity this way creates very little air pollution during operation. Solar technology is one tool communities can use as they move toward cleaner sources of energy.",
    vocabulary:[{word:"current",definition:"A flow of electric charge through a material."},{word:"operation",definition:"The way a machine or system works."}],
    questions:[
      {type:"multiple",prompt:"What do wires carry from solar cells?",options:["Electric current","Clouds","Fuel","Sunlight itself"],answer:"Electric current",explanation:"The passage says wires carry the current to a home or battery."},
      {type:"truefalse",prompt:"Solar panels can produce no electricity at all on cloudy days.",options:["True","False"],answer:"False",explanation:"They can still produce some electricity on cloudy days."},
      {type:"blank",prompt:"Solar panels contain many small units called solar ___. ",answer:"cells",explanation:"The small units inside a panel are solar cells."},
      {type:"short",prompt:"Give one reason solar power can be considered a cleaner energy source.",sampleAnswer:"Solar panels do not burn fuel while generating electricity, so they create very little air pollution during operation.",guidance:"Look for the passage’s comparison between generating solar power and burning fuel."},
    ],
  },
  {
    id:"learning-rest", title:"Why Rest Helps Learning", category:"Educational Passages", subject:"Education", level:"Intermediate", minutes:4,
    passage:"Learning takes effort, and the brain needs time to organize new information. A short break after focused work can help students return with fresh attention. Rest does not mean giving up; it is part of a balanced study routine. For example, a student might read for twenty minutes, stretch, and then explain the main idea in their own words. Sleep also supports learning. During sleep, the brain continues to process experiences and strengthen some memories. A regular bedtime, a quiet place to work, and a simple plan for study can make it easier to concentrate. Different students may find that different routines work best for them.",
    vocabulary:[{word:"routine",definition:"A usual order or way of doing things."},{word:"concentrate",definition:"To give your attention to one thing."}],
    questions:[
      {type:"multiple",prompt:"What may a short break help a student do?",options:["Return with fresh attention","Forget every lesson","Avoid sleep","Finish without reading"],answer:"Return with fresh attention",explanation:"A short break can help students return to their work with fresh attention."},
      {type:"truefalse",prompt:"The passage says every student should use exactly the same study routine.",options:["True","False"],answer:"False",explanation:"It says different students may find different routines work best."},
      {type:"blank",prompt:"During sleep, the brain can strengthen some ___. ",answer:"memories",explanation:"The passage says sleep supports learning and can strengthen some memories."},
      {type:"short",prompt:"Describe one study habit from the passage that could help a learner.",sampleAnswer:"A learner could study for a focused period, take a short stretch break, and explain the main idea afterward.",guidance:"Choose one practical routine mentioned in the passage and explain it briefly."},
    ],
  },
  {
    id:"message-riders", title:"Messages Before the Telegraph", category:"Educational Passages", subject:"History", level:"Advanced", minutes:5,
    passage:"Before electronic messages could travel quickly, people relied on couriers, ships, and organized postal routes. In some places, riders carried letters between towns, changing horses at stations so they could continue their journey. The system depended on roads, fresh animals, and workers who knew the route. A message might still take days or weeks to arrive. The electric telegraph changed communication by sending signals along wires much faster than a person could travel. Even so, the telegraph did not make printed letters disappear at once. New inventions often join older systems for a time, while people learn how the new tools fit into everyday life.",
    vocabulary:[{word:"courier",definition:"A person who carries messages or packages."},{word:"telegraph",definition:"A system that sends coded messages over a distance using electrical signals."}],
    questions:[
      {type:"multiple",prompt:"Why did riders change horses at stations?",options:["So they could keep traveling","To deliver food","To send telegraph signals","To avoid following a route"],answer:"So they could keep traveling",explanation:"Changing horses helped riders continue their journey."},
      {type:"truefalse",prompt:"The telegraph sent signals faster than a person could travel.",options:["True","False"],answer:"True",explanation:"The passage says the telegraph sent signals along wires much faster than a person could travel."},
      {type:"blank",prompt:"The telegraph sent signals along ___. ",answer:"wires",explanation:"The passage specifically says it sent signals along wires."},
      {type:"short",prompt:"What does the passage suggest can happen when a new invention appears?",sampleAnswer:"Older systems may continue to be used for a while as people learn to use the new invention.",guidance:"Use the final sentence to explain how old and new systems may exist together."},
    ],
  },
  {
    id:"blue-hour", title:"The Blue Hour by the Sea", category:"Descriptive Passages", subject:"A place at dusk", level:"Intermediate", minutes:3,
    passage:"At dusk, the beach became quiet. The last sunlight rested like a pale ribbon on the water, while the sky deepened from gold to blue. A row of small waves slipped over the sand and drew back, leaving shining lines behind. Near the rocks, a gull tucked its head beneath one wing. Leena sat on the cool wooden steps and listened to the steady hush of the sea. Far out, a fishing boat showed one bright lamp. The evening felt spacious and still, as if the whole shore had paused to watch the first stars appear.",
    vocabulary:[{word:"dusk",definition:"The time just before night when the sky is getting dark."},{word:"spacious",definition:"Having plenty of open space; not crowded."}],
    questions:[
      {type:"multiple",prompt:"What colors did the sky change from and to?",options:["Gold to blue","Green to red","White to gray","Purple to orange"],answer:"Gold to blue",explanation:"The passage describes the sky deepening from gold to blue."},
      {type:"truefalse",prompt:"A gull rested near the rocks.",options:["True","False"],answer:"True",explanation:"The gull tucked its head beneath one wing near the rocks."},
      {type:"blank",prompt:"A fishing boat showed one bright ___. ",answer:"lamp",explanation:"The boat showed one bright lamp far out on the water."},
      {type:"short",prompt:"Which detail helps create a calm mood?",sampleAnswer:"The quiet waves, the gull resting, or Leena listening to the steady hush of the sea all create a calm mood.",guidance:"Choose a detail about the sounds, movements, or stillness in the scene and explain its effect."},
    ],
  },
  {
    id:"community-library", title:"A Library That Travels", category:"Informative Articles", subject:"Community learning", level:"Advanced", minutes:5,
    passage:"In some regions, a library is not limited to one building. A mobile library may travel by bus, van, boat, or even bicycle to reach people who live far from a town center. The vehicle carries books and sometimes other learning materials. A librarian can help visitors choose a book, find information, or request a title for the next visit. These services are especially useful when distance or transportation makes a regular library difficult to reach. A mobile library also creates a familiar meeting place: neighbors may gather, share recommendations, and encourage children to read. The vehicle cannot carry every book, so staff often plan stops and collections with local communities.",
    vocabulary:[{word:"mobile",definition:"Able to move or be moved from place to place."},{word:"collection",definition:"A group of items gathered together, such as books."}],
    questions:[
      {type:"multiple",prompt:"Why are mobile libraries useful to some communities?",options:["They can reach people far from a town center","They replace every school","They carry every book ever written","They prevent people from meeting"],answer:"They can reach people far from a town center",explanation:"The passage explains that mobile libraries serve people who live far from a town center."},
      {type:"truefalse",prompt:"The passage says a mobile library can carry every book.",options:["True","False"],answer:"False",explanation:"The vehicle cannot carry every book, so staff plan its collection."},
      {type:"blank",prompt:"A librarian may help visitors choose a book or request a title for the next ___. ",answer:"visit",explanation:"Visitors can request a title for the next visit."},
      {type:"short",prompt:"How can a mobile library help build community as well as provide books?",sampleAnswer:"It can create a familiar meeting place where neighbors gather, share recommendations, and encourage children to read.",guidance:"Look at the sentence about neighbors gathering and sharing recommendations."},
    ],
  },
];

export function normalizeReadingAnswer(value) {
  return value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ");
}

export function evaluateReadingAnswer(submitted, expected, accepted = []) {
  if (!submitted.trim()) return {kind:"empty"};
  const answer = normalizeReadingAnswer(submitted);
  const valid = [expected,...accepted].map(normalizeReadingAnswer);
  return {kind:valid.includes(answer) ? "correct" : "incorrect"};
}
