// Chapter 16 concept check — no transcripts were available, so answers are taken from the Chapter 16 lecture slides.
window.registerChapter({
  "num": 16,
  "title": "The Molecular Basis of Inheritance",
  "source": "Answers from the Chapter 16 lecture slides (no narrated transcripts were available).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What are the parts of a nucleotide?",
      "a": "A phosphate, a sugar, and a nitrogenous base.",
      "word": "PHOSPHATE",
      "clue": "Nucleotide = sugar + nitrogenous base + ___",
      "keywords": ["phosphate", "sugar", "base"],
      "notWith": [2]
    },
    {
      "id": 2,
      "video": 1,
      "q": "How are the three parts of a nucleotide different in DNA vs. RNA?",
      "a": "The sugar is different: DNA has deoxyribose, while RNA has ribose.",
      "word": "RIBOSE",
      "clue": "RNA's sugar is ___ (DNA's has \"deoxy-\" in front)",
      "keywords": ["ribose|sugar"]
    },
    {
      "id": 3,
      "video": 1,
      "q": "What does \"antiparallel\" mean?",
      "a": "The two DNA strands run in opposite directions: one goes 5′ → 3′ and the other 3′ → 5′.",
      "word": "OPPOSITE",
      "clue": "Antiparallel: the two strands run in ___ directions",
      "keywords": ["opposite|reverse"],
      "reject": "\\bsame direction"
    },
    {
      "id": 4,
      "video": 1,
      "q": "What is the difference between the 3′ and the 5′ end on the DNA strands?",
      "a": "The 3′ end has a free OH (hydroxyl) group; the 5′ end has a phosphate group.",
      "word": "HYDROXYL",
      "clue": "The 3′ end ends in an OH, or ___, group",
      "keywords": ["oh|hydroxyl", "phosphate"],
      "also": ["PHOSPHATE"],
      "reject": "\\b(3|three)\\s*(prime\\s*)?(end\\s*)?(has|is|have)?\\s*(an?\\s+)?(free\\s+)?phosphate|\\b(5|five)\\s*(prime\\s*)?(end\\s*)?(has|is|have)?\\s*(an?\\s+)?(free\\s+)?(oh|hydroxyl)\\b",
      "notWith": [13, 14]
    },
    {
      "id": 5,
      "video": 2,
      "q": "What is the pattern of DNA replication: semi-conservative or conservative?",
      "a": "Semi-conservative: each new DNA molecule has one old (parent) strand and one new strand.",
      "word": "SEMI",
      "clue": "Replication is ___-conservative (one old strand + one new)",
      "keywords": ["semi"],
      "reject": "^(?!.*semi).*conservative"
    },
    {
      "id": 6,
      "video": 2,
      "q": "During which stage of the cell cycle does DNA replication occur?",
      "a": "S phase (the \"synthesis\" part of interphase).",
      "word": "SYNTHESIS",
      "clue": "DNA is copied in S phase; the S stands for ___",
      "keywords": ["s phase|synthesis|s-phase"]
    },
    {
      "id": 7,
      "video": 2,
      "q": "What does \"complementary strands\" mean?",
      "a": "The two strands match by base pairing (A with T, G with C), so each strand holds the information to rebuild the other.",
      "word": "PAIRING",
      "clue": "A–T and G–C base ___ makes the strands complementary",
      "keywords": ["pair|match|a with t|other"]
    },
    {
      "id": 8,
      "video": 3,
      "q": "What is the function of DNA polymerase?",
      "a": "It builds (elongates) the new DNA strand by adding nucleotides to the free 3′ end, and proofreads it.",
      "word": "ELONGATION",
      "clue": "DNA polymerases catalyze the ___ of new DNA at a replication fork",
      "keywords": ["add|build|elongat|make|synthes"],
      "notWith": [12, 20]
    },
    {
      "id": 9,
      "video": 3,
      "q": "What is the function of helicase?",
      "a": "It untwists (unwinds) the double helix at the replication fork.",
      "word": "UNTWISTS",
      "clue": "Helicase ___ the double helix at the fork",
      "keywords": ["untwist|unwind|unzip|separat|open"],
      "notWith": [11]
    },
    {
      "id": 10,
      "video": 3,
      "q": "What is the function of single-strand binding proteins?",
      "a": "They bind to and stabilize the single-stranded DNA so it stays apart.",
      "word": "STABILIZE",
      "clue": "Single-strand binding proteins bind and ___ single-stranded DNA",
      "keywords": ["stabiliz|hold|keep"]
    },
    {
      "id": 11,
      "video": 3,
      "q": "What is the function of topoisomerase?",
      "a": "It fixes \"overwinding\" ahead of the replication fork by breaking, swiveling, and rejoining the DNA.",
      "word": "OVERWINDING",
      "clue": "Topoisomerase relieves ___ ahead of the fork",
      "keywords": ["overwind|over-wind|over wind|swivel|rejoin|tension|strain"],
      "notWith": [9]
    },
    {
      "id": 12,
      "video": 3,
      "q": "Which end of DNA has new nucleotides added to it, 3′ or 5′?",
      "a": "The 3′ end, so DNA grows in the 5′ → 3′ direction.",
      "word": "THREE",
      "clue": "New nucleotides are only added to the ___-prime end",
      "keywords": ["3|three"],
      "reject": "^(?!.*\\b(3|three)\\b).*\\b(5|five)\\b|^\\s*5\\s*(′|'|prime)?\\s*(end)?\\s*$"
    },
    {
      "id": 13,
      "video": 3,
      "q": "What functional group is found at the 3′ end of DNA?",
      "a": "A hydroxyl (OH) group.",
      "word": "HYDROXYL",
      "clue": "The 3′ end has a free ___ (OH) group",
      "keywords": ["hydroxyl|oh"],
      "reject": "phosphate(?!.*\\b(hydroxyl|oh)\\b)",
      "notWith": [4]
    },
    {
      "id": 14,
      "video": 3,
      "q": "What functional group is found at the 5′ end of DNA?",
      "a": "A phosphate group.",
      "word": "PHOSPHATE",
      "clue": "The 5′ end has a ___ group",
      "keywords": ["phosphate"],
      "reject": "hydroxyl(?!.*phosphate)",
      "notWith": [4, 1]
    },
    {
      "id": 15,
      "video": 4,
      "q": "What is the structure of Okazaki fragments?",
      "a": "A series of segments (pieces) of new DNA on the lagging strand, each started from an RNA primer.",
      "word": "SEGMENTS",
      "clue": "The lagging strand is made as a series of ___ called Okazaki fragments",
      "keywords": ["short|segment|piece|fragment", "lagging"],
      "notWith": [16]
    },
    {
      "id": 16,
      "video": 4,
      "q": "What is the function of Okazaki fragments?",
      "a": "They let the lagging strand be made in pieces, since polymerase must work away from the fork; DNA ligase then joins them.",
      "word": "LAGGING",
      "clue": "Okazaki fragments build the ___ strand",
      "keywords": ["lagging"],
      "notWith": [15]
    },
    {
      "id": 17,
      "video": 4,
      "q": "What are telomeres?",
      "a": "Special repeating nucleotide sequences at the ends of eukaryotic chromosomes (TTAGGG repeated 100–1,000 times in humans).",
      "word": "ENDS",
      "clue": "Telomeres are repeated sequences at the ___ of chromosomes",
      "keywords": ["end"],
      "notWith": [18]
    },
    {
      "id": 18,
      "video": 4,
      "q": "What would happen if telomeres were not present?",
      "a": "As the DNA gets shorter each round of replication, genes near the ends would be worn away (eroded) and lost.",
      "word": "SHORTER",
      "clue": "Without telomeres, genes near the ends are lost as DNA gets ___ each round",
      "keywords": ["short|lose|lost|erode|eros|worn"],
      "notWith": [17]
    },
    {
      "id": 19,
      "video": 4,
      "q": "Which cells have active telomerase?",
      "a": "Germ cells (the cells that make gametes).",
      "word": "GERM",
      "clue": "Telomerase is active in ___ cells",
      "keywords": ["germ"]
    },
    {
      "id": 20,
      "video": 5,
      "q": "Can mistakes made during DNA replication be corrected?",
      "a": "Yes. DNA polymerase proofreads and replaces wrong nucleotides, and repair enzymes (mismatch repair) fix errors.",
      "word": "PROOFREADS",
      "clue": "Yes: DNA polymerase ___ newly made DNA, replacing wrong nucleotides",
      "keywords": ["yes|proofread|repair"],
      "reject": "^\\s*no\\b",
      "notWith": [8]
    },
    {
      "id": 21,
      "video": 5,
      "q": "Are mistakes made during DNA replication always corrected?",
      "a": "No. The error rate after proofreading and repair is low, but not zero.",
      "word": "ZERO",
      "clue": "No: the error rate is low but not ___",
      "keywords": ["no|not|low"],
      "reject": "^\\s*yes\\b(?!.*\\bnot always\\b)|^(?!.*\\b(not|no|never)\\b).*\\balways\\b",
      "notWith": [22]
    },
    {
      "id": 22,
      "video": 5,
      "q": "What is the significance of mistakes made during DNA replication that are left uncorrected?",
      "a": "They become permanent mutations that can be passed on, and they are the source of genetic variation for natural selection.",
      "word": "MUTATIONS",
      "clue": "Uncorrected errors become permanent ___",
      "keywords": ["mutation|variation"],
      "notWith": [21]
    }
  ],
  "facts": [
    "Watson and Crick proposed the double helix model of DNA in 1953.",
    "Rosalind Franklin's X-ray photo showed DNA is a helix made of two strands.",
    "Chargaff's rules: in any organism the amount of A = T and G = C.",
    "Replication starts at origins of replication; eukaryotic chromosomes have hundreds or thousands, bacteria have one.",
    "Primase makes a short RNA primer (5–10 nucleotides) that DNA polymerase builds from.",
    "The leading strand is made continuously toward the fork; the lagging strand is made away from it in pieces.",
    "DNA ligase joins Okazaki fragments together.",
    "Elongation runs about 500 nucleotides per second in bacteria and 50 per second in human cells.",
    "Cigarette smoke and X-rays can damage DNA; nucleotide excision repair cuts out and replaces damaged stretches."
  ]
});
