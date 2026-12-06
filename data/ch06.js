// Chapter 6 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 6,
  "title": "A Tour of the Cell",
  "source": "Answers from the Chapter 6 lecture transcripts, with the slides filling gaps. The 5 coronavirus questions are left out (their lecture video was not in the files).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What are the important parameters of microscopy?",
      "a": "Magnification, resolution, and contrast.",
      "word": "RESOLUTION",
      "clue": "Magnification, contrast, and ___",
      "keywords": [
        "magnif",
        "resol",
        "contrast"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "What are the different types of microscopy?",
      "a": "Light microscopy and electron microscopy.",
      "word": "ELECTRON",
      "clue": "Light microscopy and ___ microscopy",
      "keywords": [
        "light",
        "electron"
      ]
    },
    {
      "id": 3,
      "video": 1,
      "q": "How does the cell fractionation method work?",
      "a": "Cells are blended up (homogenized), then spun faster and longer each time (differential centrifugation) to separate the parts by density.",
      "word": "DENSITY",
      "clue": "Spinning separates the cell parts by their ___",
      "keywords": [
        "spin|spun|centrifug",
        "blend|homogen|break|densit|speed"
      ],
      "notWith": [
        4
      ]
    },
    {
      "id": 4,
      "video": 1,
      "q": "What can you learn from cell fractionation?",
      "a": "What each cell part does (its function) on its own, apart from the other cell parts.",
      "word": "FUNCTION",
      "clue": "You can study the ___ of each cell part on its own",
      "keywords": [
        "function|part does|parts do|organelle does|what it does|what they do|role|job"
      ]
    },
    {
      "id": 5,
      "video": 2,
      "q": "What are three key structural differences between prokaryotic and eukaryotic cells?",
      "a": "Prokaryotes have no nucleus (DNA is loose in the nucleoid), no membrane-bound organelles, and are much smaller.",
      "word": "NUCLEUS",
      "clue": "Prokaryotes have no ___; their DNA sits loose in the nucleoid",
      "keywords": [
        "nucleus|nuclear|nucleoid",
        "organelle|small|circular"
      ],
      "notWith": [
        7
      ]
    },
    {
      "id": 6,
      "video": 2,
      "q": "Which structures from the chart are membrane-bound organelles?",
      "a": "The nucleus, ER, Golgi, lysosomes, vacuoles, mitochondria, and chloroplasts. Ribosomes and the cytoskeleton are not membrane-bound.",
      "word": "MEMBRANE",
      "clue": "A true organelle is wrapped in its own ___",
      "keywords": [
        "nucleus|mitochondri|chloroplast",
        "golgi|lysosom|vacuol|endoplasmic|er"
      ],
      "reject": "^(?!.*\\b(not|no|isn ?t|aren ?t)\\b).*\\b(ribosom|cytoskelet|centriol|nucleolus)",
      "notWith": [
        21
      ]
    },
    {
      "id": 7,
      "video": 2,
      "q": "Which structures from the chart are found in prokaryotes?",
      "a": "DNA, ribosomes, cytosol, the plasma membrane, and a cell wall. They have none of the membrane-bound organelles.",
      "word": "WALL",
      "clue": "Prokaryotes do have a cell ___",
      "keywords": [
        "ribosom",
        "membrane|wall|dna|cytosol"
      ],
      "also": [
        "RIBOSOMES",
        "CYTOSOL"
      ],
      "reject": "^(?!.*\\b(no|not|none|without|lack)\\b).*\\b(mitochondri|chloroplast|golgi|lysosom|vacuol|nucleus|nucleolus|centriol)"
    },
    {
      "id": 8,
      "video": 2,
      "q": "What is the function of the nucleolus?",
      "a": "It assembles (makes) the ribosomes, inside the nucleus.",
      "word": "RIBOSOMES",
      "clue": "The nucleolus assembles the ___",
      "keywords": [
        "ribosom"
      ]
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is the cytoplasm?",
      "a": "The cytosol (the cell's fluid) plus all the organelles floating in it.",
      "word": "CYTOSOL",
      "clue": "Cytoplasm = ___ + organelles",
      "keywords": [
        "cytosol|fluid",
        "organelle"
      ]
    },
    {
      "id": 10,
      "video": 2,
      "q": "What is the function of the mitochondria?",
      "a": "They turn fuel (like sugar) into cellular energy (ATP), while detoxifying oxygen.",
      "word": "ENERGY",
      "clue": "Mitochondria turn fuel into cellular ___",
      "keywords": [
        "energy|atp"
      ]
    },
    {
      "id": 11,
      "video": 2,
      "q": "What is the function of the Golgi apparatus?",
      "a": "It's the shipping and receiving center: it stamps sugar 'address labels' on proteins and sends them off in vesicles.",
      "word": "SHIPPING",
      "clue": "The Golgi is the ___ and receiving center",
      "keywords": [
        "ship|sugar|label|address|package|sort"
      ],
      "also": [
        "ADDRESS"
      ],
      "notWith": [
        22,
        23,
        24
      ]
    },
    {
      "id": 12,
      "video": 2,
      "q": "What is the function of the rough endoplasmic reticulum (RER)?",
      "a": "It's the biosynthetic factory: ribosomes on it make proteins that go in membranes or out of the cell, then it sends them off in transport vesicles.",
      "word": "FACTORY",
      "clue": "The ER is the biosynthetic ___",
      "keywords": [
        "protein",
        "make|made|ribosom|synthe|build"
      ],
      "notWith": [
        19,
        20,
        22,
        24
      ]
    },
    {
      "id": 13,
      "video": 2,
      "q": "What is the function of the chloroplast?",
      "a": "It captures light energy to make food (photosynthesis).",
      "word": "LIGHT",
      "clue": "Chloroplasts capture ___ energy",
      "keywords": [
        "light|photosynth|sun"
      ]
    },
    {
      "id": 14,
      "video": 2,
      "q": "What is the function of vacuoles?",
      "a": "Storage: they hold food, water, and organic compounds. Contractile vacuoles control the cell's water.",
      "word": "STORAGE",
      "clue": "Vacuoles are mainly ___ compartments",
      "keywords": [
        "stor|hold"
      ]
    },
    {
      "id": 15,
      "video": 2,
      "q": "What is the function of the centrioles?",
      "a": "Two centrioles make a centrosome, which organizes the microtubules, especially during cell division.",
      "word": "CENTROSOME",
      "clue": "Two centrioles make up a ___",
      "keywords": [
        "microtubule|organiz"
      ],
      "notWith": [
        28
      ]
    },
    {
      "id": 16,
      "video": 2,
      "q": "What is the function of lysosomes?",
      "a": "They hold digestive enzymes that break down food and old cell parts.",
      "word": "ENZYMES",
      "clue": "Lysosomes are sacs of digestive ___",
      "keywords": [
        "digest|break|enzyme"
      ]
    },
    {
      "id": 17,
      "video": 2,
      "q": "What is endocytosis?",
      "a": "The cell pinches its membrane inward to bring things from outside into the cell.",
      "word": "INSIDE",
      "clue": "Endocytosis brings outside material ___ the cell",
      "keywords": [
        "into|inside|inward|intern|bring in|brings in|take in|takes in|engulf"
      ],
      "reject": "\\b(releas|secret|export)|^(?!.*\\b(into|inside|inward|in)\\b).*\\bout of the cell\\b"
    },
    {
      "id": 18,
      "video": 2,
      "q": "What is exocytosis?",
      "a": "A vesicle fuses with the plasma membrane and releases its contents outside the cell.",
      "word": "OUTSIDE",
      "clue": "Exocytosis releases a vesicle's contents ___ the cell",
      "keywords": [
        "out|outside|releas|secret|export|exit|expel"
      ],
      "reject": "\\b(brings? in|takes? in|bringing in|taking in|internaliz|engulf)",
      "notWith": [
        24
      ]
    },
    {
      "id": 19,
      "video": 2,
      "q": "What do ribosomes do?",
      "a": "They read messenger RNA and make proteins (they are protein factories).",
      "word": "PROTEINS",
      "clue": "Ribosomes read mRNA and make ___",
      "keywords": [
        "protein"
      ]
    },
    {
      "id": 20,
      "video": 2,
      "q": "Where are ribosomes found?",
      "a": "Free in the cytosol, or bound to the outside of the rough ER (or the nuclear envelope).",
      "word": "CYTOSOL",
      "clue": "Free ribosomes float in the ___",
      "keywords": [
        "cytosol|cytoplasm|free",
        "er|endoplasmic|reticulum|nuclear|envelope|bound|membrane"
      ]
    },
    {
      "id": 21,
      "video": 2,
      "q": "Which organelles are involved in the endomembrane system?",
      "a": "The nucleus, endoplasmic reticulum, Golgi, lysosomes, and plasma membrane, linked by vesicles.",
      "word": "GOLGI",
      "clue": "Nucleus, ER, ___, lysosomes, and plasma membrane",
      "keywords": [
        "golgi",
        "er|endoplasmic|reticulum"
      ],
      "notWith": [
        24
      ]
    },
    {
      "id": 22,
      "video": 2,
      "q": "Where do proteins travel to get modified, packaged, and secreted?",
      "a": "From the rough ER (in vesicles) to the Golgi apparatus.",
      "word": "GOLGI",
      "clue": "Proteins go from the ER to the ___ to be modified",
      "keywords": [
        "golgi"
      ],
      "notWith": [
        23,
        24
      ]
    },
    {
      "id": 23,
      "video": 2,
      "q": "Why do proteins need to be modified?",
      "a": "The Golgi adds sugars that act like a shipping address, telling the cell where to deliver the protein.",
      "word": "ADDRESS",
      "clue": "The sugar tag works like a shipping ___",
      "keywords": [
        "address|label|where|destination|deliver"
      ],
      "also": [
        "SHIPPING"
      ],
      "notWith": [
        24
      ]
    },
    {
      "id": 24,
      "video": 2,
      "q": "How do the endomembrane organelles work together to make a protein and deliver it (e.g. secreted outside the cell)?",
      "a": "A ribosome on the rough ER feeds the protein into the ER, and a vesicle carries it to the Golgi, which adds a sugar address. A new vesicle then fuses with the plasma membrane and releases it outside the cell (like insulin).",
      "word": "VESICLE",
      "clue": "Proteins move from the ER to the Golgi in a transport ___",
      "keywords": [
        "golgi",
        "er|endoplasmic|reticulum",
        "vesicle"
      ],
      "also": [
        "GOLGI",
        "OUTSIDE"
      ]
    },
    {
      "id": 25,
      "video": 3,
      "q": "What are the evolutionary origins of the mitochondria and chloroplasts?",
      "a": "They were once single-celled prokaryotes that an early eukaryote engulfed but didn't digest. The mitochondrion came first; later a photosynthetic prokaryote was engulfed and became the chloroplast.",
      "word": "ENGULFED",
      "clue": "They were prokaryotes ___ by an early eukaryote",
      "keywords": [
        "engulf|eaten|ate|endocyt|swallow",
        "prokaryot|bacteri|microbe|cell"
      ],
      "also": [
        "SYMBIOSIS"
      ],
      "notWith": [
        26
      ]
    },
    {
      "id": 26,
      "video": 3,
      "q": "What is the theory of the origin of mitochondria and chloroplasts called?",
      "a": "Endosymbiosis (the endosymbiont theory).",
      "word": "SYMBIOSIS",
      "clue": "The theory is called endo___",
      "keywords": [
        "symbio"
      ]
    },
    {
      "id": 27,
      "video": 3,
      "q": "What are the components of the cytoskeleton?",
      "a": "Microtubules (tubulin), microfilaments (actin), and intermediate filaments.",
      "word": "ACTIN",
      "clue": "Microfilaments are made of ___",
      "keywords": [
        "microtubule|tubulin",
        "microfilament|actin",
        "intermediate"
      ]
    },
    {
      "id": 28,
      "video": 3,
      "q": "What do microtubules do?",
      "a": "They are railroad tracks for moving organelles and vesicles, and they also shape the cell, move cilia and flagella, and pull chromosomes apart in cell division.",
      "word": "TRACKS",
      "clue": "Microtubules act as railroad ___ for vesicles",
      "keywords": [
        "track|organelle|vesicle|chromosom|cilia|flagell|shape"
      ],
      "notWith": [
        29,
        30
      ]
    },
    {
      "id": 29,
      "video": 3,
      "q": "What do microfilaments (actin) do?",
      "a": "They support cell shape, pinch the cell in two during cell division, move organelles (cytoplasmic streaming), and power muscle contraction.",
      "word": "MUSCLE",
      "clue": "Actin microfilaments power ___ contraction",
      "keywords": [
        "muscle|streaming|shape|divi|cytokinesis|pseudopod"
      ],
      "notWith": [
        30
      ]
    },
    {
      "id": 30,
      "video": 3,
      "q": "What do intermediate filaments do?",
      "a": "They keep the shape of the nucleus and the cell, and anchor the nucleus in place.",
      "word": "ANCHOR",
      "clue": "Intermediate filaments ___ the nucleus in place",
      "keywords": [
        "nucle|anchor|shape"
      ]
    }
  ],
  "facts": [
    "Both prokaryotes and eukaryotes have a plasma membrane, DNA, ribosomes, proteins, and cytosol.",
    "Light microscopy magnifies up to about 1,000 times and can watch living cells move.",
    "Electron microscopy can see viruses and ribosomes, but the sample is coated in metal, so it can't be alive.",
    "Prokaryote chromosomes are circular, and their cell wall is made of peptidoglycan.",
    "Mitochondria have two membranes and chloroplasts have three; both have their own circular DNA and ribosomes.",
    "Insulin is made in pancreas cells and sent out of the cell by exocytosis.",
    "Some nerve cells can be up to a meter long.",
    "There are about 37 trillion cells in a human.",
    "DNA is the heritable material: the instructions for making everything the cell needs, especially proteins.",
    "Chloroplasts and the cell wall are found in plant cells but not animal cells, and big vacuoles are found mostly in plants."
  ]
});
