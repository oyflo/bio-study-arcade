// Chapter 4 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 4,
  "title": "Carbon and the Molecular Diversity of Life",
  "source": "Answers from the Chapter 4 lecture transcripts, plus the slides for a few examples.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is a structural isomer? (Draw a pair.)",
      "a": "Same molecular formula but a different structure, like straight vs. branched C5H12. You'd have to break covalent bonds to switch between them.",
      "word": "BRANCHED",
      "clue": "Straight and ___ C5H12 are structural isomers",
      "keywords": ["formula", "structure|shape|branch|arrange"],
      "reject": "\\bmirror|\\bdouble bond|\\b(cis|trans)\\b|different (molecular |chemical )?formula|formulas? (is|are) different"
    },
    {
      "id": 2,
      "video": 1,
      "q": "What is a geometric (cis-trans) isomer? (Draw a pair.)",
      "a": "Same formula but a different arrangement around a double bond: cis has the two groups on the same side, trans has them on opposite sides.",
      "word": "TRANS",
      "clue": "Cis = groups on the same side of the double bond; ___ = opposite sides",
      "keywords": ["double bond", "cis|trans|side"],
      "reject": "\\bmirror|different (molecular |chemical )?formula"
    },
    {
      "id": 3,
      "video": 1,
      "q": "What is an enantiomer? (Draw a pair.)",
      "a": "Isomers that are mirror images of each other, like your left and right hands. They happen when a carbon has four different groups around it.",
      "word": "MIRROR",
      "clue": "Enantiomers are ___ images, like your two hands",
      "keywords": ["mirror"]
    },
    {
      "id": 4,
      "video": 2,
      "q": "Which functional group is characteristic of alcohols?",
      "a": "The hydroxyl group (OH).",
      "word": "HYDROXYL",
      "clue": "Every alcohol has a ___ (OH) group",
      "keywords": ["hydroxyl|oh"],
      "reject": "carboxyl|cooh",
      "notWith": [12]
    },
    {
      "id": 5,
      "video": 2,
      "q": "Which functional group is characteristic of amino acids?",
      "a": "The amino group and the carboxyl group (some, like cysteine, also have a sulfhydryl).",
      "word": "CARBOXYL",
      "clue": "The \"acid\" in amino acid comes from its ___ group",
      "keywords": ["amino", "carboxyl|cooh"],
      "reject": "\\bcarbonyl\\b",
      "also": ["AMINO"],
      "notWith": [16, 25, 28]
    },
    {
      "id": 6,
      "video": 2,
      "q": "What types of molecules contain phosphate groups?",
      "a": "DNA (its backbone), phospholipids (cell membranes), and ATP.",
      "word": "ATP",
      "clue": "DNA, phospholipids and ___ all have phosphate groups",
      "keywords": ["dna", "phospholipid", "atp"],
      "also": ["DNA"],
      "notWith": [10, 19]
    },
    {
      "id": 7,
      "video": 2,
      "q": "Are phosphate groups hydrophobic or hydrophilic?",
      "a": "Hydrophilic (water-loving), because they are polar and charged.",
      "word": "HYDROPHILIC",
      "clue": "Phosphate groups love water: they are ___",
      "keywords": ["hydrophilic|water-loving|water loving|loves water"],
      "reject": "hydrophobic",
      "notWith": [11, 14, 17, 20, 23, 26]
    },
    {
      "id": 8,
      "video": 2,
      "q": "Methyl group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Neither acid nor base (neutral), nonpolar, and hydrophobic.",
      "word": "HYDROPHOBIC",
      "clue": "Methyl is nonpolar, so it is ___",
      "keywords": ["nonpolar|non-polar|non polar", "hydrophobic", "neutral|neither|not an acid|not acid|no charge"],
      "reject": "hydrophilic|(^|[^n\\s-])polar|[^n]\\s+polar"
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is the chemical structure of a methyl group?",
      "a": "CH3: a carbon attached to three hydrogens.",
      "word": "THREE",
      "clue": "Methyl = a carbon bonded to ___ hydrogens",
      "keywords": ["ch3|three hydrogen|3 hydrogen"]
    },
    {
      "id": 10,
      "video": 2,
      "q": "What is an example of a molecule that contains a methyl group?",
      "a": "Methylated DNA (the methyl blocks genes from being read). Testosterone also has one.",
      "word": "DNA",
      "clue": "Methyl groups on ___ block genes from being read",
      "keywords": ["dna|testosterone"],
      "notWith": [6, 19]
    },
    {
      "id": 11,
      "video": 2,
      "q": "Hydroxyl group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Weak acid, polar, and hydrophilic.",
      "word": "ACID",
      "clue": "Hydroxyl: polar, hydrophilic, and a weak ___",
      "keywords": ["acid", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bbas(e|ic)\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 17, 23, 26]
    },
    {
      "id": 12,
      "video": 2,
      "q": "What is the chemical structure of a hydroxyl group?",
      "a": "OH: an oxygen bonded to a hydrogen (written —OH or HO—).",
      "word": "OXYGEN",
      "clue": "Hydroxyl = an ___ bonded to a hydrogen",
      "keywords": ["oh|oxygen"],
      "reject": "cooh|carbonyl|double",
      "notWith": [4, 24]
    },
    {
      "id": 13,
      "video": 2,
      "q": "What is an example of a molecule that contains a hydroxyl group?",
      "a": "Alcohols, like ethanol or isopropyl (rubbing) alcohol.",
      "word": "ALCOHOL",
      "clue": "Ethanol is an ___, so it has a hydroxyl",
      "keywords": ["alcohol|ethanol|isopropyl|estradiol"]
    },
    {
      "id": 14,
      "video": 2,
      "q": "Amino group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Base (it picks up H+), polar, and hydrophilic.",
      "word": "BASE",
      "clue": "The amino group soaks up H+, so it acts as a ___",
      "keywords": ["base|basic", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bacid(ic)?\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 20]
    },
    {
      "id": 15,
      "video": 2,
      "q": "What is the chemical structure of an amino group?",
      "a": "NH2: a nitrogen with two hydrogens attached.",
      "word": "NITROGEN",
      "clue": "Amino group = a ___ with two hydrogens",
      "keywords": ["nh2|nitrogen"]
    },
    {
      "id": 16,
      "video": 2,
      "q": "What is an example of a molecule that contains an amino group?",
      "a": "Amino acids, like glycine.",
      "word": "AMINO",
      "clue": "Found in every ___ acid, like glycine",
      "keywords": ["amino acid|glycine"],
      "notWith": [5, 25, 28]
    },
    {
      "id": 17,
      "video": 2,
      "q": "Phosphate group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Acid (a strong one), polar, and hydrophilic.",
      "word": "ACID",
      "clue": "Phosphate is polar, hydrophilic, and acts as an ___",
      "keywords": ["acid", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bbas(e|ic)\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 11, 23, 26]
    },
    {
      "id": 18,
      "video": 2,
      "q": "What is the chemical structure of a phosphate group?",
      "a": "A phosphorus atom with four oxygens attached (it carries a negative charge).",
      "word": "PHOSPHORUS",
      "clue": "Phosphate = one ___ atom with four oxygens",
      "keywords": ["phosphor|po4", "four|4|oxygen|po4"]
    },
    {
      "id": 19,
      "video": 2,
      "q": "What is an example of a molecule that contains a phosphate group?",
      "a": "ATP, DNA (its backbone), or phospholipids.",
      "word": "ATP",
      "clue": "The cell's energy molecule, ___, has three phosphates",
      "keywords": ["atp|dna|phospholipid"],
      "also": ["DNA"],
      "notWith": [6, 10]
    },
    {
      "id": 20,
      "video": 2,
      "q": "Carbonyl group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Weak base, polar, and hydrophilic.",
      "word": "BASE",
      "clue": "Carbonyl: polar, hydrophilic, and a weak ___",
      "keywords": ["base|basic", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bacid(ic)?\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 14]
    },
    {
      "id": 21,
      "video": 2,
      "q": "What is the chemical structure of a carbonyl group?",
      "a": "C=O: a carbon double-bonded to an oxygen.",
      "word": "DOUBLE",
      "clue": "Carbonyl = a carbon ___-bonded to an oxygen",
      "keywords": ["c=o|double", "c=o|oxygen"],
      "reject": "\\boh\\b|hydroxyl|cooh",
      "notWith": [24]
    },
    {
      "id": 22,
      "video": 2,
      "q": "What is an example of a molecule that contains a carbonyl group?",
      "a": "Sugars, like glucose. Sugars with the carbonyl in the middle are ketones; at the end, aldehydes.",
      "word": "SUGARS",
      "clue": "Ketones and aldehydes are classes of ___",
      "keywords": ["sugar|ketone|aldehyde|acetone|propanal|glucose|testosterone"]
    },
    {
      "id": 23,
      "video": 2,
      "q": "Carboxyl group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Acid (it gives off H+), polar, and hydrophilic.",
      "word": "ACID",
      "clue": "Carboxyl donates H+, so it acts as an ___",
      "keywords": ["acid", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bbas(e|ic)\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 11, 17, 26]
    },
    {
      "id": 24,
      "video": 2,
      "q": "What is the chemical structure of a carboxyl group?",
      "a": "COOH: a C=O and an OH on the same carbon (carbonyl + hydroxyl).",
      "word": "COOH",
      "clue": "The carboxyl group is written ___",
      "keywords": ["cooh|c=o|carbonyl", "oh|hydroxyl|cooh"],
      "notWith": [12, 21]
    },
    {
      "id": 25,
      "video": 2,
      "q": "What is an example of a molecule that contains a carboxyl group?",
      "a": "Amino acids, or acetic acid.",
      "word": "ACETIC",
      "clue": "Amino acids and ___ acid have carboxyl groups",
      "keywords": ["amino acid|acetic"],
      "also": ["AMINO"],
      "notWith": [5, 16, 28]
    },
    {
      "id": 26,
      "video": 2,
      "q": "Sulfhydryl group: acidic or basic, polar or nonpolar, hydrophilic or hydrophobic?",
      "a": "Weak acid, polar, and hydrophilic.",
      "word": "ACID",
      "clue": "Sulfhydryl can drop its H, so it is a weak ___",
      "keywords": ["acid", "polar", "hydrophilic"],
      "reject": "(?<!\\b(not|nor|never|isnt|neither)( an?| a weak| a strong)? )\\bbas(e|ic)\\b|non-?\\s?polar|hydrophobic",
      "also": ["HYDROPHILIC"],
      "notWith": [7, 11, 17, 23]
    },
    {
      "id": 27,
      "video": 2,
      "q": "What is the chemical structure of a sulfhydryl group?",
      "a": "SH: a sulfur bonded to a hydrogen.",
      "word": "SULFUR",
      "clue": "Sulfhydryl = a ___ bonded to a hydrogen",
      "keywords": ["sulfur|sulphur|sh"]
    },
    {
      "id": 28,
      "video": 2,
      "q": "What is an example of a molecule that contains a sulfhydryl group?",
      "a": "The amino acid cysteine. Its SH groups cross-link proteins, like in hair.",
      "word": "CYSTEINE",
      "clue": "The amino acid ___ has a sulfhydryl group",
      "keywords": ["cysteine|amino acid"],
      "also": ["AMINO"],
      "notWith": [5, 16, 25]
    }
  ],
  "facts": [
    "Carbon has four valence electrons, so it makes four covalent bonds. Nitrogen makes three, oxygen two, hydrogen one.",
    "Hydrocarbons (only carbon and hydrogen) are nonpolar and hydrophobic. Fats are hydrocarbons that release lots of energy when broken down.",
    "The idea that organic molecules only come from living things was disproved when scientists made urea, and Stanley Miller made amino acids, in the lab.",
    "A carbon-carbon double bond makes a molecule flat and can't be twisted.",
    "Only the L enantiomer of amino acids is active. For ibuprofen the S form works; for albuterol the R form works.",
    "Estradiol and testosterone have nearly the same carbon backbone and differ only in their functional groups.",
    "Ketones have the carbonyl in the middle of the chain (K is mid-alphabet); aldehydes have it at the end (A is at the end).",
    "ATP's three phosphates are packed negative charges, so breaking one off releases a lot of energy.",
    "Like dissolves like: polar groups are hydrophilic, nonpolar groups are hydrophobic."
  ]
});
