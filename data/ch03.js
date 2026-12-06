// Chapter 3 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 3,
  "title": "Water and Life",
  "source": "Answers from the Chapter 3 lecture transcripts, with the slides where the transcripts don't cover it.",
  "questions": [
    {
      "id": 1, "video": 1,
      "q": "What types of molecules are hydrophobic?",
      "a": "Nonpolar molecules, like oils made of just carbon and hydrogen. They don't dissolve in water.",
      "word": "NONPOLAR",
      "clue": "Hydrophobic molecules are ___ (like oils)",
      "keywords": ["nonpolar|non-polar|non polar|no charge|uncharged"],
      "notWith": [4, 5]
    },
    {
      "id": 2, "video": 1,
      "q": "What types of molecules are hydrophilic?",
      "a": "Polar or ionic (charged) molecules. Like dissolves like, so they dissolve in water.",
      "word": "POLAR",
      "clue": "Hydrophilic molecules are ___ or ionic",
      "keywords": ["polar|ionic|charge"],
      "reject": "\\bnon ?polar\\b|uncharged|no charge|not charged",
      "notWith": [3, 6, 8, 9]
    },
    {
      "id": 3, "video": 1,
      "q": "Is NaCl (table salt) hydrophobic or hydrophilic?",
      "a": "Hydrophilic — it is ionic (charged), so water pulls it apart and dissolves it.",
      "word": "HYDROPHILIC",
      "clue": "NaCl is ionic, so it is ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving"],
      "reject": "phobic",
      "notWith": [6, 7, 8, 9, 10]
    },
    {
      "id": 4, "video": 1,
      "q": "Are hydrocarbons hydrophobic or hydrophilic?",
      "a": "Hydrophobic — they are made of only carbon and hydrogen, which is nonpolar.",
      "word": "HYDROPHOBIC",
      "clue": "Carbon-hydrogen molecules are nonpolar, so they are ___",
      "keywords": ["hydrophobic|phobic|water fearing|water-fearing"],
      "reject": "philic",
      "notWith": [5]
    },
    {
      "id": 5, "video": 1,
      "q": "Are fatty acid tails hydrophobic or hydrophilic?",
      "a": "Hydrophobic — they are long nonpolar carbon-hydrogen chains that face the inside of the membrane.",
      "word": "HYDROPHOBIC",
      "clue": "Membrane tails are carbon-hydrogen chains, so they are ___",
      "keywords": ["hydrophobic|phobic|water fearing|water-fearing"],
      "reject": "philic"
    },
    {
      "id": 6, "video": 1,
      "q": "Are phosphate head groups hydrophobic or hydrophilic?",
      "a": "Hydrophilic — the phosphates have a lot of charge (polar), so they love water.",
      "word": "HYDROPHILIC",
      "clue": "Charged phosphate heads are ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving"],
      "reject": "phobic",
      "notWith": [7, 8, 9, 10]
    },
    {
      "id": 7, "video": 1,
      "q": "Are proteins hydrophobic or hydrophilic?",
      "a": "Mostly hydrophilic — proteins are found in the watery inside of cells. (The lecture says there's more than one right answer.)",
      "word": "HYDROPHILIC",
      "clue": "Proteins sit in the watery inside of cells, so they are mostly ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving|both"],
      "notWith": [8, 9, 10]
    },
    {
      "id": 8, "video": 1,
      "q": "Is water hydrophobic or hydrophilic?",
      "a": "Hydrophilic — water is polar.",
      "word": "HYDROPHILIC",
      "clue": "Water is polar, so it is ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving"],
      "reject": "phobic",
      "notWith": [9, 10]
    },
    {
      "id": 9, "video": 1,
      "q": "Is DNA hydrophobic or hydrophilic?",
      "a": "Hydrophilic — DNA has charges and is found in the watery cell, so it dissolves in water.",
      "word": "HYDROPHILIC",
      "clue": "Charged DNA dissolves in water, so it is ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving"],
      "reject": "phobic",
      "notWith": [10]
    },
    {
      "id": 10, "video": 1,
      "q": "Is alcohol hydrophobic or hydrophilic?",
      "a": "Hydrophilic — rubbing alcohol mixes into water instead of making a separate layer.",
      "word": "HYDROPHILIC",
      "clue": "Alcohol mixes into water, so it is ___",
      "keywords": ["hydrophilic|philic|water loving|water-loving"],
      "reject": "phobic"
    },
    {
      "id": 11, "video": 1,
      "q": "Which types of chemical bonds depend on a difference in electronegativity between two atoms?",
      "a": "Polar covalent, ionic, and hydrogen bonds. Only nonpolar covalent bonds don't need a difference.",
      "word": "POLAR",
      "clue": "___ covalent, ionic and hydrogen bonds need an electronegativity difference",
      "keywords": ["polar", "ionic", "hydrogen"],
      "also": ["HYDROGEN"],
      "notWith": [13]
    },
    {
      "id": 12, "video": 1,
      "q": "What are the emergent properties of water that make it essential for life?",
      "a": "Cohesion, moderating temperature (high specific heat), expanding when it freezes (ice floats), and being a versatile solvent.",
      "word": "COHESION",
      "clue": "Water molecules sticking to each other is called ___",
      "keywords": ["cohesi", "temperature|heat", "solvent|dissolv"]
    },
    {
      "id": 13, "video": 1,
      "q": "What type of chemical bond accounts for most of water's emergent properties?",
      "a": "Hydrogen bonds.",
      "word": "HYDROGEN",
      "clue": "Water's emergent properties come from ___ bonds",
      "keywords": ["hydrogen"]
    },
    {
      "id": 14, "video": 2,
      "q": "What is an acid?",
      "a": "A substance that adds H+ (hydrogen ions) to a solution, making it more acidic.",
      "word": "DONATES",
      "clue": "An acid ___ (gives away) H+ in water",
      "keywords": ["h+|hydrogen ion|proton|h plus|hydronium"],
      "reject": "\\b(remov|accept|tak|pull|absorb|bind|soak)\\w* (up |out )?(the )?(h|hydrogen|protons?)\\b",
      "also": ["HYDROGEN"],
      "notWith": [21]
    },
    {
      "id": 15, "video": 2,
      "q": "What is the pH range of an acid?",
      "a": "Below 7 (from 0 up to 7). Examples: lemon juice, vinegar, soda, tomato juice.",
      "word": "SEVEN",
      "clue": "Acids have a pH lower than ___",
      "keywords": ["below 7|less than 7|under 7|lower than 7|below seven|less than seven|under seven|lower than seven|0 to 7|0 7|0 to 6|0 6|1 to 6|1 6|zero to seven|0 and 7"],
      "reject": "\\b(above|greater than|more than|higher than|over) (7|seven)\\b|\\b(7|seven) (to |and )?(14|fourteen)\\b"
    },
    {
      "id": 16, "video": 2,
      "q": "What is a base?",
      "a": "A substance that adds OH– (hydroxide) or pulls H+ out of a solution, making it more basic.",
      "word": "HYDROXIDE",
      "clue": "Bases add ___ (OH–) that soaks up H+",
      "keywords": ["oh-|oh–|hydroxide|accept|pull|remov|take|bind"],
      "reject": "\\b(donat|releas|add|giv)\\w* (h|hydrogen ions?|protons?)\\b"
    },
    {
      "id": 17, "video": 2,
      "q": "What is the pH range of a base?",
      "a": "Above 7 (up to 14). Examples: bleach, ammonia, oven cleaner.",
      "word": "FOURTEEN",
      "clue": "Bases have a pH above 7, up to ___",
      "keywords": ["above 7|greater than 7|more than 7|higher than 7|over 7|above seven|greater than seven|more than seven|higher than seven|over seven|7 to 14|7 14|8 to 14|8 14|seven to fourteen|7 and 14"],
      "reject": "\\b(below|less than|under|lower than) (7|seven)\\b|\\b0 (to |and )?(6|7)\\b",
      "also": ["SEVEN"]
    },
    {
      "id": 18, "video": 2,
      "q": "What is a buffer?",
      "a": "A substance that minimizes changes in H+ and OH– levels, acting like a sponge so the pH stays steady.",
      "word": "SPONGE",
      "clue": "A buffer soaks up extra ions like a ___",
      "keywords": ["minimi|resist|steady|stable|sponge|prevent|keep|same"],
      "notWith": [19]
    },
    {
      "id": 19, "video": 2,
      "q": "What pH range does a buffer keep?",
      "a": "Buffers keep the pH from changing; in living cells they hold it close to pH 7 (neutral).",
      "word": "NEUTRAL",
      "clue": "Cells must stay close to ___ pH (about 7)",
      "keywords": ["7|seven|neutral"],
      "also": ["SEVEN"]
    },
    {
      "id": 20, "video": 2,
      "q": "The pH scale is a measure of what ion?",
      "a": "The hydrogen ion (H+), also called a proton.",
      "word": "HYDROGEN",
      "clue": "pH measures the ___ ion (H+)",
      "keywords": ["h+|hydrogen|proton|h plus|hydronium|h3o"],
      "reject": "hydroxide|\\boh\\b"
    },
    {
      "id": 21, "video": 2,
      "q": "What do you call a chemical that releases hydrogen ions (H+) when dissolved in water?",
      "a": "An acid.",
      "word": "ACID",
      "clue": "A chemical that releases H+ in water is an ___",
      "keywords": ["acid"],
      "reject": "\\bbase"
    }
  ],
  "facts": [
    "Cells are about 70–95% water.",
    "Each water molecule can form 4 hydrogen bonds with its neighbors.",
    "Adhesion is water sticking to a different substance, like plant cell walls.",
    "Cohesion pulls water up from the roots of plants as it evaporates from the leaves.",
    "Ice floats because hydrogen bonds hold frozen water molecules at arm's length, making ice less dense.",
    "Heat is transferred energy; temperature measures how fast molecules move.",
    "Only about 1 in 554 million water molecules dissociates into H+ and OH–.",
    "pH = –log[H+]; a neutral solution has [H+] = 10⁻⁷, so pH 7. Lower pH means more H+.",
    "CO2 dissolved in seawater forms carbonic acid (ocean acidification).",
    "Acid precipitation is rain, fog, or snow with a pH lower than 5.2."
  ]
});
