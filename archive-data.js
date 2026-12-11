const archiveArtwork = {
  stegosaurus: 'assets/archive/whole.PNG',
  plates: 'assets/archive/back.PNG',
  courtship: 'assets/archive/mate.png',
  tail: 'assets/archive/tail.png',
  defense: 'assets/archive/defend.png',
  fern: 'assets/archive/fern.PNG',
  horsetail: 'assets/archive/horsetail.PNG',
  cycad: 'assets/archive/cycas.PNG'
};

const dinosaurArchives = {
  stegosaurus: {
    name: 'Stegosaurus',
    subtitle: 'The plated giant of the Late Jurassic',
    hero: archiveArtwork.stegosaurus,
    facts: [
      ['Period', 'Late Jurassic'], ['Time', 'Approximately 152–145 million years ago'],
      ['Diet', 'Herbivore'], ['Group', 'Stegosauria'], ['Habitat', 'Terrestrial environments'],
      ['Fossil locations', 'Western North America and Portugal']
    ],
    anatomy: [
      ['Dorsal plates', 63, 17, 'Two staggered rows of bony plates rose from the skin along the back.', -8, -13],
      ['Small head', 94, 51, 'A beak and small teeth helped this herbivore crop and process plants.', 0, -20],
      ['Short forelimbs', 67, 84, 'Short front legs contributed to its low front end.', 11, 8],
      ['Long hindlimbs', 49, 76, 'Longer hind legs raised the hips above the shoulders.', -11, 16],
      ['Tail spikes', 10, 48, 'Four spikes near the end of the tail could be swung at a threat.', -4, -23],
      ['Gular ossicles', 88, 62, 'Small pieces of bone lay within the skin beneath the throat.', 5, 23]
    ],
    sections: [
      { id: 'meet', nav: 'Overview', title: 'Meet Stegosaurus', paragraphs: [
        'The name Stegosaurus means “roof lizard”. It was an armored ornithischian dinosaur in the group Stegosauria. Its tall plates, low head and spiked tail give it a silhouette unlike almost any other dinosaur. The museum specimen nicknamed Sophie is an example of the species Stegosaurus stenops.',
        'An adult could reach roughly 9 metres in length. Size varied among individuals and species. The young Stegosaurus you met in the story is smaller than a full-grown adult.',
        'Age estimates vary by specimen. Apex from Colorado is about 150 million years old. Many fossils come from the Morrison Formation of western North America. Fossils assigned to the genus have also been reported from Portugal.'
      ], sources: [0, 1, 3, 6] },
      { id: 'anatomy', nav: 'Anatomy', title: 'Anatomy', kind: 'anatomy', sources: [0, 3] },
      { id: 'plates', layout: 'paired', title: 'The Mystery of the Plates', paragraphs: [
        'The plates were <mark>osteoderms</mark>, or bones that formed within the skin. Their shape changed along the back, and the fossil bones preserve channels that carried blood vessels. Some of these channels helped supply growing bone.',
        '<mark>Visual display and recognition</mark> are plausible functions. Courtship and a role in exchanging heat with the environment have also been proposed, but the exact functions remain debated. The tall, upright plates left gaps and did not form a continuous shield.'
      ], figures: [
        { src: archiveArtwork.plates, alt: 'Watercolor detail of the staggered back plates', caption: 'The shape and arrangement of the back plates' },
        { src: archiveArtwork.courtship, alt: 'Two Stegosaurus displaying their plates', caption: 'A possible courtship display, as imagined in the story' }
      ], sources: [3, 4] },
      { id: 'defense', layout: 'paired', nav: 'Defense', title: 'Defense and Survival', paragraphs: [
        'Stegosaurus carried <mark>four spikes</mark> on a movable tail. A swing could bring the tips within reach of a predator. An Allosaurus tail vertebra with a puncture consistent with a spike is one line of <mark>fossil evidence</mark> for this defensive use.',
        'Small <mark>gular ossicles</mark> embedded in the skin near the throat may have offered extra protection. The particular encounter with Allosaurus and the story of the young dinosaur’s mother are fictional.'
      ], figures: [
        { src: archiveArtwork.tail, alt: 'Watercolor study of the spiked tail', caption: 'The tail spikes up close' },
        { src: archiveArtwork.defense, alt: 'Stegosaurus raising its tail in front of an Allosaurus', caption: 'A possible defensive encounter with Allosaurus' }
      ], sources: [3, 5] },
      { id: 'diet', nav: 'Diet', title: 'Diet and Daily Life', paragraphs: [
        'A low head, small teeth and relatively short front legs put many low-growing plants within reach. With its head held low, Stegosaurus likely browsed close to the ground, using its beak to crop vegetation. The exact menu of an individual animal is difficult to reconstruct.'
      ], figures: [
        { src: archiveArtwork.fern, alt: 'Fern', label: 'Ferns', caption: 'Leafy plants that reproduce by spores.' },
        { src: archiveArtwork.horsetail, alt: 'Horsetail', label: 'Horsetails', caption: 'Jointed stems often associated with moist habitats.' },
        { src: archiveArtwork.cycad, alt: 'Cycad', label: 'Cycads', caption: 'Seed plants with crowns of stiff leaves.' }
      ], sources: [0, 3] },
      { id: 'myths', nav: 'Myths', title: 'Myths and Misconceptions', pairs: [
        ['Stegosaurus had two brains.', 'The enlarged neural canal near the hips is not evidence of a second brain.'],
        ['Its plates were definitely used as armor.', 'Their exact functions remain debated. Visual display and heat exchange are among the proposed roles.'],
        ['A small brain meant Stegosaurus could not survive effectively.', 'Brain size alone cannot tell us how well an animal was adapted to its environment.']
      ], sources: [2, 4] },
      { id: 'evidence', title: 'Evidence, Hypotheses and Storytelling', cards: [
        ['Fossil Evidence', 'Plates, tail spikes and the differences between the front and hind limbs can be studied directly in the bones.'],
        ['Scientific Hypotheses', 'Thermoregulation and courtship display are proposed functions of the plates. Fossils constrain what is plausible.'],
        ['Story Interpretation', 'A talking Stegosaurus, a day with humans and specific predator encounters are inventions for this story.']
      ] },
      { id: 'references', nav: 'References', title: 'References', kind: 'references' }
    ],
    references: [
      ['Natural History Museum, London · Stegosaurus', 'https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html'],
      ['American Museum of Natural History · Apex', 'https://www.amnh.org/exhibitions/apex-stegosaurus-fossil'],
      ['American Museum of Natural History · Stegosaurus fossil skeleton', 'https://www.amnh.org/exhibitions/permanent/ornithischian-dinosaurs/stegosaurus'],
      ['Maidment and colleagues · The skeleton of Sophie (2015)', 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0138352'],
      ['Main and colleagues · The function of stegosaur plates (2005)', 'https://www.cambridge.org/core/journals/paleobiology/article/abs/evolution-and-function-of-thyreophoran-dinosaur-scutes-implications-for-plate-function-in-stegosaurs/2B2E0F74242EE3A29E1FEB13AE34EE5F'],
      ['Natural History Museum of Utah · Dinosaur damage and defense', 'https://nhmu.utah.edu/articles/dinosaur-damage-and-defense-nhmus-collections'],
      ['Escaso and colleagues · Stegosaurus from Portugal (2007)', 'https://doi.org/10.1007/s00114-006-0209-8'],
      ['Natural History Museum, London · Diplodocus', 'https://www.nhm.ac.uk/discover/dino-directory/diplodocus.html']
    ]
  }
};

const dinosaurGuide = [
  {
    "id": "stegosaurus",
    "name": "Stegosaurus",
    "image": "assets/collection/Stegosaurus.png",
    "quote": "Remember me? We spent an entire day together!",
    "available": true,
    "detailPage": "stegosaurus"
  },
  {
    "id": "tyrannosaurus-rex",
    "name": "Tyrannosaurus rex",
    "image": "assets/collection/Tyrannosaurus rex.png",
    "quote": "Who said I had bad eyesight? I might spot you before you spot me!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "velociraptor",
    "name": "Velociraptor",
    "image": "assets/collection/Velociraptor.png",
    "quote": "I might be a little smaller than you imagined... and a lot fluffier!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "oviraptor",
    "name": "Oviraptor",
    "image": "assets/collection/Oviraptor.png",
    "quote": "Egg thief? Excuse me, those might have been my own eggs!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "diplodocus",
    "name": "Diplodocus",
    "image": "assets/collection/Diplodocus.png",
    "quote": "Need something from the top of that tree? Leave it to me!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "allosaurus",
    "name": "Allosaurus",
    "image": "assets/collection/Allosaurus.png",
    "quote": "Even a hunter like me knows when a meal isn't worth the trouble.",
    "available": false,
    "detailPage": null
  },
  {
    "id": "triceratops",
    "name": "Triceratops",
    "image": "assets/collection/Triceratops.png",
    "quote": "Three horns and a giant frill. Subtlety has never been my thing.",
    "available": false,
    "detailPage": null
  },
  {
    "id": "ankylosaurus",
    "name": "Ankylosaurus",
    "image": "assets/collection/Ankylosaurus.png",
    "quote": "Armor from head to tail, with a built-in hammer!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "spinosaurus",
    "name": "Spinosaurus",
    "image": "assets/collection/Spinosaurus.png",
    "quote": "While other predators hunt on land, I have a taste for fish.",
    "available": false,
    "detailPage": null
  },
  {
    "id": "brachiosaurus",
    "name": "Brachiosaurus",
    "image": "assets/collection/Brachiosaurus.png",
    "quote": "My front legs are longer than my back legs. How's the view down there?",
    "available": false,
    "detailPage": null
  },
  {
    "id": "carnotaurus",
    "name": "Carnotaurus",
    "image": "assets/collection/Carnotaurus.png",
    "quote": "You think T. rex has tiny arms? Have you seen mine?",
    "available": false,
    "detailPage": null
  },
  {
    "id": "dilophosaurus",
    "name": "Dilophosaurus",
    "image": "assets/collection/Dilophosaurus.png",
    "quote": "Two crests, yes. A venom-spitting frill? That's Hollywood.",
    "available": false,
    "detailPage": null
  },
  {
    "id": "iguanodon",
    "name": "Iguanodon",
    "image": "assets/collection/Iguanodon.png",
    "quote": "I'd give you a thumbs-up, but my thumbs are giant spikes!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "pachycephalosaurus",
    "name": "Pachycephalosaurus",
    "image": "assets/collection/Pachycephalosaurus.png",
    "quote": "Being thick-headed isn't always a bad thing.",
    "available": false,
    "detailPage": null
  },
  {
    "id": "parasaurolophus",
    "name": "Parasaurolophus",
    "image": "assets/collection/Parasaurolophus.png",
    "quote": "My head comes with its very own musical instrument. Well, possibly!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "stygimoloch",
    "name": "Stygimoloch",
    "image": "assets/collection/Stygimoloch.png",
    "quote": "Am I a dinosaur of my own, or just a young Pachycephalosaurus? Scientists are still debating!",
    "available": false,
    "detailPage": null
  },
  {
    "id": "therizinosaurus",
    "name": "Therizinosaurus",
    "image": "assets/collection/Therizinosaurus.png",
    "quote": "Don't let these enormous claws fool you. I probably preferred plants!",
    "available": false,
    "detailPage": null
  }
];
