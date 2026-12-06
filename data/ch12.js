// Chapter 12 concept check — answers from the Chapter 12 lecture transcript (Video #1) and slides (Videos #2-3).
window.registerChapter({
  "num": 12,
  "title": "The Cell Cycle",
  "source": "Video 1 answers from the Chapter 12 lecture transcript; Videos 2-3 from the Chapter 12 slides (no transcript for those).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "Which two macromolecules are chromosomes composed of?",
      "a": "Nucleic acid (DNA) and protein (the histones the DNA wraps around).",
      "word": "PROTEIN",
      "clue": "Chromosomes = nucleic acid (DNA) + ___ (histones)",
      "keywords": [
        "dna|nucleic",
        "protein|histone"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "In a human, are the cells resulting from a mitotic cell division identical to each other or not?",
      "a": "Yes, they are genetically identical (same DNA), even if they don't look alike.",
      "word": "IDENTICAL",
      "clue": "Mitosis makes daughter cells that are genetically ___",
      "keywords": [
        "identical|same"
      ],
      "reject": "\\b(not|non|arent) ?(genetically )?identical\\b|\\bnot (genetically )?(the )?same\\b|\\bgenetically different\\b|^different\\b"
    },
    {
      "id": 3,
      "video": 1,
      "q": "Are the cells resulting from a mitotic cell division somatic cells or gametes?",
      "a": "Somatic cells (non-reproductive body cells), not gametes.",
      "word": "SOMATIC",
      "clue": "Mitosis makes ___ cells, not gametes",
      "keywords": [
        "somatic|body"
      ],
      "reject": "^(they are |theyre )?gametes?\\b|\\bnot (somatic|body)\\b|^(?!.*\\b(not|no|arent|isnt|never|than|instead)\\b).*\\bgametes?\\b"
    },
    {
      "id": 4,
      "video": 1,
      "q": "How would you describe the chromosome number of cells made by mitosis, 1n or 2n?",
      "a": "2n (diploid), the same as the cell that divided.",
      "word": "DIPLOID",
      "clue": "Mitosis: a 2n cell makes two 2n, or ___, cells",
      "keywords": [
        "2n|diploid"
      ],
      "reject": "\\bnot (2n|diploid)\\b|^(?!.*\\b(not|no|arent|isnt|never|than|instead)\\b).*\\b(1n|haploid)\\b"
    },
    {
      "id": 5,
      "video": 1,
      "q": "The yellow dung fly has 2n = 12. How many chromosomes are in each diploid cell?",
      "a": "12, because the diploid number is the 2n number.",
      "word": "TWELVE",
      "clue": "If 2n = 12, a diploid cell has ___ chromosomes",
      "keywords": [
        "12|twelve"
      ],
      "reject": "^(6|six|24|twenty four|23|46)\\b"
    },
    {
      "id": 6,
      "video": 1,
      "q": "The yellow dung fly has 2n = 12. How many chromosomes are in each haploid cell?",
      "a": "6, because a haploid (1n) cell has half as many: 12 ÷ 2 = 6.",
      "word": "SIX",
      "clue": "If 2n = 12, then 1n = ___",
      "keywords": [
        "6|six"
      ],
      "reject": "^(24|twenty four|3|three)\\b",
      "notWith": [
        7
      ]
    },
    {
      "id": 7,
      "video": 1,
      "q": "The yellow dung fly has 2n = 12. How many pairs of homologous chromosomes does each diploid cell have?",
      "a": "6 pairs: 12 chromosomes ÷ 2 per pair = 6 (not 2). Humans: 46 chromosomes = 23 pairs.",
      "word": "SIX",
      "clue": "12 chromosomes make ___ homologous pairs",
      "keywords": [
        "6|six"
      ],
      "reject": "^(2|two|3|three) pairs?\\b",
      "notWith": [
        6
      ]
    },
    {
      "id": 8,
      "video": 2,
      "q": "Why does the nuclear envelope need to disappear during mitosis?",
      "a": "So the spindle microtubules can reach the chromosomes, attach to their kinetochores, and move them.",
      "word": "SPINDLE",
      "clue": "The nuclear envelope breaks up so the ___ can grab the chromosomes",
      "keywords": [
        "microtubule|spindle",
        "attach|reach|move|kinetochore"
      ],
      "notWith": [
        9,
        12
      ]
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is the function of the microtubule spindle?",
      "a": "It controls (moves) the chromosomes during mitosis.",
      "word": "MOVEMENT",
      "clue": "The mitotic spindle controls chromosome ___",
      "keywords": [
        "move|moving|control|pull|separat",
        "chromosome|chromatid"
      ],
      "notWith": [
        8,
        12
      ]
    },
    {
      "id": 10,
      "video": 2,
      "q": "During which phase of mitosis do the centrioles begin to move apart?",
      "a": "Prophase. The centrosomes (with their centriole pairs) move to opposite ends of the cell in prophase and prometaphase.",
      "word": "PROPHASE",
      "clue": "Centrosomes start moving apart in ___",
      "keywords": [
        "prophase"
      ],
      "reject": "\\b(not|isnt|before|after) (in |during )?prophase\\b"
    },
    {
      "id": 11,
      "video": 2,
      "q": "What is the main event that characterizes metaphase?",
      "a": "All the chromosomes line up at the metaphase plate (the middle of the cell).",
      "word": "PLATE",
      "clue": "In metaphase, chromosomes line up at the metaphase ___",
      "keywords": [
        "line|align",
        "plate|middle|center|centre"
      ]
    },
    {
      "id": 12,
      "video": 2,
      "q": "What regulates the movement of chromosomes during anaphase?",
      "a": "The kinetochore microtubules: they shorten at the kinetochore end, pulling the chromatids to opposite ends of the cell.",
      "word": "KINETOCHORE",
      "clue": "Chromatids are pulled by the ___ microtubules as they shorten",
      "keywords": [
        "microtubule|spindle"
      ],
      "also": [
        "SPINDLE"
      ],
      "notWith": [
        8,
        9
      ]
    },
    {
      "id": 13,
      "video": 2,
      "q": "During which phase of mitosis do chromatids become chromosomes?",
      "a": "Anaphase, when the sister chromatids separate. Once separated, each is called a chromosome.",
      "word": "ANAPHASE",
      "clue": "Sister chromatids separate and become chromosomes in ___",
      "keywords": [
        "anaphase"
      ]
    },
    {
      "id": 14,
      "video": 3,
      "q": "What does a plant cell look like during cytokinesis?",
      "a": "A cell plate forms across the middle from vesicles and becomes a new cell wall between the two daughter cells.",
      "word": "WALL",
      "clue": "In plants, the cell plate becomes a new cell ___",
      "keywords": [
        "cell plate|plate"
      ],
      "also": [
        "PLATE"
      ],
      "notWith": [
        16
      ]
    },
    {
      "id": 15,
      "video": 3,
      "q": "What is a cleavage furrow?",
      "a": "The groove where an animal cell pinches in two during cytokinesis, made by a contractile ring of microfilaments.",
      "word": "RING",
      "clue": "A contractile ___ of microfilaments forms the furrow",
      "keywords": [
        "animal|pinch|groove|ring|microfilament|indent|squeez|contract"
      ],
      "reject": "^(?!.*\\b(not|no|unlike|instead|than|arent|isnt)\\b).*\\b(plant|cell plate|cell wall)",
      "notWith": [
        16
      ]
    },
    {
      "id": 16,
      "video": 3,
      "q": "How is plant cell cytokinesis different from animal cell cytokinesis?",
      "a": "Animal cells pinch in two with a cleavage furrow; plant cells build a cell plate (new cell wall) down the middle.",
      "word": "CLEAVAGE",
      "clue": "Animals divide by ___ (a furrow); plants form a cell plate",
      "keywords": [
        "furrow|cleavage|pinch",
        "plate|wall"
      ],
      "also": [
        "PLATE",
        "WALL"
      ],
      "notWith": [
        14,
        15
      ]
    },
    {
      "id": 17,
      "video": 3,
      "q": "What is true of all cancer cells?",
      "a": "They escape the normal controls on the cell cycle, so they keep dividing.",
      "word": "CONTROLS",
      "clue": "Cancer cells escape the cell cycle's normal ___",
      "keywords": [
        "control|regulat|checkpoint|signal",
        "escape|lose|lost|loss|ignore|no control|not|without|uncontrol|out of|evade|bypass|dont|arent|break"
      ]
    }
  ],
  "facts": [
    "In unicellular organisms, cell division is reproduction; in multicellular ones it allows growth, repair, and development.",
    "Prokaryotes have one circular DNA molecule; eukaryotes have several linear DNA molecules (chromosomes).",
    "A duplicated chromosome is two identical sister chromatids joined at the centromere.",
    "Interphase = G1, S (DNA is copied), and G2; the M phase = mitosis plus cytokinesis.",
    "Mitosis has five phases: prophase, prometaphase, metaphase, anaphase, telophase.",
    "Mitosis separates sister chromatids (2n to 2n); meiosis separates homologous chromosomes (2n to 1n).",
    "Bacteria divide by binary fission.",
    "The cell cycle has checkpoints at G1, G2, and M.",
    "A benign tumor stays in one place; a malignant tumor invades surrounding tissues.",
    "Chromosome number doesn't follow complexity: mosquitoes have 6, humans 46, elephants and strawberries 56."
  ]
});
