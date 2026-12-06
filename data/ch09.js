// Chapter 9 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 9,
  "title": "Cellular Respiration and Fermentation",
  "source": "Answers from the Chapter 9 lecture transcripts, with the slides for a few numbers.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is a redox reaction?",
      "a": "A reaction where electrons are moved around: one molecule loses electrons (oxidation) and another gains them (reduction).",
      "word": "ELECTRONS",
      "clue": "A redox reaction moves ___ from one molecule to another",
      "keywords": ["electron", "lose|loss|losing|gain|transfer|move|moving|pass"],
      "notWith": [3, 4]
    },
    {
      "id": 2,
      "video": 1,
      "q": "What is the function of NAD+?",
      "a": "It is an electron carrier: it picks up electrons from the fuel (becoming NADH) and carries them to the electron transport chain.",
      "word": "CARRIER",
      "clue": "NAD+ is an electron ___ (like a little car)",
      "keywords": ["electron", "carr|transport|shuttle|pick"]
    },
    {
      "id": 3,
      "video": 1,
      "q": "What is oxidation?",
      "a": "The loss of electrons.",
      "word": "LOSS",
      "clue": "LEO: ___ of Electrons is Oxidation",
      "keywords": ["loss|lose|losing|lost", "electron"],
      "reject": "\\bgain",
      "notWith": [1]
    },
    {
      "id": 4,
      "video": 1,
      "q": "What is reduction?",
      "a": "The gain of electrons.",
      "word": "GAIN",
      "clue": "GER: ___ of Electrons is Reduction",
      "keywords": ["gain|gaining|gained", "electron"],
      "reject": "\\b(loss|lose|losing|lost)\\b",
      "notWith": [1]
    },
    {
      "id": 5,
      "video": 1,
      "q": "Where in the cell does glycolysis take place?",
      "a": "In the cytosol (cytoplasm) of the cell.",
      "word": "CYTOSOL",
      "clue": "Glycolysis happens in the ___",
      "keywords": ["cytosol|cytoplasm"],
      "notWith": [19]
    },
    {
      "id": 6,
      "video": 1,
      "q": "Where does oxidative phosphorylation take place?",
      "a": "In the inner membrane of the mitochondria.",
      "word": "INNER",
      "clue": "Oxidative phosphorylation happens in the ___ mitochondrial membrane",
      "keywords": ["inner", "membrane"],
      "reject": "\\b(intermembrane|between)\\b",
      "notWith": [17]
    },
    {
      "id": 7,
      "video": 2,
      "q": "What happens to glucose during glycolysis?",
      "a": "The 6-carbon glucose is split into two pyruvates, each with 3 carbons.",
      "word": "PYRUVATE",
      "clue": "Glycolysis splits glucose into two ___ molecules",
      "keywords": ["pyruvate"]
    },
    {
      "id": 8,
      "video": 2,
      "q": "Is glycolysis a catabolic or an anabolic reaction?",
      "a": "Catabolic, because it breaks glucose apart.",
      "word": "CATABOLIC",
      "clue": "Breaking glucose apart makes glycolysis ___",
      "keywords": ["catabolic"],
      "reject": "\\banabolic"
    },
    {
      "id": 9,
      "video": 2,
      "q": "What two high energy molecules are made during glycolysis?",
      "a": "ATP and NADH.",
      "word": "NADH",
      "clue": "Glycolysis makes ATP and ___",
      "keywords": ["atp", "nadh"],
      "notWith": [11, 14]
    },
    {
      "id": 10,
      "video": 3,
      "q": "The catabolism of glucose releases CO2. During which parts of cellular respiration is CO2 released?",
      "a": "During pyruvate oxidation and the citric acid cycle.",
      "word": "CITRIC",
      "clue": "CO2 comes off in pyruvate oxidation and the ___ acid cycle",
      "keywords": ["pyruvate", "citric|krebs"],
      "reject": "\\b(glycoly|oxidative phos|electron transport)"
    },
    {
      "id": 11,
      "video": 3,
      "q": "Which electron carriers are produced in the citric acid cycle?",
      "a": "NADH and FADH2.",
      "word": "FADH",
      "clue": "The citric acid cycle makes NADH and ___2",
      "keywords": ["nadh", "fadh"],
      "also": ["NADH"],
      "notWith": [9, 14]
    },
    {
      "id": 12,
      "video": 3,
      "q": "What molecule is formed by the removal of one carbon from pyruvate? (This is the molecule that enters the citric acid cycle.)",
      "a": "Acetyl-CoA, a 2-carbon molecule.",
      "word": "ACETYL",
      "clue": "Pyruvate minus one carbon = ___-CoA",
      "keywords": ["acetyl"]
    },
    {
      "id": 13,
      "video": 3,
      "q": "Where in the cell does the citric acid cycle occur?",
      "a": "In the matrix of the mitochondria (the space in the center).",
      "word": "MATRIX",
      "clue": "The citric acid cycle happens in the mitochondrial ___",
      "keywords": ["matrix"]
    },
    {
      "id": 14,
      "video": 4,
      "q": "What two molecules directly donate electrons to the electron transport chain?",
      "a": "NADH and FADH2.",
      "word": "NADH",
      "clue": "___ and FADH2 hand their electrons to the chain",
      "keywords": ["nadh", "fadh"],
      "also": ["FADH"],
      "notWith": [9, 11]
    },
    {
      "id": 15,
      "video": 4,
      "q": "What is the primary role of oxygen during cellular respiration?",
      "a": "Oxygen catches the electrons at the end of the electron transport chain, then leaves as water.",
      "word": "CATCHER",
      "clue": "Oxygen is the electron ___ at the end of the chain (baseball term)",
      "keywords": ["electron", "catch|accept|receiv|grab|take|gain"]
    },
    {
      "id": 16,
      "video": 4,
      "q": "What is the direct source of energy for generating ATP during chemiosmosis?",
      "a": "The hydrogen ion (H+) gradient: H+ flowing back down its gradient through ATP synthase (the proton-motive force).",
      "word": "GRADIENT",
      "clue": "The H+ ___ across the inner membrane powers ATP synthase",
      "keywords": ["hydrogen|proton|h+ gradient|h+ ion|h+ concentration|h+ diffus", "gradient|motive|concentration|flow|diffus|battery|mov|through"]
    },
    {
      "id": 17,
      "video": 4,
      "q": "Where in the cell does the electron transport chain occur?",
      "a": "In the inner membrane of the mitochondria.",
      "word": "INNER",
      "clue": "The electron transport chain sits in the ___ mitochondrial membrane",
      "keywords": ["inner", "membrane"],
      "reject": "\\b(intermembrane|between)\\b",
      "notWith": [6]
    },
    {
      "id": 18,
      "video": 5,
      "q": "Which metabolic pathway happens both when oxygen is present and when it is not present?",
      "a": "Glycolysis, because it doesn't need the mitochondria.",
      "word": "GLYCOLYSIS",
      "clue": "The only pathway that runs with or without oxygen",
      "keywords": ["glycolysis"]
    },
    {
      "id": 19,
      "video": 5,
      "q": "Where in the cell does fermentation occur?",
      "a": "In the cytosol (cytoplasm).",
      "word": "CYTOSOL",
      "clue": "Fermentation happens in the ___",
      "keywords": ["cytosol|cytoplasm"],
      "notWith": [5]
    },
    {
      "id": 20,
      "video": 5,
      "q": "What happens to NADH during fermentation?",
      "a": "Its energy is used to turn pyruvate into lactate or ethanol, which remakes NAD+ so glycolysis can keep going.",
      "word": "LACTATE",
      "clue": "NADH is used to turn pyruvate into ___ (or ethanol), remaking NAD+",
      "keywords": ["regenerat|remake|remade|recycl|back to nad|into nad|lactate|ethanol|oxidiz"]
    }
  ],
  "facts": [
    "LEO the lion goes GER: Loss of Electrons is Oxidation, Gain of Electrons is Reduction.",
    "Glycolysis uses 2 ATP and makes 4, for a net of 2 ATP and 2 NADH per glucose.",
    "The citric acid cycle makes 1 ATP, 3 NADH and 1 FADH2 per turn.",
    "All 6 carbons of glucose end up as 6 CO2 molecules that we breathe out.",
    "Oxidative phosphorylation makes almost 90% of the ATP; substrate-level phosphorylation makes only a little.",
    "Cellular respiration makes about 32 ATP per glucose; fermentation makes only 2.",
    "Your muscles use lactic acid fermentation when they run out of oxygen; yeast use alcohol fermentation to make beer and wine.",
    "When there is plenty of ATP, ATP turns off an early enzyme and slows respiration down (negative feedback)."
  ]
});
