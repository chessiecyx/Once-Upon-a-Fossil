// Dialogue rows can carry a scene cue that runs before the line appears.
const chapterTwoStory = [
  ['You', 'Wait, so... did we just travel through time?'],
  ['Colleague', 'It looks that way. Is that... a dinosaur?'],
  ['You', 'Yes, and it looks exactly like the one we just dug up.'],
  ['Colleague', 'Thank goodness it eats plants. I was worried it might eat us.'],
  ['Stegosaurus', "I don't eat meat.", 'greet'],
  ['You & Colleague', 'Aaaah! You can talk?'],
  ['Stegosaurus', "Sort of. But what kind of dinosaurs are you? I've never seen your kind before. Where are your plates?"],
  ['Colleague', "We aren't dinosaurs. We're humans. We don't have plates."],
  ['Stegosaurus', 'Humans? No plates? Then how do humans regulate their body temperature?'],
  ['You', "Regulate our temperature? Humans keep a steady body temperature without having to do anything special. Wait, are you saying you use your plates to regulate yours?"],
  ['Stegosaurus', 'Yep! Come take a closer look.', 'plates'],
  ['Colleague', "Wow, you're right. Look at all those blood vessels! I thought your plates were for defending yourself."],
  ['Stegosaurus', "They're actually thin and brittle, so they can't stop much of an attack. They can still make me look intimidating, though."],
  ['You', 'I see. So how do you use your plates to control your temperature?'],
  ['Stegosaurus', 'Follow me.', 'hidePlates', 'sunWalk'],
  ['Stegosaurus', 'I turn my plates toward the sun, and that warms up my blood.', 'warmPlates'],
  ['Colleague', "That's amazing."],
  ['Stegosaurus', 'We usually do this just after dawn. Our blood cools down overnight, and during the day we head into the shade.', null, 'shadeWalk'],
  ['You', 'What happens when your body temperature is low?'],
  ['Stegosaurus', 'It slows me down, of course!'],
  ['Colleague', "Wouldn't that make you an easy target for meat-eating dinosaurs?"],
  ['Stegosaurus', "Exactly. That's why we wait for the sun and then bask in it."]
];

const chapterTwoSceneTwo = {
  approach: [
    ['You', 'By the way, what were you eating when we first met you?'],
    ['Stegosaurus', "Ferns! They're one of the things I eat most often."]
  ],
  fern: [
    ['Colleague', 'Oh, ferns! We have those plants in our time, too.'],
    ['Stegosaurus', 'I also really like this kind of plant.']
  ],
  horsetail: [
    ['You', "I recognize this one. It's a horsetail."],
    ['Stegosaurus', 'There are some cycads up ahead, too, but their leaves are a little tougher.']
  ],
  cycads: [
    ['Colleague', 'Your mouth is so small. Can you really bite through plants like these?'],
    ['Stegosaurus', "Of course! My mouth may be small, but I'm really good at biting through plants."]
  ],
  mouth: [
    ['Colleague', 'I never imagined such a small mouth could handle plants that tough.'],
    ['You', 'But with a body that big, you must need to eat quite a lot every day, right?'],
    ['Stegosaurus', "Yep! That's why I spend most of my day either looking for food or eating it."]
  ]
};

const chapterTwoSceneThree = {
  warning: [
    ['Stegosaurus', 'Wait!'],
    ['You', "What's wrong?"],
    ['Stegosaurus', "There's an Allosaurus up ahead! You two, hide!"],
    ['You', 'What about you?'],
    ['Stegosaurus', "Don't worry about me. Get behind those plants!"]
  ],
  thinking: [
    ['Allosaurus (Thinking)', 'Hmm? A Stegosaurus?'],
    ['Allosaurus (Thinking)', 'Look at those huge spikes on its tail and all those bony plates on its back...'],
    ['Allosaurus (Thinking)', "It doesn't look like there's much meat on it, and it's not exactly easy to attack. Getting injured wouldn't be worth the risk."],
    ['Allosaurus (Thinking)', "Forget it. I'll find something else to eat."]
  ],
  safe: [['Stegosaurus', 'Alright! You two can come out now!']],
  ending: [
    ['You', 'Oh my gosh, I really thought you two were going to fight.'],
    ['Stegosaurus', "Haha! It doesn't usually come to that."]
  ]
};

const chapterTwoSceneFour = [
  ['You', 'So, is that how you usually scare predators away?'],
  ['Stegosaurus', 'Yep! Once they see the four big spikes on my tail and all those bony plates on my back, they usually lose interest.'],
  ['Colleague', 'So your tail spikes are mainly used to scare predators away?'],
  ['Stegosaurus', 'Scaring them away is the best outcome, of course. Nobody really wants to get into a fight.'],
  ['You', 'Then what do Allosaurus usually prefer to eat?'],
  ['Stegosaurus', 'Sometimes they go after young Diplodocus. A fully grown Diplodocus is much bigger than me, but if they find a smaller one without all these spikes, it might be a better meal.'],
  ['Stegosaurus', "I'm not particularly big, and I'm pretty difficult to attack. So they often don't bother with me."],
  ['Colleague', 'So, how long has your family been around?'],
  ['Stegosaurus', 'Well, according to my elders, our ancestors first appeared during the Middle Jurassic. That was more than ten million years ago!'],
  ['You', "More than ten million years? That's a really long time!"],
  ['Colleague', "So perhaps the secret to your family's survival isn't being the strongest fighter, but making yourselves not worth the risk of attacking."],
  ['Stegosaurus', "Hehe! As long as we stay alive, that's what matters, right?"]
];

const chapterTwoSceneFive = {
  question: [
    ['You', 'But what if that Allosaurus had actually attacked you? Could your tail spikes really hurt it?'],
    ['Stegosaurus', "Of course! They're not just for decoration!"]
  ],
  tail: [
    ['Stegosaurus', "My tail is really flexible. If I swing it hard enough, these spikes can pierce a predator's body and even damage its bones."],
    ['Colleague', "No wonder they don't want to take that risk."]
  ],
  memory: [
    ['Stegosaurus', "But... it doesn't always work."],
    ['You', 'What do you mean?'],
    ['Stegosaurus', 'My mom once ran into a particularly fierce meat-eating dinosaur.'],
    ['Stegosaurus', 'She fought back as hard as she could with her tail. She managed to injure it, but she was badly hurt herself.'],
    ['Stegosaurus', "In the end... she didn't survive."],
    ['You', "I'm sorry..."],
    ['Stegosaurus', "It's okay. That's why I don't like fighting. If I can scare them away, that's good enough for me."]
  ],
  ending: [
    ['Stegosaurus', "Alright, let's keep going! There should be plenty of tasty plants up ahead!"]
  ]
};

const chapterTwoSceneSix = {
  leaves: [['Stegosaurus', 'Wow! Those leaves look delicious!']],
  reach: [
    ['You', 'Looks like those leaves are a little out of your reach.'],
    ['Stegosaurus', "Yeah! I'm trying my best, but I still can't reach them."]
  ],
  ahead: [['Stegosaurus', 'Unlike that guy up ahead. He makes it look so easy.']],
  compare: [
    ['Diplodocus', "Having a long neck is pretty great, isn't it?"],
    ['Stegosaurus', "Yeah, yeah. We get it. You've got a long neck."],
    ['Colleague', 'It looks like your different body structures determine what kinds of food you can reach.'],
    ['Stegosaurus', "Well, what can I do? I've only got this short little neck."]
  ],
  fern: [['Stegosaurus', 'These are much more my thing.']]
};

const chapterTwoSceneSeven = {
  discovery: [
    ['You', 'Wait, look at those two Stegosaurus up ahead.'],
    ['Colleague', 'What are they doing? Are they about to fight?'],
    ['Stegosaurus', "Of course not! They're courting!"],
    ['You', 'Courting?'],
    ['Stegosaurus', 'Yep! Showing off our plates is one way we attract a mate.']
  ],
  plates: [
    ['Colleague', "So your plates aren't just for regulating body temperature. They can also help attract a mate."],
    ['Stegosaurus', "Of course! Don't you think those big, beautiful plates are attractive?"]
  ],
  departure: [
    ['You', "Then why don't you go find a mate?"],
    ['Stegosaurus', "Hey! I'm not old enough yet! I'm still a young Stegosaurus!"],
    ['You', 'Haha, alright.'],
    ['Stegosaurus', 'Just wait until I grow up. My plates will be even more beautiful than theirs!']
  ]
};

const chapterTwoSceneEight = {
  opening: [
    ['Colleague', "You know, I've been meaning to say this... Your head is really small."],
    ['Stegosaurus', "...Don't you think that's a little rude?"],
    ['Colleague', 'Oh, sorry! I just find it amazing that you have such a big body and such a tiny head.'],
    ['You', 'Speaking of which, we used to think Stegosaurus had two brains.'],
    ['Stegosaurus', "Two brains? Where's the other one?"],
    ['Colleague', 'Somewhere near your butt.'],
    ['Stegosaurus', 'WHAT?!']
  ],
  anatomy: [
    ['Colleague', "There's an unusually large space in the neural canal near your hips. Some people once thought it might contain a second brain."],
    ['You', "But we later found out that it wasn't actually a second brain."],
    ['Stegosaurus', 'Why would I need another brain in my butt?!']
  ],
  ending: [
    ['Stegosaurus', 'I have food to eat every day. I know where danger is, and I know how to protect myself.'],
    ['Stegosaurus', "Besides, not many predators want to mess with me. What would I need such a big brain for?"],
    ['You', "Sounds like you're pretty happy with your life."],
    ['Stegosaurus', 'Of course!']
  ]
};

const chapterTwoSceneNine = {
  noticing: [['You', 'Wait, what are those little bumps under your neck?']],
  reply: [['Stegosaurus', 'Oh, you mean these?']],
  surface: [
    ['Stegosaurus', "These are bones too, but they're hidden inside my skin."],
    ['Colleague', 'Bones inside your skin?']
  ],
  anatomy: [
    ['Stegosaurus', "Yep! They're like little pebbles. They help protect my throat."],
    ['You', "So the armor that actually protects your body isn't those huge plates on your back?"],
    ['Stegosaurus', "My plates are so thin. How could they stop a predator's teeth?"],
    ['Stegosaurus', "But these little bones give my throat some extra protection. It's a pretty vulnerable spot."],
    ['Colleague', "That's really interesting. We've been paying so much attention to those huge plates on your back that we completely overlooked these tiny bones."]
  ],
  ending: [['Stegosaurus', 'Haha! Not everything important has to stand out!']]
};

const chapterTwoSceneTen = {
  opening: [
    ['You', 'But your body temperature should be back to normal by now, right?'],
    ['Stegosaurus', 'Yep! Why do you ask?'],
    ['You', 'Then why are you still walking so slowly?'],
    ['Stegosaurus', "Are you saying I'm too slow...?"],
    ['Colleague', 'Wait, I think I know why. Your front legs are much shorter than your hind legs.']
  ],
  legs: [
    ['Stegosaurus', "Yeah! My hind legs are longer, and my front legs are shorter. I'm not very good at running fast."]
  ],
  ending: [
    ['You', "So running away probably isn't your best option when you're in danger."],
    ['Stegosaurus', "That's why I've got those spikes on my tail!"],
    ['Stegosaurus', "If I can't outrun them, I'll just give them a reason not to chase me!"]
  ]
};

const chapterTwoSceneEleven = {
  visitors: [
    ['Stegosaurus', "By the way, I've told you so much about myself, but I still don't know where you two came from."],
    ['Stegosaurus', "I've never seen creatures like you before."],
    ['You', "Well... we're actually from the future."],
    ['Stegosaurus', 'The future?'],
    ['Colleague', "That's right. A very, very distant future. About 150 million years from now."],
    ['Stegosaurus', '150 million years?! Are there still Stegosaurus around then?'],
    ['You', 'No... By then, dinosaurs like you no longer exist.'],
    ['Stegosaurus', 'Oh... I see.'],
    ['Stegosaurus', 'Then how do you know what we looked like?'],
    ['Colleague', 'Because some of your bones were preserved over time and became fossils.'],
    ['You', "We're paleontologists. Finding and studying those fossils is what we do."],
    ['Stegosaurus', 'So you came here to study me?'],
    ['You', 'Actually, we ended up here by accident.']
  ],
  device: [
    ['You', 'We found this strange object while digging up a dinosaur fossil.'],
    ['Colleague', 'As soon as we touched it, we were transported here.'],
    ['Stegosaurus', 'What kind of dinosaur were you digging up?'],
    ['You', 'A Stegosaurus. A dinosaur just like you.'],
    ['Stegosaurus', 'Really?!']
  ],
  ending: [
    ['You', 'Yep! We were trying to figure out what the plates on your back and the spikes on your tail were used for.'],
    ['Stegosaurus', 'And now you know?'],
    ['You', "We've learned a lot. Much more than we could have learned just by looking at those bones."],
    ['Stegosaurus', 'Hehe! Looks like I was a big help today!']
  ]
};

const chapterTwoFarewell = {
  opening: [
    ['Colleague', 'We should probably figure out how to get back.'],
    ['Stegosaurus', 'Are you leaving?'],
    ['You', 'Yeah. We still have a lot of research to finish.'],
    ['Stegosaurus', 'Do you know how to get back?'],
    ['Colleague', "Maybe if we touch that thing again, it'll take us back to where we came from."],
    ['Stegosaurus', 'Oh, I see.'],
    ['Stegosaurus', 'Maybe you came here so you could see for yourselves how we really live.'],
    ['Stegosaurus', "After all, there are some things you just can't learn from bones alone."]
  ],
  goodbye: [
    ['You', 'Thank you for teaching us so much today.'],
    ['Stegosaurus', "You're welcome! If you ever dig up another Stegosaurus fossil, don't forget about me!"],
    ['You', "We won't forget you."],
    ['Stegosaurus', 'Well then, goodbye, humans from the future!']
  ],
  returnHome: [
    ['Colleague', 'Ready?'],
    ['You', "Yeah. Let's go home."]
  ]
};
