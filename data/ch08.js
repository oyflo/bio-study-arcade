// Chapter 8 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 8,
  "title": "An Introduction to Metabolism",
  "source": "Answers from the Chapter 8 lecture transcripts (Parts 1-5), with the slides filling small gaps.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is metabolism?",
      "a": "All of the chemical reactions in a cell or organism, both breaking molecules apart and building them.",
      "word": "REACTIONS",
      "clue": "Metabolism = all of an organism's chemical ___",
      "keywords": [
        "reaction"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "What is a metabolic pathway?",
      "a": "A series of small steps that break down or build a molecule, with a different enzyme for each step.",
      "word": "STEPS",
      "clue": "A metabolic pathway is a series of ___, each with its own enzyme",
      "keywords": [
        "step|series"
      ],
      "also": [
        "REACTIONS"
      ]
    },
    {
      "id": 3,
      "video": 1,
      "q": "What is energy?",
      "a": "The ability to promote change or do work.",
      "word": "WORK",
      "clue": "Energy is the ability to promote change or do ___",
      "keywords": [
        "work|change"
      ]
    },
    {
      "id": 4,
      "video": 1,
      "q": "What is kinetic energy (vs. potential energy)?",
      "a": "The energy of motion (movement).",
      "word": "MOTION",
      "clue": "Kinetic energy is the energy of ___",
      "keywords": [
        "motion|movement|moving"
      ]
    },
    {
      "id": 5,
      "video": 1,
      "q": "What is potential energy (vs. kinetic energy)?",
      "a": "Stored energy that can be used later, due to structure or location.",
      "word": "STORED",
      "clue": "Potential energy is ___ energy (from structure or location)",
      "keywords": [
        "store|structure|location"
      ]
    },
    {
      "id": 6,
      "video": 1,
      "q": "What is the first law of thermodynamics?",
      "a": "Energy cannot be created or destroyed, only transferred or transformed.",
      "word": "DESTROYED",
      "clue": "First law: energy cannot be created or ___",
      "keywords": [
        "created|destroyed|conserv"
      ],
      "reject": "\\b(can|could) be (created|destroyed)\\b"
    },
    {
      "id": 7,
      "video": 1,
      "q": "What type of energy cannot be used to do work?",
      "a": "Entropy (S), the energy of disorder, often released as heat.",
      "word": "ENTROPY",
      "clue": "The energy of disorder that can't do work is ___ (S)",
      "keywords": [
        "entropy|disorder|heat"
      ]
    },
    {
      "id": 8,
      "video": 1,
      "q": "What type of energy can be used to do work?",
      "a": "Gibbs free energy (G).",
      "word": "GIBBS",
      "clue": "___ free energy (G) is the energy usable for work",
      "keywords": [
        "free|gibbs"
      ]
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is the difference between catabolic pathways and anabolic pathways?",
      "a": "Catabolic pathways break complex molecules down (releasing energy); anabolic pathways build complex molecules from simpler parts (using energy).",
      "word": "BREAK",
      "clue": "Catabolic pathways ___ molecules down; anabolic ones build them up",
      "keywords": [
        "break|broken|down",
        "build|built|make|making"
      ],
      "notWith": [
        12
      ],
      "reject": "\\bcatabolic (pathways? |reactions? )?(is |are )?(builds?|building|makes?|making)\\b|\\banabolic (pathways? |reactions? )?(is |are )?(breaks?|breaking)\\b"
    },
    {
      "id": 10,
      "video": 2,
      "q": "Give a specific example of a catabolic pathway.",
      "a": "Breaking down glucose into 6 carbon dioxide (or breaking proteins into amino acids).",
      "word": "GLUCOSE",
      "clue": "Breaking ___ down into 6 CO₂ is catabolic",
      "keywords": [
        "break|broken|down|digest"
      ]
    },
    {
      "id": 11,
      "video": 2,
      "q": "Give a specific example of an anabolic pathway.",
      "a": "Using amino acids to build new proteins (or storing glucose as glycogen).",
      "word": "PROTEINS",
      "clue": "Building new ___ from amino acids is anabolic",
      "keywords": [
        "build|built|make|making|store|storing|join"
      ],
      "reject": "\\b(make|makes|making|get|getting|release|releasing) energy\\b"
    },
    {
      "id": 12,
      "video": 2,
      "q": "What is the difference between endergonic and exergonic reactions?",
      "a": "Exergonic reactions release energy (negative ΔG); endergonic reactions take energy in (positive ΔG).",
      "word": "RELEASE",
      "clue": "Exergonic reactions ___ energy; endergonic ones take it in",
      "keywords": [
        "release|give off|out",
        "take|require|need|use|consum|input|absorb|energy in"
      ],
      "notWith": [
        9
      ],
      "reject": "\\bexergonic (reactions? )?(is |are )?(takes?|taking|requires?|requiring|needs?|uses?|using|consumes?|consuming|absorbs?)\\b|\\bendergonic (reactions? )?(is |are )?(releases?|releasing|gives?|giving)\\b"
    },
    {
      "id": 13,
      "video": 2,
      "q": "Which part of the ATP cycle is exergonic?",
      "a": "Breaking ATP into ADP and a phosphate, which releases energy.",
      "word": "ADP",
      "clue": "Exergonic: ATP is broken down into ___ + phosphate",
      "keywords": [
        "break|broken|remov|atp to adp|atp into adp|atp adp|to adp"
      ],
      "reject": "\\b(add|adds|adding|added|remake|remaking)\\b|\\badp (to |into |p |plus p |and p )?atp\\b"
    },
    {
      "id": 14,
      "video": 2,
      "q": "Which part of the ATP cycle is endergonic?",
      "a": "Adding a phosphate back onto ADP to remake ATP (during cell respiration), which takes energy.",
      "word": "ATP",
      "clue": "Endergonic: phosphate is added to ADP to remake ___",
      "keywords": [
        "add|remake|make|making|adp to atp|adp into atp|adp atp|adp p atp|adp plus|to atp"
      ],
      "reject": "\\b(break|breaks|breaking|broken|remove|removes|removing|removed)\\b|\\batp (to |into |becomes )?adp\\b"
    },
    {
      "id": 15,
      "video": 4,
      "q": "What is an enzyme?",
      "a": "A protein that acts as a biological catalyst, speeding up reactions by lowering activation energy. It can be reused.",
      "word": "CATALYST",
      "clue": "An enzyme is a protein biological ___",
      "keywords": [
        "catalyst|speed|faster"
      ],
      "notWith": [
        16
      ]
    },
    {
      "id": 16,
      "video": 4,
      "q": "Which type of energy do enzymes change?",
      "a": "Activation energy (EA). Enzymes lower it.",
      "word": "ACTIVATION",
      "clue": "Enzymes lower the ___ energy (EA)",
      "keywords": [
        "activation"
      ],
      "notWith": [
        15
      ],
      "reject": "\\b(raise[sd]?|raising|increase[sd]?|increasing|higher) (the |its )?(activation|ea)\\b|\\bactivation energy (is |gets )?(raised|increased|higher)\\b|\\b(raises?|increases?) it\\b"
    },
    {
      "id": 17,
      "video": 4,
      "q": "Which types of energy are NOT changed by enzymes?",
      "a": "The free energy of the reactants, the free energy of the products, and the overall ΔG of the reaction.",
      "word": "PRODUCTS",
      "clue": "Enzymes don't change the energy of the reactants, the ___, or ΔG",
      "keywords": [
        "delta g|change in g|reactant|product|free energy|gibbs"
      ]
    },
    {
      "id": 18,
      "video": 4,
      "q": "Explain how enzymes bind specifically to substrates.",
      "a": "The substrate fits exactly into the enzyme's active site by shape, and the site closes in around it (induced fit).",
      "word": "SHAPE",
      "clue": "A substrate fits its enzyme's active site by ___",
      "keywords": [
        "shape|fit|active site"
      ]
    },
    {
      "id": 19,
      "video": 5,
      "q": "List two ways enzyme activity is regulated.",
      "a": "Temperature and pH (each enzyme has an optimum). Cofactors and inhibitors also regulate enzymes.",
      "word": "TEMPERATURE",
      "clue": "Enzymes work best at an optimal pH and ___",
      "keywords": [
        "temperature|temp|ph|cofactor|coenzyme|inhibit|vitamin|metal"
      ],
      "notWith": [
        20
      ]
    },
    {
      "id": 20,
      "video": 5,
      "q": "Explain how feedback inhibition works.",
      "a": "When enough end product is made, it builds up and inhibits the enzyme that starts the pathway, turning it off (e.g., isoleucine shuts off its own pathway).",
      "word": "PRODUCT",
      "clue": "In feedback inhibition, the end ___ shuts off its own pathway",
      "keywords": [
        "product|isoleucine|atp",
        "inhibit|shut|stop|turn|off|block"
      ],
      "notWith": [
        19
      ]
    }
  ],
  "facts": [
    "Second law of thermodynamics: every energy transfer increases disorder (entropy), often as heat.",
    "H = G + TS: total energy equals usable free energy plus the energy of disorder.",
    "A reaction with a negative ΔG is spontaneous (downhill), but not necessarily fast.",
    "ATP is made of adenine, ribose, and three negatively charged phosphates that repel each other.",
    "All fuels are broken down to the two-carbon molecule acetyl CoA, which enters the mitochondria.",
    "Enzymes are usually named after their substrate and end in -ase (sucrase breaks down sucrose).",
    "The pocket where the substrate binds is the active site.",
    "Human enzymes work best near 37°C; very high heat makes them unfold (denature).",
    "Competitive inhibitors block the active site; noncompetitive inhibitors bind elsewhere and change its shape.",
    "A kinase is an enzyme that transfers a phosphate from ATP to a substrate."
  ]
});
