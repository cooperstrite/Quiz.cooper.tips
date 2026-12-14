const multipleChoiceTemplates = [
  {
    id: 'mc-1',
    type: 'multiple',
    prompt: 'What does biodiversity describe?',
    choices: [
      'The total number of animals living in a habitat',
      'The variety of living things in an area',
      'How many habitats or biomes a region contains',
      'The amount of natural resources like water and soil nutrients',
    ],
    answer: 'The variety of living things in an area',
    explanation:
      'Biodiversity is the variety of life in the world or in a particular habitat or ecosystem, including the diversity of species, genes, and ecosystems.',
  },
  {
    id: 'mc-2',
    type: 'multiple',
    prompt: 'What defines a biodiversity hotspot?',
    choices: [
      'A relatively small area with many endemic species that faces serious threats',
      'A region with only one habitat type and a stable climate',
      'An ecosystem where food webs are simple and easy to study',
      'An area of farmland with high crop yields and few wild species',
    ],
    answer:
      'A relatively small area with many endemic species that faces serious threats',
    explanation:
      'To be labeled a biodiversity hotspot, a place must host exceptional numbers of unique species and be under significant pressure from habitat loss or other threats.',
  },
  {
    id: 'mc-3',
    type: 'multiple',
    prompt: 'Which human activity most often reduces biodiversity?',
    choices: [
      'Restoring wetlands that filter water and provide habitat',
      'Designing wildlife crossings that reconnect ecosystems',
      'Managing farms with crop rotation and cover crops',
      'Clearing forests for farms or cities',
    ],
    answer: 'Clearing forests for farms or cities',
    explanation:
      'Habitat loss from clearing forests removes the homes of countless organisms and is the leading driver of biodiversity decline.',
  },
  {
    id: 'mc-4',
    type: 'multiple',
    prompt: 'What is an endangered species?',
    choices: [
      'A species that can live in many different ecosystems around the world',
      'A species that scientists recently discovered in a rainforest',
      'A species that may soon disappear forever',
      'A species that migrates every season',
    ],
    answer: 'A species that may soon disappear forever',
    explanation:
      'Endangered species have very small populations and face a high risk of extinction without protection.',
  },
  {
    id: 'mc-5',
    type: 'multiple',
    prompt:
      'How do pollinators like bees and butterflies support biodiversity?',
    choices: [
      'They break down fallen leaves to recycle nutrients into soil',
      'They carry seeds inside their stomachs and drop them far away',
      'They move pollen so plants can make seeds and fruits',
      'They make soil tunnels that let plant roots breathe',
    ],
    answer: 'They move pollen so plants can make seeds and fruits',
    explanation:
      'Pollinators transfer pollen between flowers, which lets plants create seeds and the next generation of plants.',
  },
  {
    id: 'mc-6',
    type: 'multiple',
    prompt: 'If an invasive species moves into an ecosystem, what might happen?',
    choices: [
      'Biodiversity could drop because the invader pushes out native species',
      'Nutrient cycles usually speed up and support more native species',
      'Pollination rates often increase for native plants',
      'Only the largest predators notice the newcomer',
    ],
    answer:
      'Biodiversity could drop because the invader pushes out native species',
    explanation:
      'Invasive species compete for space, food, or light and can quickly crowd out native species.',
  },
  {
    id: 'mc-7',
    type: 'multiple',
    prompt: 'What do food webs show us?',
    choices: [
      'How energy moves between living things in an ecosystem',
      'How water cycles between the ocean and the atmosphere',
      'How soil nutrients are created by weathering rocks',
      'How climate patterns shift between different biomes',
    ],
    answer: 'How energy moves between living things in an ecosystem',
    explanation:
      'Food webs display the overlapping feeding relationships that pass energy among producers, consumers, and decomposers.',
  },
  {
    id: 'mc-8',
    type: 'multiple',
    prompt:
      'Which choice is a simple action you can take to support biodiversity?',
    choices: [
      'Select ornamental plants from other continents to add new colors',
      'Plant a mix of native flowers for pollinators',
      'Keep lawns short by mowing every few days to discourage weeds',
      'Spray broad-spectrum pesticides to make sure no insects remain',
    ],
    answer: 'Plant a mix of native flowers for pollinators',
    explanation:
      'Native flowers match the needs of local pollinators and other wildlife, providing the food and shelter they evolved with.',
  },
  {
    id: 'mc-9',
    type: 'multiple',
    prompt: 'Which statement best describes a keystone species?',
    choices: [
      'A species whose influence on ecosystem balance is far greater than its abundance suggests',
      'A species that lives in only one habitat and nowhere else on Earth',
      'A species that migrates long distances every season',
      'A species that can survive in nearly any ecosystem on the planet',
    ],
    answer:
      'A species whose influence on ecosystem balance is far greater than its abundance suggests',
    explanation:
      'Removing a keystone species can trigger cascading changes through food webs because so many other organisms depend on it.',
  },
  {
    id: 'mc-10',
    type: 'multiple',
    prompt: 'Why do scientists monitor biodiversity over time?',
    choices: [
      'To estimate how much timber can be harvested each season',
      'To track changes and keep ecosystems healthy',
      'To pick which species should be moved to zoos permanently',
      'To determine when ecosystems no longer need any conservation funding',
    ],
    answer: 'To track changes and keep ecosystems healthy',
    explanation:
      'Long-term monitoring reveals trends, helps spot problems early, and guides conservation decisions.',
  },
  {
    id: 'mc-11',
    type: 'multiple',
    prompt:
      'Which level of biodiversity focuses on differences within a single species?',
    choices: [
      'Community diversity',
      'Ecosystem diversity',
      'Genetic diversity',
      'Species diversity',
    ],
    answer: 'Genetic diversity',
    explanation:
      'Genetic diversity describes the variety of DNA within a species, which helps the species adapt to change.',
  },
  {
    id: 'mc-12',
    type: 'multiple',
    prompt: 'Which example shows an ecosystem service provided by wetlands?',
    choices: [
      'Providing shade for hikers on a trail',
      'Absorbing flood water and cleaning runoff',
      'Creating new minerals underground',
      'Making oxygen through photosynthesis at night',
    ],
    answer: 'Absorbing flood water and cleaning runoff',
    explanation:
      'Wetlands slow floods, filter water, and provide habitat—important ecosystem services for people and wildlife.',
  },
  {
    id: 'mc-13',
    type: 'multiple',
    prompt: 'Why are mangrove forests important for biodiversity?',
    choices: [
      'They form deserts where few species can live',
      'They protect coastlines and shelter young fish',
      'They grow only in freshwater lakes',
      'They release large amounts of air pollution',
    ],
    answer: 'They protect coastlines and shelter young fish',
    explanation:
      'Mangroves reduce storm damage, prevent erosion, and provide nursery habitat for fish, birds, and invertebrates.',
  },
  {
    id: 'mc-14',
    type: 'multiple',
    prompt: 'How does genetic diversity help a population survive?',
    choices: [
      'It keeps individuals from reproducing',
      'It helps populations adapt to changing conditions',
      'It makes food webs simpler',
      'It causes ecosystems to stay exactly the same',
    ],
    answer: 'It helps populations adapt to changing conditions',
    explanation:
      'When genes vary, some individuals can survive new diseases, climates, or predators and pass on their traits.',
  },
  {
    id: 'mc-15',
    type: 'multiple',
    prompt: 'Which choice best describes species richness?',
    choices: [
      'The total number of organisms in a population',
      'The number of different species in an area',
      'The average size of organisms in a habitat',
      'The mass of all organisms living in a biome',
    ],
    answer: 'The number of different species in an area',
    explanation:
      'Species richness refers to how many unique species are present. The more species, the richer the biodiversity.',
  },
  {
    id: 'mc-16',
    type: 'multiple',
    prompt: 'Which situation is an example of mutualism?',
    choices: [
      'A tick feeding on the blood of a deer',
      'Bees collecting nectar while pollinating flowers',
      'A lion hunting a herd of antelope',
      'Fungus growing on a fallen log',
    ],
    answer: 'Bees collecting nectar while pollinating flowers',
    explanation:
      'In mutualism, both partners benefit. Bees get food, and flowers receive help moving pollen.',
  },
  {
    id: 'mc-17',
    type: 'multiple',
    prompt:
      'What term describes a species that lives naturally in only one small location?',
    choices: [
      'Keystone species',
      'Endemic species',
      'Migratory species',
      'Introduced species',
    ],
    answer: 'Endemic species',
    explanation:
      'Endemic species occur naturally in just one geographic area, making them vulnerable if that habitat changes.',
  },
  {
    id: 'mc-18',
    type: 'multiple',
    prompt: 'Which practice supports sustainable fishing?',
    choices: [
      'Catching as many fish as possible before competitors arrive',
      'Setting catch limits based on population studies',
      'Targeting the youngest fish so older ones can grow bigger',
      'Moving coral reefs to new locations each season',
    ],
    answer: 'Setting catch limits based on population studies',
    explanation:
      'Science-based catch limits prevent overfishing so fish populations can renew themselves and remain diverse.',
  },
  {
    id: 'mc-19',
    type: 'multiple',
    prompt: 'How does climate change threaten biodiversity?',
    choices: [
      'It shifts temperature and precipitation patterns, stressing species and habitats',
      'It creates more permanent sea ice for polar species to thrive on',
      'It guarantees steady rainfall in every biome each year',
      'It only affects predators, leaving other organisms unchanged',
    ],
    answer:
      'It shifts temperature and precipitation patterns, stressing species and habitats',
    explanation:
      'Climate change alters growing seasons, storm intensity, and habitat conditions, making it harder for species to survive in their historic ranges.',
  },
  {
    id: 'mc-20',
    type: 'multiple',
    prompt: 'Why is Doug Tallamy a key voice in biodiversity conservation?',
    choices: [
      'He popularized planting native species to rebuild food webs in yards and communities',
      'He founded the first international seed bank for crop plants',
      'He discovered the greenhouse effect driving modern climate change',
      'He wrote the Endangered Species Act and all of its amendments',
    ],
    answer:
      'He popularized planting native species to rebuild food webs in yards and communities',
    explanation:
      "Doug Tallamy's research shows how native plants support insects and birds, inspiring people to turn their landscapes into habitat.",
  },
  {
    id: 'mc-21',
    type: 'multiple',
    prompt: 'What is E.O. Wilson best known for?',
    choices: [
      'Championing the study of biodiversity and proposing the Half-Earth conservation vision',
      'Inventing satellite technology that tracks migrating whales',
      'Developing the first synthetic pesticide to control crop pests',
      'Leading the mission that discovered hydrothermal vents',
    ],
    answer:
      'Championing the study of biodiversity and proposing the Half-Earth conservation vision',
    explanation:
      'Biologist E.O. Wilson helped establish the field of conservation biology and argued for protecting half the planet for nature.',
  },
  {
    id: 'mc-22',
    type: 'multiple',
    prompt: 'Which definition best describes extinction?',
    choices: [
      'The irreversible loss of an entire species from Earth',
      'The temporary migration of a species to a new region',
      'A short-term decline in a population that bounces back quickly',
      'The removal of individuals from a zoo for relocation',
    ],
    answer: 'The irreversible loss of an entire species from Earth',
    explanation:
      'Extinction means every individual of a species is gone, so the species no longer exists anywhere on our planet.',
  },
];

const fillWordChoices = [
  'biodiversity',
  'conservation',
  'ecosystem',
  'photosynthesis',
  'pollination',
  'habitat',
  'adaptation',
  'succession',
  'wetland',
  'native',
  'endemic',
  'keystone',
  'decomposer',
  'decomposition',
  'carbon',
  'canopy',
  'genetic',
  'diversity',
  'producer',
  'consumer',
  'migration',
  'mutualism',
  'symbiosis',
  'soil',
  'climate',
  'food chain',
  'food web',
  'population',
  'community',
  'ecological',
  'succulent',
  'watershed',
  'reforestation',
  'bloom',
  'predator',
  'herbivore',
  'omnivore',
  'fragmentation',
  'extirpation',
  'hotspot',
  'disturbance',
  'restoration',
];
const fillInTemplates = [
  {
    id: 'fill-1',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'The process of ______ returns nutrients to the soil by breaking down dead matter.',
    answer: 'decomposition',
    acceptableAnswers: ['decomposing', 'decay', 'decomposition'],
    explanation:
      'Decomposition recycles nutrients so new plants can grow and keeps ecosystems healthy.',
  },
  {
    id: 'fill-2',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'A species facing a very high risk of extinction in the near future is labeled ______.',
    answer: 'endangered',
    acceptableAnswers: ['endangered'],
    explanation:
      'Endangered species need rapid conservation action because their populations are dangerously low.',
  },
  {
    id: 'fill-3',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      '______ diversity describes differences in DNA within a species.',
    answer: 'genetic',
    acceptableAnswers: ['genetic'],
    explanation:
      'Genetic diversity gives populations the ability to adapt to disease, predators, and climate change.',
  },
  {
    id: 'fill-4',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Animals like bees and bats that move pollen are called ______.',
    answer: 'pollinators',
    acceptableAnswers: ['pollinator', 'pollinators'],
    explanation:
      'Pollinators carry pollen between flowers, enabling the reproduction of many plant species.',
  },
  {
    id: 'fill-5',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'A ______ species has a huge impact on its ecosystem relative to its numbers.',
    answer: 'keystone',
    acceptableAnswers: ['keystone'],
    explanation:
      'Keystone species maintain ecosystem balance; without them, many other species struggle.',
  },
  {
    id: 'fill-6',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Protecting habitats and natural resources is known as ______.',
    answer: 'conservation',
    acceptableAnswers: ['conservation'],
    explanation:
      'Conservation work keeps ecosystems functioning and preserves biodiversity.',
  },
  {
    id: 'fill-7',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement: 'Individual ______ chains link together to form food webs.',
    answer: 'food',
    acceptableAnswers: ['food'],
    explanation:
      'Food chains show one pathway of energy flow; many chains connect to form more complex food webs.',
  },
  {
    id: 'fill-8',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Invasive plants that crowd out natives are considered ______ species.',
    answer: 'invasive',
    acceptableAnswers: ['invasive'],
    explanation:
      'Invasive species can take over habitats, leaving little space or resources for native organisms.',
  },
  {
    id: 'fill-9',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'The variety of environments in a region reflects its ______ diversity.',
    answer: 'ecosystem',
    acceptableAnswers: ['ecosystem'],
    explanation:
      'Ecosystem diversity considers the different habitats, climates, and communities present in an area.',
  },
  {
    id: 'fill-10',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'The leafy ______ of a rainforest gets the most sunlight and supports many species.',
    answer: 'canopy',
    acceptableAnswers: ['canopy'],
    explanation:
      'The canopy is the upper layer of leaves and branches where many birds, insects, and plants thrive.',
  },
  {
    id: 'fill-11',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Planting ______ plants helps pollinators find the food they evolved with.',
    answer: 'native',
    acceptableAnswers: ['native'],
    explanation:
      'Native plants match local pollinators and wildlife, supporting biodiversity in your community.',
  },
  {
    id: 'fill-12',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'An ______ footprint measures how much land and water resources we use.',
    answer: 'ecological',
    acceptableAnswers: ['ecological'],
    explanation:
      "An ecological footprint shows how our resource use compares to Earth's ability to renew those resources.",
  },
  {
    id: 'fill-13',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Tiny living things that break down dead matter are called ______.',
    answer: 'decomposers',
    acceptableAnswers: ['decomposer', 'decomposers'],
    explanation:
      'Decomposers recycle nutrients, returning them to the soil for new plant growth.',
  },
  {
    id: 'fill-14',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'The exchange of carbon between plants, animals, and the air is part of the ______ cycle.',
    answer: 'carbon',
    acceptableAnswers: ['carbon'],
    explanation:
      'The carbon cycle moves carbon through the atmosphere, biosphere, hydrosphere, and geosphere.',
  },
  {
    id: 'fill-15',
    type: 'fill',
    prompt: 'Fill in the blank with the best science word.',
    statement:
      'Sudden ______ such as wildfires, invasive species, or pollution can disrupt ecosystems and food webs.',
    answer: 'disturbances',
    acceptableAnswers: ['disturbance', 'disturbances'],
    explanation:
      'Ecosystem disturbances can shift which species thrive, sometimes leading to long-term biodiversity loss.',
  },
];

const clozeTemplates = [
  {
    id: 'cloze-1',
    type: 'cloze',
    prompt: 'Use the word bank to name the three pillars of biodiversity.',
    statementParts: [
      'The three pillars of biodiversity are ',
      { blankId: 'pillar-genetic', placeholder: 'Pillar 1' },
      ', ',
      { blankId: 'pillar-species', placeholder: 'Pillar 2' },
      ', and ',
      { blankId: 'pillar-ecosystem', placeholder: 'Pillar 3' },
      '.',
    ],
    answers: [
      {
        id: 'pillar-genetic',
        answer: 'Genetic diversity',
        acceptable: ['genetic diversity'],
      },
      {
        id: 'pillar-species',
        answer: 'Species diversity',
        acceptable: ['species diversity'],
      },
      {
        id: 'pillar-ecosystem',
        answer: 'Ecosystem diversity',
        acceptable: ['ecosystem diversity'],
      },
    ],
    explanation:
      'Biodiversity is often described through genetic diversity, species diversity, and ecosystem diversity working together.',
  },
];

const dragAndDropTemplates = [
  {
    id: 'drag-1',
    type: 'drag',
    prompt: 'Drag each role to match the description.',
    targets: [
      {
        id: 'producer',
        label: 'Producer',
        answer: 'Makes its own food using sunlight',
      },
      {
        id: 'consumer',
        label: 'Consumer',
        answer: 'Gets energy by eating other organisms',
      },
      {
        id: 'decomposer',
        label: 'Decomposer',
        answer: 'Breaks down dead material into nutrients',
      },
    ],
    wordBank: [
      'Makes its own food using sunlight',
      'Gets energy by eating other organisms',
      'Breaks down dead material into nutrients',
    ],
    explanation:
      'Producers, consumers, and decomposers each play a role in moving energy through an ecosystem.',
  },
  {
    id: 'drag-2',
    type: 'drag',
    prompt: 'Match each conservation action with its benefit.',
    targets: [
      {
        id: 'native-plants',
        label: 'Planting native hedges',
        answer: 'Gives pollinators nectar and shelter',
      },
      {
        id: 'wildlife-corridor',
        label: 'Building wildlife corridors',
        answer: 'Lets animals move between habitats safely',
      },
      {
        id: 'cut-plastic',
        label: 'Cutting back plastic use',
        answer: 'Keeps rivers and oceans cleaner',
      },
    ],
    wordBank: [
      'Gives pollinators nectar and shelter',
      'Lets animals move between habitats safely',
      'Keeps rivers and oceans cleaner',
    ],
    explanation:
      'Simple actions—native plants, wildlife corridors, and reducing plastic—help biodiversity thrive.',
  },
  {
    id: 'drag-3',
    type: 'drag',
    prompt: 'Connect each Earth system to its description.',
    targets: [
      {
        id: 'biosphere',
        label: 'Biosphere',
        answer: 'All living organisms on Earth',
      },
      {
        id: 'hydrosphere',
        label: 'Hydrosphere',
        answer: 'All the water on Earth',
      },
      {
        id: 'atmosphere',
        label: 'Atmosphere',
        answer: 'The layers of gases surrounding Earth',
      },
    ],
    wordBank: [
      'All living organisms on Earth',
      'All the water on Earth',
      'The layers of gases surrounding Earth',
    ],
    explanation:
      'The biosphere, hydrosphere, and atmosphere interact to support life on our planet.',
  },
  {
    id: 'drag-4',
    type: 'drag',
    prompt: 'Match each threat to the impact it can cause.',
    targets: [
      {
        id: 'deforestation',
        label: 'Deforestation',
        answer: 'Removes habitat and increases erosion',
      },
      {
        id: 'pollution',
        label: 'Pollution',
        answer: 'Contaminates air, soil, or water',
      },
      {
        id: 'climate-change',
        label: 'Climate change',
        answer: 'Shifts temperature and rainfall patterns',
      },
    ],
    wordBank: [
      'Removes habitat and increases erosion',
      'Contaminates air, soil, or water',
      'Shifts temperature and rainfall patterns',
    ],
    explanation:
      'Major threats like deforestation, pollution, and climate change harm ecosystems in different ways.',
  },
  {
    id: 'drag-5',
    type: 'drag',
    prompt: 'Match each level of organization with the correct description.',
    targets: [
      {
        id: 'population',
        label: 'Population',
        answer: 'Members of the same species living in one area',
      },
      {
        id: 'community',
        label: 'Community',
        answer: 'Different species interacting in the same area',
      },
      {
        id: 'ecosystem',
        label: 'Ecosystem',
        answer: 'A community plus its physical environment',
      },
    ],
    wordBank: [
      'Members of the same species living in one area',
      'Different species interacting in the same area',
      'A community plus its physical environment',
    ],
    explanation:
      'Populations make up communities, and communities interact with their environment to form ecosystems.',
  },
  {
    id: 'drag-6',
    type: 'drag',
    prompt: 'Match each ecosystem service type to what it provides.',
    targets: [
      {
        id: 'provisioning',
        label: 'Provisioning services',
        answer: 'Provide materials like food or timber',
      },
      {
        id: 'regulating',
        label: 'Regulating services',
        answer: 'Control climate, floods, and disease',
      },
      {
        id: 'cultural',
        label: 'Cultural services',
        answer: 'Offer recreation, inspiration, or education',
      },
    ],
    wordBank: [
      'Provide materials like food or timber',
      'Control climate, floods, and disease',
      'Offer recreation, inspiration, or education',
    ],
    explanation:
      'Ecosystem services fall into provisioning, regulating, and cultural categories that all benefit people.',
  },
  {
    id: 'drag-7',
    type: 'drag',
    prompt: 'Match each term to the correct description of habitat change.',
    targets: [
      {
        id: 'habitat-loss',
        label: 'Habitat loss',
        answer: 'An entire habitat is converted to another use so native species are displaced',
      },
      {
        id: 'habitat-fragmentation',
        label: 'Habitat fragmentation',
        answer: 'A once-large habitat is split into isolated, smaller patches',
      },
      {
        id: 'habitat-destruction',
        label: 'Habitat destruction',
        answer: 'Habitat remains but is so damaged it no longer supports native species',
      },
    ],
    wordBank: [
      'An entire habitat is converted to another use so native species are displaced',
      'A once-large habitat is split into isolated, smaller patches',
      'Habitat remains but is so damaged it no longer supports native species',
    ],
    explanation:
      'Loss, fragmentation, and destruction each harm biodiversity in different ways, from removing habitat to breaking it into unusable pieces.',
  },
  {
    id: 'drag-8',
    type: 'drag',
    prompt: 'Match each scale of ecosystem diversity with its description.',
    targets: [
      {
        id: 'alpha-diversity',
        label: 'Local (alpha) diversity',
        answer: 'Variety of species within a single habitat or site',
      },
      {
        id: 'beta-diversity',
        label: 'Landscape (beta) diversity',
        answer: 'Differences in species between nearby habitats',
      },
      {
        id: 'gamma-diversity',
        label: 'Regional (gamma) diversity',
        answer: 'Total diversity across a broad region or biome',
      },
    ],
    wordBank: [
      'Variety of species within a single habitat or site',
      'Differences in species between nearby habitats',
      'Total diversity across a broad region or biome',
    ],
    explanation:
      'Ecosystem diversity can be considered at local, landscape, and regional scales to capture how life varies across space.',
  },
  {
    id: 'drag-9',
    type: 'drag',
    prompt: 'Match each endemic species to the place it naturally lives.',
    targets: [
      {
        id: 'honeycreeper',
        label: 'ʻIʻiwi honeycreeper',
        answer: 'Native only to the Hawaiian Islands',
      },
      {
        id: 'tortoise',
        label: 'Galápagos giant tortoise',
        answer: 'Found only in the Galápagos Islands',
      },
      {
        id: 'lemur',
        label: 'Ring-tailed lemur',
        answer: 'Lives naturally only on Madagascar',
      },
    ],
    wordBank: [
      'Native only to the Hawaiian Islands',
      'Found only in the Galápagos Islands',
      'Lives naturally only on Madagascar',
    ],
    explanation:
      'Endemic species have evolved in one location, so protecting their home habitats is essential for their survival.',
  },
  {
    id: 'drag-10',
    type: 'drag',
    prompt: 'Match each term to its definition.',
    targets: [
      {
        id: 'extirpation',
        label: 'Extirpation',
        answer: 'A species disappears from a local area but survives elsewhere',
      },
      {
        id: 'extinction-term',
        label: 'Extinction',
        answer: 'A species disappears from Earth entirely',
      },
      {
        id: 'recolonization',
        label: 'Recolonization',
        answer: 'A species returns to an area after being absent',
      },
    ],
    wordBank: [
      'A species disappears from a local area but survives elsewhere',
      'A species disappears from Earth entirely',
      'A species returns to an area after being absent',
    ],
    explanation:
      'Knowing the difference between extirpation, extinction, and recolonization helps scientists track conservation progress.',
  },
];

const questionTemplates = [
  ...multipleChoiceTemplates,
  ...fillInTemplates,
  ...clozeTemplates,
  ...dragAndDropTemplates,
];

const glossaryTerms = [
  {
    term: 'Adaptation',
    definition:
      'A heritable trait or behavior that helps a species survive in its environment.',
    examples: [
      'Thick polar bear fur is an adaptation to frigid Arctic winters.',
      'Cacti spines are adaptations that limit water loss and deter herbivores.',
    ],
  },
  {
    term: 'Atmosphere',
    definition: 'The blanket of gases that surrounds Earth and supports life.',
    examples: [
      "Earth's atmosphere supplies the oxygen we breathe.",
      "Greenhouse gases in the atmosphere trap heat and influence climate.",
    ],
  },
  {
    term: 'Biodiversity',
    definition:
      'The variety of life in the world or in a specific habitat, including genes, species, and ecosystems.',
    examples: [
      'Rainforests have high biodiversity because thousands of plant and animal species share one habitat.',
      'Coral reefs rely on biodiversity to stay resilient after storms or disease.',
    ],
  },
  {
    term: 'Biodiversity hotspot',
    definition:
      'A region with many unique species that is losing habitat or facing severe threats.',
    examples: [
      'Madagascar is a biodiversity hotspot because many of its species live nowhere else on Earth.',
      "California's Floristic Province is a hotspot pressured by drought and development.",
    ],
  },
  {
    term: 'Biosphere',
    definition: 'All living organisms on Earth and the places they inhabit.',
    examples: [
      'Humans, forests, oceans, and microbes are all part of the biosphere.',
      "Astronauts view Earth's biosphere as a thin, fragile layer on the planet.",
    ],
  },
  {
    term: 'Bloom',
    definition:
      'A rapid burst of flowering or algal growth triggered by favorable conditions.',
    examples: [
      'Desert wildflowers can bloom all at once after heavy rains.',
      'Excess fertilizer can cause algal blooms in lakes.',
    ],
  },
  {
    term: 'Building wildlife corridors',
    definition:
      'Creating safe passages that reconnect separated habitats so animals can move freely.',
    examples: [
      'Wildlife overpasses above highways act as corridors for deer and bears.',
      'Planting hedgerows between farms creates corridors for pollinators.',
    ],
  },
  {
    term: 'Canopy',
    definition:
      'The upper layer of leaves and branches that forms a roof over a forest.',
    examples: [
      'Monkeys travel through the rainforest canopy in search of fruit.',
      'Canopy cover keeps the forest floor cool and moist.',
    ],
  },
  {
    term: 'Carbon cycle',
    definition:
      'The movement of carbon through air, water, soil, and living things.',
    examples: [
      'Trees pull carbon dioxide from the air during photosynthesis.',
      'Burning fossil fuels releases stored carbon back into the atmosphere.',
    ],
  },
  {
    term: 'Climate',
    definition: "The long-term pattern of temperature, rainfall, and wind in an area.",
    examples: [
      'Tropical climates stay warm and humid year-round.',
      'Climate influences which crops farmers can grow.',
    ],
  },
  {
    term: 'Climate change',
    definition:
      "A long-term shift in Earth's climate, often driven by excess greenhouse gases.",
    examples: [
      'Glaciers are melting faster as climate change warms polar regions.',
      'Shifting climate patterns force species to find cooler habitats.',
    ],
  },
  {
    term: 'Community',
    definition:
      'All the populations of different species that live and interact in one area.',
    examples: [
      'A pond community includes fish, plants, insects, and microbes.',
      'Prairie communities rely on grasses, pollinators, and grazing animals.',
    ],
  },
  {
    term: 'Conservation',
    definition:
      'The careful protection and management of natural resources and biodiversity.',
    examples: [
      'Conservation programs guard sea turtle nesting beaches.',
      'Indigenous fire stewardship is a conservation strategy that protects forests.',
    ],
  },
  {
    term: 'Consumer',
    definition:
      'An organism that gets energy by eating plants, animals, or other organic matter.',
    examples: [
      'Rabbits are consumers because they eat plants.',
      'Hawks act as consumers when they hunt small mammals.',
    ],
  },
  {
    term: 'Cultural services',
    definition:
      "Ecosystem benefits that enrich people's lives through recreation, art, or inspiration.",
    examples: [
      'National parks provide cultural services by offering scenic places to explore.',
      'Traditional stories often honor animals that deliver cultural ecosystem services.',
    ],
  },
  {
    term: 'Cutting back plastic use',
    definition:
      'Reducing single-use plastics to keep rivers, soils, and oceans cleaner.',
    examples: [
      'Bringing a reusable bottle cuts plastic waste from drink containers.',
      'Communities that ban plastic bags see less trash in waterways.',
    ],
  },
  {
    term: 'Decomposer',
    definition:
      'An organism that breaks down dead plants and animals into nutrients.',
    examples: [
      'Fungi act as decomposers when they digest fallen logs.',
      'Earthworms are decomposers that recycle leaf litter into soil.',
    ],
  },
  {
    term: 'Decomposition',
    definition:
      'The process of breaking down dead material so nutrients return to the ecosystem.',
    examples: [
      'Compost piles speed up decomposition of food scraps.',
      'Decomposition frees nutrients that new plants need to grow.',
    ],
  },
  {
    term: 'Deforestation',
    definition: 'The clearing of forests for farms, roads, or other development.',
    examples: [
      'Tropical deforestation removes habitat for orangutans.',
      'Reducing deforestation keeps more carbon stored in trees.',
    ],
  },
  {
    term: 'Disturbance',
    definition:
      'A sudden event such as fire, flood, or invasive species that disrupts an ecosystem.',
    examples: [
      'Hurricanes can be natural disturbances that reshape coastlines.',
      'Pollution spills act as disturbances that stress river life.',
    ],
  },
  {
    term: 'Ecosystem',
    definition:
      'A community of living organisms interacting with each other and with their physical environment.',
    examples: [
      'Tide pools are tiny ecosystems filled with crabs, algae, and sunlight.',
      'A grassland ecosystem links soil microbes, bison, and prairie winds.',
    ],
  },
  {
    term: 'Ecological',
    definition:
      'Describes the relationships between living things and their surroundings.',
    examples: [
      'Planting native flowers is an ecological action that supports pollinators.',
      'Ecological research helps us understand how food webs respond to change.',
    ],
  },
  {
    term: 'Ecosystem diversity',
    definition:
      'The variety of habitats, communities, and ecological processes in a region.',
    examples: [
      'A national park with forests, wetlands, and deserts shows high ecosystem diversity.',
      'Protecting rivers and grasslands together preserves ecosystem diversity.',
    ],
  },
  {
    term: 'Ecosystem services',
    definition:
      'Benefits that people obtain from ecosystems, such as food, clean water, and recreation.',
    examples: [
      'Wetlands filter pollutants and provide clean drinking water.',
      'Urban trees deliver ecosystem services by cooling neighborhoods.',
    ],
  },
  {
    term: 'Endangered species',
    definition:
      'A species that faces a very high risk of extinction without protection.',
    examples: [
      'Red pandas are endangered because deforestation shrinks their habitat.',
      'Sea turtles remain endangered when nesting beaches are disturbed.',
    ],
  },
  {
    term: 'Endemic species',
    definition: 'A species that naturally occurs in only one geographic area.',
    examples: [
      'Lemurs are endemic to Madagascar.',
      'The ʻIʻiwi honeycreeper is endemic to the Hawaiian Islands.',
    ],
  },
  {
    term: 'Extinction',
    definition:
      'The permanent loss of every individual in a species from Earth.',
    examples: [
      'Passenger pigeons went extinct in the early 1900s.',
      'Scientists work to keep critically endangered frogs from extinction.',
    ],
  },
  {
    term: 'Extirpation',
    definition:
      'The disappearance of a species from a local area while it survives elsewhere.',
    examples: [
      'Wolves were extirpated from much of the lower 48 United States.',
      'Prairie chickens face local extirpation when grasslands are converted.',
    ],
  },
  {
    term: 'Food chain',
    definition:
      'A sequence that shows how energy moves from producers to consumers and predators.',
    examples: [
      'Grass → grasshopper → frog → heron is a simple food chain.',
      'Disrupting one link in a food chain affects everything above it.',
    ],
  },
  {
    term: 'Food web',
    definition:
      'A diagram of interconnected food chains that shows how energy flows through an ecosystem.',
    examples: [
      'In a pond food web, algae feed insects that are eaten by frogs and herons.',
      'Removing top predators can upset the balance of an entire food web.',
    ],
  },
  {
    term: 'Galápagos giant tortoise',
    definition:
      'A large tortoise found only on the Galápagos Islands and famous for its longevity.',
    examples: [
      'Galápagos giant tortoises disperse seeds as they roam the islands.',
      'Conservationists hatch Galápagos tortoise eggs to boost wild populations.',
    ],
  },
  {
    term: 'Genetic diversity',
    definition:
      'The variety of inherited traits within a species that helps populations adapt.',
    examples: [
      'Farmers plant several corn varieties to keep genetic diversity in their crops.',
      'Genetic diversity helps species survive disease outbreaks.',
    ],
  },
  {
    term: 'Habitat',
    definition:
      'The place where a species naturally lives and finds food, water, and shelter.',
    examples: [
      'Mangrove forests provide habitat for juvenile fish.',
      'Prairie dog burrows create habitat for snakes and owls.',
    ],
  },
  {
    term: 'Habitat destruction',
    definition:
      'Damage to a habitat so severe that it can no longer support the species that lived there.',
    examples: [
      'Oil spills can cause habitat destruction along coasts.',
      'Heavy mining equipment may leave soil too toxic for plants to regrow.',
    ],
  },
  {
    term: 'Habitat fragmentation',
    definition:
      'When a large habitat is split into smaller, isolated patches.',
    examples: [
      'Roads can fragment forests and limit animal movement.',
      'Fragmented wetlands make it harder for frogs to find mates.',
    ],
  },
  {
    term: 'Habitat loss',
    definition:
      'The conversion of natural areas to another use so native species are displaced.',
    examples: [
      'Clearing forests for cattle ranching causes habitat loss.',
      'Wetland draining leads to habitat loss for migratory birds.',
    ],
  },
  {
    term: 'Herbivore',
    definition: 'An animal that feeds primarily on plants.',
    examples: [
      'Manatees are herbivores that graze on seagrass.',
      'Caterpillars act as herbivores when they chew through leaves.',
    ],
  },
  {
    term: 'Hydrosphere',
    definition: 'All the water on Earth, including oceans, lakes, rivers, and ice.',
    examples: [
      'The hydrosphere supplies the freshwater people drink.',
      'Melting glaciers add water to the hydrosphere and raise sea levels.',
    ],
  },
  {
    term: 'ʻIʻiwi honeycreeper',
    definition:
      'A bright red Hawaiian bird with a curved bill specialized for sipping nectar.',
    examples: [
      'ʻIʻiwi honeycreepers pollinate native lobelia flowers.',
      'Disease-carrying mosquitoes threaten the ʻIʻiwi honeycreeper at lower elevations.',
    ],
  },
  {
    term: 'Invasive species',
    definition:
      'A non-native organism that spreads quickly and causes harm to ecosystems, economies, or health.',
    examples: [
      'Zebra mussels are invasive in the Great Lakes and clog water pipes.',
      'Kudzu vines crowd out native plants in the southeastern United States.',
    ],
  },
  {
    term: 'Keystone species',
    definition:
      'A species whose impact on ecosystem balance is much greater than its abundance.',
    examples: [
      'Sea otters control sea urchins and protect kelp forests as keystone species.',
      'Beavers are keystone species because their dams create wetlands.',
    ],
  },
  {
    term: 'Landscape (beta) diversity',
    definition:
      'Differences in species between nearby habitats within a region.',
    examples: [
      'One valley might host oak forests while the next supports prairies, boosting beta diversity.',
      'Conserving corridors between habitats maintains landscape diversity.',
    ],
  },
  {
    term: 'Local (alpha) diversity',
    definition: 'The variety of species within a single habitat or site.',
    examples: [
      'A coral reef with many fish species has high alpha diversity.',
      'Monitoring alpha diversity in school gardens tracks which insects visit.',
    ],
  },
  {
    term: 'Migration',
    definition: 'The seasonal movement of animals from one region to another.',
    examples: [
      'Monarch butterflies migrate between Canada and Mexico each year.',
      'Whales migrate to warm waters to give birth.',
    ],
  },
  {
    term: 'Mutualism',
    definition:
      'A type of symbiosis in which both species benefit from the interaction.',
    examples: [
      'Clownfish and anemones share a mutualistic partnership.',
      'Plants and pollinators engage in mutualism when both gain food and reproduction.',
    ],
  },
  {
    term: 'Native species',
    definition:
      'A species that occurs naturally in a region without human introduction.',
    examples: [
      'Saguaro cacti are native to the Sonoran Desert.',
      'Monarch caterpillars rely on native milkweed for food.',
    ],
  },
  {
    term: 'Omnivore',
    definition: 'An animal that eats both plants and other animals.',
    examples: [
      'Bears are omnivores that eat berries, insects, and fish.',
      'Many birds are omnivores that switch diets with the seasons.',
    ],
  },
  {
    term: 'Photosynthesis',
    definition:
      'The process by which plants use sunlight, water, and carbon dioxide to make food and oxygen.',
    examples: [
      'Leaves look green because chlorophyll absorbs light for photosynthesis.',
      'Seagrasses perform photosynthesis underwater to power coastal food webs.',
    ],
  },
  {
    term: 'Planting native hedges',
    definition:
      'Using local shrubs and trees to create living fences that shelter wildlife.',
    examples: [
      'Schools plant native hedges to offer berries and nesting sites for birds.',
      'Native hedges along farms give pollinators nectar all season.',
    ],
  },
  {
    term: 'Pollination',
    definition:
      'The transfer of pollen between flowers so plants can produce seeds and fruit.',
    examples: [
      'Wind pollination carries pine pollen between trees.',
      'Pollination by bees lets apple orchards produce fruit.',
    ],
  },
  {
    term: 'Pollinator',
    definition:
      'An animal that moves pollen between flowers, enabling plants to reproduce.',
    examples: [
      'Bees pollinate apple blossoms so orchards can produce fruit.',
      'Hummingbirds act as pollinators when they visit tubular flowers.',
    ],
  },
  {
    term: 'Pollution',
    definition:
      'Harmful substances that contaminate air, water, or soil and disrupt ecosystems.',
    examples: [
      'Plastic pollution entangles sea turtles and seabirds.',
      'Air pollution from factories can damage tree leaves.',
    ],
  },
  {
    term: 'Population',
    definition: 'All the individuals of one species living in the same place.',
    examples: [
      'A wolf population may cover several hundred square miles.',
      'Scientists track frog populations to spot declines.',
    ],
  },
  {
    term: 'Predator',
    definition: 'An animal that hunts and eats other animals.',
    examples: [
      'Owls are predators that swoop silently on rodents.',
      'Sharks act as predators that keep ocean food webs balanced.',
    ],
  },
  {
    term: 'Producer',
    definition:
      'An organism, such as a plant or algae, that makes its own food using sunlight.',
    examples: [
      'Phytoplankton are producers that support marine food webs.',
      'Prairie grasses are producers that capture solar energy.',
    ],
  },
  {
    term: 'Provisioning services',
    definition:
      'Ecosystem services that supply tangible products like food, water, or medicine.',
    examples: [
      'Fisheries provide provisioning services by offering protein for people.',
      'Forests deliver provisioning services such as timber and berries.',
    ],
  },
  {
    term: 'Recolonization',
    definition:
      'When a species returns to a place after being absent for a period of time.',
    examples: [
      'Wolves recolonized parts of the U.S. Rockies after protections were added.',
      'Beavers recolonize rivers when water quality improves.',
    ],
  },
  {
    term: 'Reforestation',
    definition: 'Planting trees to restore forests that were cut down or damaged.',
    examples: [
      'Community reforestation events plant native saplings each spring.',
      'Reforestation helps stabilize soils after wildfires.',
    ],
  },
  {
    term: 'Regional (gamma) diversity',
    definition: 'The total diversity of species across a broad region or biome.',
    examples: [
      'All the habitats within the Amazon contribute to its high gamma diversity.',
      'Comparing gamma diversity across continents shows global biodiversity patterns.',
    ],
  },
  {
    term: 'Regulating services',
    definition:
      'Ecosystem services that keep natural processes stable, such as climate regulation or flood control.',
    examples: [
      'Wetlands provide regulating services by absorbing flood waters.',
      'Trees offer regulating services by storing carbon and cooling cities.',
    ],
  },
  {
    term: 'Restoration',
    definition:
      'Actions that repair damaged ecosystems so native species can thrive again.',
    examples: [
      'Volunteers plant dune grasses as part of coastal restoration.',
      'Restoration crews remove invasive plants to let natives recover.',
    ],
  },
  {
    term: 'Ring-tailed lemur',
    definition:
      'A primate found only in Madagascar, recognized by its striped tail.',
    examples: [
      'Ring-tailed lemurs spend mornings sunbathing to warm up.',
      'Habitat protection in Madagascar safeguards ring-tailed lemur troops.',
    ],
  },
  {
    term: 'Soil',
    definition:
      'The mix of minerals, organic matter, air, and water that supports plant life.',
    examples: [
      'Healthy soil stores carbon and feeds crops.',
      'Soil organisms like fungi connect tree roots in forests.',
    ],
  },
  {
    term: 'Species diversity',
    definition:
      'The number and relative abundance of different species in an ecosystem.',
    examples: [
      'Coral reefs boast high species diversity with thousands of fish species.',
      'Increasing species diversity in farms boosts pollination and pest control.',
    ],
  },
  {
    term: 'Succession',
    definition:
      'The gradual process by which ecosystems change and rebuild after a disturbance.',
    examples: [
      'Wildflowers colonize burned ground during early succession.',
      'Over time, succession can turn an abandoned field back into a forest.',
    ],
  },
  {
    term: 'Succulent',
    definition:
      'A plant with thick, fleshy tissues adapted to store water in dry environments.',
    examples: [
      'Aloe plants are succulents that retain water in their leaves.',
      'Succulent gardens use little irrigation because the plants store water.',
    ],
  },
  {
    term: 'Symbiosis',
    definition:
      'A close and long-term biological interaction between two different species.',
    examples: [
      'Lichens are a symbiosis between fungi and algae.',
      'Cleaner fish and reef sharks maintain a symbiotic relationship.',
    ],
  },
  {
    term: 'Watershed',
    definition:
      'An area of land where all the water drains to the same river, lake, or ocean.',
    examples: [
      'Rain in the Mississippi River watershed eventually reaches the Gulf of Mexico.',
      'Protecting forests in a watershed keeps downstream drinking water clean.',
    ],
  },
  {
    term: 'Wetland',
    definition:
      'Land that is saturated with water for part of the year and supports water-loving plants.',
    examples: [
      'Marshes and swamps are wetlands that shelter migrating birds.',
      'Wetlands act like sponges, soaking up stormwater before it floods towns.',
    ],
  },
];

const tipJar = [
  'Create a balcony or backyard habitat with water and shelter for wildlife.',
  'Join a community clean-up to keep local waterways clear and healthy.',
  'Talk with your family about buying food that is grown in sustainable ways.',
  'Offer to help plant trees or native plants at a community garden or school.',
  'Share what you learn about biodiversity with a friend or classmate.',
  'Keep a nature journal and record the species you observe throughout the seasons.',
  'Write to a local representative about protecting nearby natural areas.',
];

export function shuffleArray(array) {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

export { multipleChoiceTemplates, questionTemplates, glossaryTerms, tipJar, fillWordChoices };
