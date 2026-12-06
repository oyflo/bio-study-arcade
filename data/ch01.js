// Chapter 1 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 1,
  "title": "Themes in the Study of Life",
  "source": "Answers from the Chapter 1 lecture transcripts, with the slides filling gaps.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What features are common to both eukaryotes and prokaryotes?",
      "a": "Both are cells with DNA as their genetic material and a membrane around the cell.",
      "word": "DNA",
      "clue": "All cells use ___ as their genetic material",
      "keywords": [
        "dna|genetic",
        "membrane"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "What features are unique to eukaryotes?",
      "a": "Membrane-enclosed organelles (internal compartments), like the nucleus. They are also much larger.",
      "word": "ORGANELLES",
      "clue": "Only eukaryotes have membrane-enclosed ___",
      "keywords": [
        "organelle|compartment|nucleus"
      ]
    },
    {
      "id": 3,
      "video": 1,
      "q": "What are the unifying features of living organisms?",
      "a": "Order, evolutionary adaptation, response to the environment, reproduction, growth and development, energy processing, and regulation.",
      "word": "ENERGY",
      "clue": "Living things process ___ (take in fuel and use it)",
      "keywords": [
        "reproduc|grow|develop",
        "energy|order|evol|respon|regulat"
      ],
      "notWith": [
        1
      ]
    },
    {
      "id": 4,
      "video": 2,
      "q": "What are the three domains of life?",
      "a": "Bacteria, Archaea, and Eukarya.",
      "word": "ARCHAEA",
      "clue": "Bacteria, Eukarya, and ___",
      "keywords": [
        "bacteria",
        "archaea",
        "eukary"
      ],
      "also": [
        "EUKARYA"
      ],
      "notWith": [
        5
      ]
    },
    {
      "id": 5,
      "video": 2,
      "q": "Which domains contain single-celled organisms?",
      "a": "All three: Bacteria and Archaea are all single-celled, and Eukarya also has single-celled ones like yeast and protists.",
      "word": "ALL",
      "clue": "How many of the three domains have single-celled organisms? ___ of them",
      "keywords": [
        "bacteria|all three|all 3|all of them|all domains|all the domains|every",
        "archaea|all three|all 3|all of them|all domains|all the domains|every",
        "eukary|all three|all 3|all of them|all domains|all the domains|every"
      ],
      "reject": "\\b(only|just)\\s+(the\\s+)?(bacteria|archaea|prokaryot)|\\bnot\\s+(in\\s+)?(the\\s+)?eukary",
      "notWith": [
        4
      ]
    },
    {
      "id": 6,
      "video": 2,
      "q": "Which domains contain multicellular organisms?",
      "a": "Only Eukarya (plants, fungi, animals). Prokaryotes can't form truly multicellular organisms.",
      "word": "EUKARYA",
      "clue": "___ is the only domain with multicellular organisms",
      "keywords": [
        "eukary"
      ],
      "reject": "^(?!.*\\b(not|no|only|never|cannot|single|unicellular|(can|don|doesn|aren|isn)'? ?t)\\b).*\\b(bacteria|archaea|prokaryot)"
    },
    {
      "id": 7,
      "video": 3,
      "q": "True or false? Explain: \"Individual organisms evolve to fit their environment during their lifetime.\"",
      "a": "False. Individuals don't evolve; populations evolve over generations as the environment selects traits they already had.",
      "word": "FALSE",
      "clue": "\"Individuals evolve during their lifetime\" is ___",
      "keywords": [
        "false|incorrect|wrong|not|don't|do not|can't|cannot"
      ],
      "reject": "^(?!.*\\b(false|incorrect|wrong|not|no|never|cannot|(can|don|doesn)'? ?t)\\b).*\\b(true|correct)\\b",
      "notWith": [
        8,
        9
      ]
    },
    {
      "id": 8,
      "video": 3,
      "q": "True or false? Explain: \"Populations of organisms evolve over generations to have more individuals with favorable traits.\"",
      "a": "True. Individuals with helpful heritable traits survive and reproduce more, so over generations more of the population has them.",
      "word": "TRUE",
      "clue": "\"Populations evolve over generations\" is ___",
      "keywords": [
        "true|correct"
      ],
      "reject": "\\b(false|incorrect|wrong|untrue)\\b|\\b(not|isn'? ?t|never)\\s+(true|correct)\\b",
      "notWith": [
        7,
        9,
        10
      ]
    },
    {
      "id": 9,
      "video": 3,
      "q": "True or false? Explain: \"Diversity is required for natural selection to take effect.\"",
      "a": "True. You need a heritable trait, diversity in that trait, and something in the environment that makes some individuals more likely to reproduce.",
      "word": "TRUE",
      "clue": "\"Diversity is required for natural selection\" is ___",
      "keywords": [
        "true|correct"
      ],
      "reject": "\\b(false|incorrect|wrong|untrue)\\b|\\b(not|isn'? ?t|never)\\s+(true|correct)\\b",
      "notWith": [
        7,
        8
      ]
    },
    {
      "id": 10,
      "video": 3,
      "q": "How can natural selection result in the formation of new species?",
      "a": "A population spreads to separate places with different environments, so different traits get selected in each. After long enough apart they can no longer mate, forming new species.",
      "word": "SPECIATION",
      "clue": "Separated populations becoming new species is called ___",
      "keywords": [
        "environment|pressure|separat|island|region",
        "mate|reproduce|species|speciat"
      ],
      "notWith": [
        8
      ]
    },
    {
      "id": 11,
      "video": 4,
      "q": "What steps are involved in the scientific method?",
      "a": "Make an observation, ask a question, form a testable hypothesis, then test it with experiments or observations.",
      "word": "HYPOTHESIS",
      "clue": "Observe, ask a question, form a testable ___, test it",
      "keywords": [
        "observ",
        "hypothes",
        "test|experiment"
      ]
    },
    {
      "id": 12,
      "video": 4,
      "q": "What types of questions can the scientific method be applied to?",
      "a": "Any topic, but the question must be specific enough to lead to an experiment.",
      "word": "SPECIFIC",
      "clue": "Any topic works, but the question should be ___",
      "keywords": [
        "any|anything|specific"
      ],
      "reject": "\\bonly\\s+(for\\s+)?(biolog|scien)"
    },
    {
      "id": 13,
      "video": 4,
      "q": "What is a testable hypothesis?",
      "a": "A tentative answer (reasonable guess) to a well-framed question that can be tested by experiments or observation.",
      "word": "GUESS",
      "clue": "A hypothesis is a reasonable ___ that can be tested",
      "keywords": [
        "answer|guess|explanation",
        "test|experiment"
      ]
    },
    {
      "id": 14,
      "video": 4,
      "q": "Why might a scientist change his/her approach to answering a particular question?",
      "a": "Results may falsify the hypothesis or point to an alternate one, other scientists give feedback or new techniques, and funding follows social needs.",
      "word": "FEEDBACK",
      "clue": "Other scientists give ___ that can change your approach",
      "keywords": [
        "feedback|alternat|falsif|disprov|technique|technolog|fund|money|grant|social need|results|new info|new data|other scientists"
      ]
    },
    {
      "id": 15,
      "video": 4,
      "q": "What is an independent variable?",
      "a": "The thing you change in the experiment (only one at a time).",
      "word": "CHANGE",
      "clue": "Independent variable = the thing you ___",
      "keywords": [
        "chang"
      ],
      "reject": "^(?!.*\\b(not|(don|doesn)'? ?t)\\b).*\\bmeasur"
    },
    {
      "id": 16,
      "video": 4,
      "q": "What is a dependent variable?",
      "a": "The thing you measure, like the light output of the flashlight.",
      "word": "MEASURE",
      "clue": "Dependent variable = the thing you ___",
      "keywords": [
        "measur|observ"
      ],
      "reject": "^(?!.*\\b(not|(don|doesn)'? ?t)\\b).*\\b(you|we|i|scientists?|experimenters?)\\s+(change|changes|changed|manipulate)\\b"
    }
  ],
  "facts": [
    "A living thing can be missing one or two of the seven traits and still be alive (a mule can't reproduce).",
    "Emergent properties come from how parts are arranged and interact in a system.",
    "Taxonomy goes domain, kingdom, phylum, class, order, family, genus, species.",
    "About 1.8 million species have been named; 10 to over 100 million may exist.",
    "Archaea are extremophiles living in very hot, salty, or acidic places.",
    "Natural selection within one population usually reduces its diversity.",
    "Constants are things you could change but keep the same so there is only one independent variable.",
    "To trust a result: repeat it, have other groups reproduce it, and try other approaches to falsify it."
  ]
});
