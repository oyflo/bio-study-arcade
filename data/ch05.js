// Chapter 5 concept check — answers taken only from the lecture transcripts (slides where noted gaps).
window.registerChapter({
  "num": 5,
  "title": "Large Biological Molecules",
  "source": "Answers from the Chapter 5 lecture transcripts, with a few details from the slides.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is a dehydration reaction?",
      "a": "A reaction that joins a monomer to another monomer or polymer by removing a water molecule, forming a new bond.",
      "word": "REMOVED",
      "clue": "Dehydration: water is ___ to join monomers",
      "keywords": [
        "remov|lose|take away|takes away|taking away|taken away",
        "water|h2o"
      ],
      "reject": "\\badd(s|ed|ing)? (a )?water"
    },
    {
      "id": 2,
      "video": 1,
      "q": "What is a hydrolysis reaction?",
      "a": "The opposite of dehydration: it breaks a polymer apart by adding water back in.",
      "word": "ADDED",
      "clue": "Hydrolysis: water is ___ to break a bond",
      "keywords": [
        "add|adds|adding|added",
        "water|h2o"
      ],
      "reject": "\\bremov(e|es|ed|ing)? (a )?water"
    },
    {
      "id": 3,
      "video": 2,
      "q": "What functions do carbohydrates have?",
      "a": "Simple sugars give quick energy, starch and glycogen store energy, and cellulose gives structural support.",
      "word": "ENERGY",
      "clue": "Carbs give quick and stored ___, plus structure",
      "keywords": [
        "energy",
        "struct|support|cellulose|stor"
      ],
      "notWith": [
        6,
        22
      ]
    },
    {
      "id": 4,
      "video": 2,
      "q": "What are the monomeric subunits of carbohydrates?",
      "a": "Monosaccharides (single sugars, like glucose).",
      "word": "SUGAR",
      "clue": "Carbohydrate monomers: monosaccharides, each one single ___",
      "keywords": [
        "monosacc|mono saccharide|single sugar|one sugar"
      ],
      "notWith": [
        5
      ]
    },
    {
      "id": 5,
      "video": 2,
      "q": "What is the difference between mono, di, and poly saccharides?",
      "a": "Monosaccharide = one sugar, disaccharide = two sugars linked, polysaccharide = many sugars linked.",
      "word": "MANY",
      "clue": "Polysaccharide = ___ sugars linked together",
      "keywords": [
        "one|1|single",
        "two|2",
        "many|lots|multiple|several"
      ]
    },
    {
      "id": 6,
      "video": 2,
      "q": "What are examples of stored forms of carbohydrates (in plants vs animals)?",
      "a": "Plants store starch; animals (like us) store glycogen.",
      "word": "GLYCOGEN",
      "clue": "Plants store starch; animals store ___",
      "keywords": [
        "starch",
        "glycogen"
      ],
      "reject": "\\bplants? (store|stores|make|makes|use|uses|have|has|keep|keeps) glycogen|\\banimals? (store|stores|make|makes|use|uses|have|has|keep|keeps) starch|\\bglycogen (is )?(in|for|from) plants|\\bstarch (is )?(in|for|from) animals",
      "notWith": [
        7
      ]
    },
    {
      "id": 7,
      "video": 2,
      "q": "How do stored carbohydrates differ structurally from each other?",
      "a": "Starch is a mostly straight (linear) chain of glucose with two ends; glycogen is branched with many ends, so energy can be released faster.",
      "word": "BRANCHED",
      "clue": "Glycogen is ___, with many ends",
      "keywords": [
        "branch"
      ],
      "reject": "\\bstarch (is )?(more |very |highly |the )?branch|\\bglycogen (is )?(a )?(mostly )?(straight|linear|unbranched|not branched)"
    },
    {
      "id": 8,
      "video": 3,
      "q": "What monomers make up a protein?",
      "a": "Amino acids.",
      "word": "AMINO",
      "clue": "Protein monomers: ___ acids",
      "keywords": [
        "amino acid|aminoacid|amino-acid"
      ]
    },
    {
      "id": 9,
      "video": 3,
      "q": "What bond holds proteins together (the bond between two amino acids)?",
      "a": "A peptide bond, made by a dehydration reaction.",
      "word": "PEPTIDE",
      "clue": "Amino acids are linked by a ___ bond",
      "keywords": [
        "peptide"
      ]
    },
    {
      "id": 10,
      "video": 3,
      "q": "What are the parts of an amino acid, and what makes amino acids different from each other?",
      "a": "A central carbon with an amino group, a carboxyl group, a hydrogen, and an R group. The R group (side chain) is the part that differs.",
      "word": "SIDECHAIN",
      "clue": "Amino acids differ only in their R group, also called the ___",
      "keywords": [
        "r group|r-group|rgroup|side chain|side-chain|sidechain|variable"
      ]
    },
    {
      "id": 11,
      "video": 3,
      "q": "What is the primary structure of a protein?",
      "a": "The unique order (sequence) of amino acids in the chain.",
      "word": "SEQUENCE",
      "clue": "Primary structure = the amino acid ___",
      "keywords": [
        "order|sequence"
      ]
    },
    {
      "id": 12,
      "video": 3,
      "q": "What is the secondary structure of a protein?",
      "a": "An alpha helix or beta sheet, formed by hydrogen bonds between the backbones of the amino acids.",
      "word": "HELIX",
      "clue": "Secondary structure: alpha ___ or beta sheet",
      "keywords": [
        "helix|sheet|hydrogen bond|h bond|h-bond"
      ],
      "reject": "\\b(between|among|from|of) (the )?(r ?groups?|side ?chains?)\\b"
    },
    {
      "id": 13,
      "video": 3,
      "q": "What is the tertiary structure of a protein?",
      "a": "The 3D folded shape, from R group interactions: hydrophobic R groups hide in the middle, hydrophilic ones sit outside.",
      "word": "SHAPE",
      "clue": "Tertiary structure: the 3D ___ from R group interactions",
      "keywords": [
        "3d|3-d|three dimension|three-dimension|fold|r group|r-group|side chain"
      ]
    },
    {
      "id": 14,
      "video": 3,
      "q": "What is the quaternary structure of a protein?",
      "a": "Two or more polypeptide chains interacting to make one working protein. Not every protein has it.",
      "word": "POLYPEPTIDE",
      "clue": "Quaternary = two or more ___ chains together",
      "keywords": [
        "two|2|multiple|more than one|several|many",
        "polypeptide|chain|subunit"
      ]
    },
    {
      "id": 15,
      "video": 3,
      "q": "What functions do proteins serve?",
      "a": "Almost everything: enzymes, defense (antibodies), storage (ovalbumin), transport, signaling (hormones like insulin), receptors, movement, and structure.",
      "word": "ENZYMES",
      "clue": "Proteins act as ___, antibodies, transporters, hormones and more",
      "keywords": [
        "enzyme|catalys|antibod|defen|storage|transport|hormone|signal|receptor|movement|motor|contract|struct|support"
      ]
    },
    {
      "id": 16,
      "video": 4,
      "q": "What is the function of nucleic acids?",
      "a": "They hold the cell's instructions: DNA tells the cell what order to put amino acids in to build proteins.",
      "word": "INSTRUCTION",
      "clue": "DNA holds the ___s for building proteins",
      "keywords": [
        "instruction|code|information|blueprint|recipe|direction"
      ],
      "notWith": [
        21
      ]
    },
    {
      "id": 17,
      "video": 4,
      "q": "What parts make up a nucleotide?",
      "a": "A phosphate group, a pentose sugar, and a nitrogenous base.",
      "word": "PHOSPHATE",
      "clue": "Nucleotide = sugar + nitrogenous base + ___ group",
      "keywords": [
        "phosphate",
        "sugar|ribose|pentose",
        "base|nitrogen"
      ],
      "notWith": [
        18
      ]
    },
    {
      "id": 18,
      "video": 4,
      "q": "What are the key differences between DNA and RNA?",
      "a": "DNA has the sugar deoxyribose and the base T; RNA has ribose (one extra OH) and U instead of T. DNA is double-stranded, RNA is usually single-stranded.",
      "word": "URACIL",
      "clue": "RNA has ___ instead of thymine",
      "keywords": [
        "ribose|uracil|thymine|single|double|strand"
      ],
      "reject": "\\bdna (has|uses|contains|is made with) (uracil|u|ribose)\\b|\\brna (has|uses|contains|is made with) (thymine|t|deoxyribose)\\b|\\bdna (is )?single|\\brna (is )?(usually )?double",
      "notWith": [
        19
      ]
    },
    {
      "id": 19,
      "video": 4,
      "q": "How do the nitrogenous bases pair up?",
      "a": "A pairs with T (A with U in RNA) and C pairs with G; a small pyrimidine always pairs with a large purine.",
      "word": "GUANINE",
      "clue": "Cytosine pairs with ___",
      "keywords": [
        "a pairs with t|a with t|t with a|a and t|a to t|a pairs with u|a with u|a pairs with a t|a with a t|a pairs with a u|a t|a u|adenine",
        "c pairs with g|c with g|g with c|c and g|c to g|g pairs with c|c pairs with a g|g pairs with a c|c with a g|g with a c|c g|g c|guanine|cytosine"
      ],
      "reject": "\\b(a|adenine) (pairs |bonds |goes )?(with|to) (a )?(c|g|cytosine|guanine)\\b|\\b(t|u|thymine|uracil) (pairs |bonds |goes )?(with|to) (a )?(c|g|cytosine|guanine)\\b|\\b(c|g|cytosine|guanine) (pairs |bonds |goes )?(with|to) (a )?(t|u|thymine|uracil|adenine)\\b|\\b(c|cytosine) (pairs |bonds |goes )?(with|to) a\\b(?! (g|guanine|large|purine)\\b)|\\b(g|guanine) (pairs |bonds |goes )?(with|to) a\\b(?! (c|cytosine|small|pyrimidine)\\b)"
    },
    {
      "id": 20,
      "video": 4,
      "q": "What is the central dogma of biology, and what does it tell you about the flow of information in the cell?",
      "a": "Information flows one direction: DNA → RNA → protein. DNA is read into messenger RNA, which goes out to the cytoplasm to make protein.",
      "word": "RNA",
      "clue": "Central dogma: DNA → ___ → protein",
      "keywords": [
        "dna",
        "rna",
        "protein"
      ],
      "reject": "\\bprotein (to|into|then|makes?) (m?rna|dna)\\b|\\bm?rna (to|into|then|makes?) dna\\b"
    },
    {
      "id": 21,
      "video": 4,
      "q": "What determines the amino acid sequence of a protein?",
      "a": "The DNA (its genes) — it holds the code for what order to put the amino acids in.",
      "word": "DNA",
      "clue": "The order of amino acids is coded by the cell's ___ (genes)",
      "keywords": [
        "dna|gene"
      ],
      "notWith": [
        20
      ]
    },
    {
      "id": 22,
      "video": 5,
      "q": "What is the function of triglycerides?",
      "a": "They are the stored form of energy (body and dietary fat).",
      "word": "STORAGE",
      "clue": "Triglycerides are for energy ___",
      "keywords": [
        "energy",
        "stor"
      ]
    },
    {
      "id": 23,
      "video": 5,
      "q": "What is the function of phospholipids?",
      "a": "They make up the biological membranes around all cells, keeping water-soluble things out.",
      "word": "MEMBRANE",
      "clue": "Phospholipids form the ___ around every cell",
      "keywords": [
        "membrane|bilayer"
      ],
      "also": [
        "BILAYER"
      ],
      "notWith": [
        24,
        25
      ]
    },
    {
      "id": 24,
      "video": 5,
      "q": "How are phospholipids arranged in a membrane?",
      "a": "As a bilayer (two layers): tails in, heads out. The heads face both the outside and the inside of the cell.",
      "word": "BILAYER",
      "clue": "Tails in, heads out: a phospholipid ___",
      "keywords": [
        "bilayer|two layer|double layer|2 layer|tails in|heads out"
      ],
      "reject": "\\btails? (point |points |face |faces |facing |pointing |are |go |on the )?out",
      "notWith": [
        25
      ]
    },
    {
      "id": 25,
      "video": 5,
      "q": "Which parts of a phospholipid are hydrophobic and which are hydrophilic?",
      "a": "The phosphate head is hydrophilic; the fatty acid tails are hydrophobic.",
      "word": "TAILS",
      "clue": "The water-hating fatty ___ of a phospholipid",
      "keywords": [
        "hydrophilic head|head is hydrophilic|heads are hydrophilic|head hydrophilic|heads hydrophilic|head group is hydrophilic|head groups are hydrophilic|water loving head|head is water loving|heads are water loving|phosphate is hydrophilic|phosphate hydrophilic|hydrophilic phosphate",
        "hydrophobic tail|tail is hydrophobic|tails are hydrophobic|tail hydrophobic|tails hydrophobic|water hating tail|tail is water hating|tails are water hating|fatty acids are hydrophobic|fatty acid tails are hydrophobic|fatty tails are hydrophobic"
      ],
      "reject": "\\bheads? (is|are) (water hating|hydrophobic)|\\btails? (is|are) (water loving|hydrophilic)"
    },
    {
      "id": 26,
      "video": 5,
      "q": "What are saturated fatty acids?",
      "a": "Fatty acids with no double bonds, so the carbons hold as many hydrogens as possible. They are straight and pack tightly, so they're solid at room temperature.",
      "word": "HYDROGEN",
      "clue": "Saturated = full of ___ (no double bonds)",
      "keywords": [
        "hydrogen|no double|single bond|without double|zero double|0 double|dont have double|doesnt have double|do not have double|does not have double|dont have any double|not have any double|lack double|no carbon carbon double"
      ],
      "reject": "^(?!.*\\b(no|not|dont|doesnt|without|zero|never|lacks?|lacking)\\b).*\\b(has|have|contains?|with) (a |one or more |one |some |many )?double bonds?"
    },
    {
      "id": 27,
      "video": 5,
      "q": "What are unsaturated fatty acids?",
      "a": "Fatty acids with one or more double bonds between carbons. The double bond makes a kink, so they're liquid at room temperature.",
      "word": "KINK",
      "clue": "A double bond puts a ___ in the fatty chain",
      "keywords": [
        "double"
      ],
      "reject": "\\b(no|zero|without|0) double|\\bonly single",
      "notWith": [
        30
      ]
    },
    {
      "id": 28,
      "video": 5,
      "q": "What is the impact on health of saturated and unsaturated fats?",
      "a": "Saturated fats can clog arteries with plaque and lead to heart disease; unsaturated fats are healthy and protect against it.",
      "word": "PLAQUE",
      "clue": "Saturated fats can clog arteries with ___",
      "keywords": [
        "clog|plaque|heart|cardio|arter|unhealthy|bad",
        "protect|good|are healthy|is healthy|heart healthy|better|not bad"
      ],
      "reject": "\\bunsaturated (fats? )?(is |are )?(bad|unhealthy|worse|clog)|\\bsaturated (fats? )?(is |are )?(good|healthy|healthier|better|protect)",
      "notWith": [
        30
      ]
    },
    {
      "id": 29,
      "video": 5,
      "q": "What types of foods are saturated and unsaturated fats found in?",
      "a": "Saturated: animal fats like butter, bacon, chicken skin, egg yolk. Unsaturated: plant and fish fats like olive oil, avocados, olives, corn.",
      "word": "BUTTER",
      "clue": "A saturated fat that is solid at room temperature: ___",
      "keywords": [
        "butter|bacon|animal|meat|egg yolk|chicken skin|steak|lard",
        "olive|avocado|plant|fish|canola|corn|vegetable|walnut|nut"
      ],
      "reject": "\\bsaturated (fats? )?(are |is )?(found |mostly |usually )?in (olive|avocado|plant|fish|canola|corn|vegetable|nut|walnut)|\\bunsaturated (fats? )?(are |is )?(found |mostly |usually )?in (butter|bacon|animal|meat|egg|chicken|lard|steak)|\\b(olive|avocado|plant|fish|canola|corn|vegetable|nut|walnut)s?( oils?| fats?)? (is|are) saturated|\\b(butter|bacon|animal|meat|chicken|lard|steak)s?( fats?)? (is|are) unsaturated"
    },
    {
      "id": 30,
      "video": 5,
      "q": "What are trans fats, and why are they called \"trans\" fats?",
      "a": "Fats with a trans double bond: the groups are on opposite sides of the double bond (natural ones are cis, same side). They form when vegetable oils are hydrogenated and are even worse for you than saturated fats.",
      "word": "OPPOSITE",
      "clue": "Trans: groups on ___ sides of the double bond",
      "keywords": [
        "opposite|other side|different side"
      ]
    }
  ],
  "facts": [
    "The four macromolecules are carbohydrates, proteins, nucleic acids, and lipids. Lipids are not true polymers.",
    "Two glucose make maltose; glucose + fructose make sucrose (table sugar).",
    "Cellulose (plant cell walls) can't be digested by us; cows digest it with help from bacteria in their stomachs.",
    "The defining functional group of sugars is the carbonyl.",
    "Hydrophobic amino acids fold into the center of a protein; hydrophilic ones stay on the outside.",
    "Pyrimidines (C, T, U) are small; purines (A, G) are large.",
    "Cholesterol is a steroid (four carbon rings) that sits in cell membranes and keeps their fluidity stable.",
    "Omega-3 fatty acids can't be made by our bodies, so they must come from food like fish, eggs, and walnuts.",
    "A \"zero trans fats\" label can still mean less than 0.5 g per serving — look for hydrogenated oils.",
    "Trans fats are mostly in processed foods, and also in deep-fried foods."
  ]
});
