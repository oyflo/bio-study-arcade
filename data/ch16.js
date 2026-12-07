// Chapter 16 concept check — answers taken from the lecture transcripts (videos 1-5).
window.registerChapter({
  "num": 16,
  "title": "The Molecular Basis of Inheritance",
  "source": "Answers from the Chapter 16 lecture transcripts (all five videos).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What are the parts of a nucleotide?",
      "a": "A phosphate group, a pentose sugar, and a nitrogenous base.",
      "word": "PHOSPHATE",
      "clue": "Nucleotide = pentose sugar + nitrogenous base + ___ group",
      "keywords": [
        "phosphate|phosfate|phospahte|fosfate",
        "sugar|pentose|ribose",
        "base"
      ],
      "notWith": [
        2
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "How are the three parts of a nucleotide different in DNA vs. RNA?",
      "a": "The sugar is deoxyribose in DNA and ribose in RNA. The bases differ too: DNA has thymine (T), RNA has uracil (U). The phosphate is the same.",
      "word": "RIBOSE",
      "clue": "RNA's sugar is ___ (DNA's has \"deoxy-\" in front)",
      "keywords": [
        "ribose|sugar|uracil|thymine|rna has u|rna uses u|u in rna|u instead of t"
      ],
      "reject": "\\bdna (has|uses|contains|is) (a |the )?(ribose|uracil|u)\\b|\\brna (has|uses|contains|is) (a |the )?(deoxyribose|thymine|t)\\b|^(?!.*\\bno\\b|.*\\bnot\\b).*\\b(ribose|uracil|u) (is )?in dna\\b|^dna ribose\\b|\\bsugars? (is|are) the same\\b|\\bsame sugar"
    },
    {
      "id": 3,
      "video": 1,
      "q": "What does \"antiparallel\" mean?",
      "a": "The two DNA strands are upside down from each other: one runs 5′ → 3′ and the other 3′ → 5′.",
      "word": "OPPOSITE",
      "clue": "Antiparallel: the two strands run in ___ directions",
      "keywords": [
        "opposite|reverse|upside|flipped|inverted|different direction|different way|same direction|same way|3 to 5|3 prime to 5|3 5"
      ],
      "reject": "^(?!.*\\b(not|dont|doesnt|arent|opposite)\\b).*\\bsame (direction|way)"
    },
    {
      "id": 4,
      "video": 1,
      "q": "What is the difference between the 3′ and the 5′ end on the DNA strands?",
      "a": "They end in different groups: the 3′ end has an OH (hydroxyl) group on the third carbon, and the 5′ end has a phosphate group on the fifth.",
      "word": "HYDROXYL",
      "clue": "The 3′ end ends in an OH, or ___, group",
      "keywords": [
        "oh|hydroxyl",
        "phosphate|phosfate|phospahte|fosfate"
      ],
      "also": [
        "PHOSPHATE"
      ],
      "reject": "^((?!phos|fos|\\boh\\b|hydrox|\\b5|five|fifth).)*\\b(3|three|third)((?!\\b5|five|fifth|\\boh\\b|hydrox).)*(phos|fos)|^((?!phos|fos|\\boh\\b|hydrox|\\b3|three|third).)*\\b(5|five|fifth)((?!\\b3|three|third|phos|fos).)*(\\boh\\b|hydrox)|^((?!\\b[35]|three|five|third|fifth|\\boh\\b|hydrox).)*(phos|fos)((?!\\b5|five|fifth|\\boh\\b|hydrox).)*\\b(3|three|third)|^((?!\\b[35]|three|five|third|fifth|phos|fos).)*(\\boh\\b|hydrox)((?!\\b3|three|third|phos|fos).)*\\b(5|five|fifth)",
      "notWith": [
        13,
        14
      ]
    },
    {
      "id": 5,
      "video": 2,
      "q": "What is the pattern of DNA replication: semi-conservative or conservative?",
      "a": "Semi-conservative: each new DNA molecule has one original strand and one newly made strand.",
      "word": "SEMI",
      "clue": "Replication is ___-conservative (one original strand + one new)",
      "keywords": [
        "semi|simi conserv|one old|old strand and|half old|one original|old and new|old and one new"
      ],
      "reject": "^(?!.*s[ei]mi).*conservative|\\bnot semi"
    },
    {
      "id": 6,
      "video": 2,
      "q": "During which stage of the cell cycle does DNA replication occur?",
      "a": "S phase.",
      "word": "SYNTHESIS",
      "clue": "DNA is copied in S phase; the S stands for ___",
      "keywords": [
        "s|s phase|synthesis"
      ],
      "reject": "^(?!.*\\b(s|sphase|s[iy]nt\\w*)\\b)|\\bprotein|\\b(before|after) (the )?s\\b|^it s (?!.*\\b(s|s[iy]nt\\w*)\\b)"
    },
    {
      "id": 7,
      "video": 2,
      "q": "What does \"complementary strands\" mean?",
      "a": "You can work out one strand from the other by base pairing: A always pairs with T, and C with G.",
      "word": "PAIRING",
      "clue": "A–T and G–C base ___ makes the strands complementary",
      "keywords": [
        "pair|paring|match|determin|figure out|work out|predict|tells you|strand from the|based on the other|used to make|fit together|go together|go with|goes with|bonds to|bonds with|a with t|a t c|a t g|a t and|at cg|at gc|at and|c with g|g with c|c and g|g and c|c to g|g to c"
      ],
      "reject": "\\b(a|adenine) (always )?((pairs|goes|bonds|binds) )?(with|to) (c|g|cytosine|guanine)\\b|\\bdna with t\\w"
    },
    {
      "id": 8,
      "video": 3,
      "q": "What is the function of DNA polymerase?",
      "a": "It brings free nucleotides to the growing strand and attaches them to its 3′ end. It also proofreads its work.",
      "word": "NUCLEOTIDES",
      "clue": "DNA polymerase adds new ___ to the growing strand",
      "keywords": [
        "add|adding|ads|build|elongat|make|creat|form|synthes|bring|attach|atatch|grab|place|put|lay|link|connect|insert|extend|lengthen|grow|fill|copy|copies|replicat|proof|fix|fixes|mistake|move|carries"
      ],
      "notWith": [
        12,
        20,
        23
      ],
      "reject": "\\b(mak|add|put|plac|creat|build|attach|lay|bring|synthesi|form|connect|link|join)\\w*( down)? (an? |the )?(new |short )?(rna|primers?|telomeres?|proteins?|okazaki)\\b|^(?!.*nucleotide).*(unwind|unzip|twist|\\bapart\\b)|\\b(fragments|pieces) together|^cuts?\\b|^(they )?(keep|hold)\\w*\\b(?! (add|build|mak))|^(?!.*\\b(3|three)\\b).*\\bto (the |its )?(5|five)( prime)? end",
      "also": [
        "PROOFREADS"
      ]
    },
    {
      "id": 9,
      "video": 3,
      "q": "What is the function of helicase?",
      "a": "It unwinds (unzips) the DNA, opening up the replication fork.",
      "word": "UNWINDS",
      "clue": "Helicase ___ the DNA, opening the replication fork",
      "keywords": [
        "untwist|unwind|unwound|unwhind|un wind|unzip|un zip|uncoil|unravel|separat|open|split|apart|hydrogen bond"
      ],
      "notWith": [
        10,
        11
      ],
      "reject": "^((?!unwind|unzip|uncoil|untwist).)*\\b(keep|hold|stabili|nick)\\w*\\b(?! (un|opening|separating|splitting))|^(stop|prevent)",
      "also": [
        "OPEN"
      ]
    },
    {
      "id": 10,
      "video": 3,
      "q": "What is the function of single-strand binding proteins?",
      "a": "They keep the DNA strands open long enough for the new nucleotides to be placed in.",
      "word": "OPEN",
      "clue": "Single-strand binding proteins keep the DNA ___ for new nucleotides",
      "keywords": [
        "stabiliz|stabilis|hold|keep|stay|leave|maintain|prevent|stop|back together|long enough|dont let|from closing"
      ],
      "notWith": [
        9
      ],
      "reject": "twist(?!.*together)|over ?(wind|coil)|supercoil|tangl|^(?!.*\\b(from|not|dont|doesnt|cant|back|open|apart)\\b).*\\btogether\\b|\\bclosed\\b"
    },
    {
      "id": 11,
      "video": 3,
      "q": "What is the function of topoisomerase?",
      "a": "It nicks the DNA so it doesn't get overtwisted while helicase unwinds it.",
      "word": "NICKS",
      "clue": "Topoisomerase ___ the DNA so it doesn't get overtwisted",
      "keywords": [
        "twist|coil|overwind|over wind|tangl|knot|nick|nics|cut|tight|swivel|tension|strain"
      ],
      "notWith": [
        9
      ],
      "reject": "^(?!.*\\b(prevent|stop|keep|from|doesnt|dont|not|isnt|sure|n[iy]ck|knick|cut|reliev|reduc|avoid)).*\\b(causes?|makes?|(over ?|super ?|un)?(twists?|coils?|winds?))\\b|mistake|wrong|error"
    },
    {
      "id": 12,
      "video": 3,
      "q": "Which end of DNA has new nucleotides added to it, 3′ or 5′?",
      "a": "The 3′ end, because it has the free OH group. So the new strand always grows 5′ → 3′.",
      "word": "THREE",
      "clue": "New nucleotides are only added to the ___-prime end",
      "keywords": [
        "3|three|3prime|3end|3rd|third|hydroxyl|oh end|oh group"
      ],
      "reject": "^(?!.*(\\b3|three|third)).*(\\b5|\\bfive)|\\b(not|than|instead of) (on |to )?(the )?(3|three)|^(the )?(5|five)( prime)?( end)? (because|since|it)\\b|^(both|either|neither)\\b(?! strands)|^(3|three)( prime)? (and|or) (5|five)( prime)?( ends?)?$",
      "notWith": [
        13,
        16
      ]
    },
    {
      "id": 13,
      "video": 3,
      "q": "What functional group is found at the 3′ end of DNA?",
      "a": "A hydroxyl (OH) group.",
      "word": "HYDROXYL",
      "clue": "The 3′ end has a free ___ (OH) group",
      "keywords": [
        "hydroxyl|hyrdoxyl|oh"
      ],
      "reject": "^(?!.*(hydrox|hyrdox|\\boh\\b)).*phos|\\bnot (an? |the )?(oh|hydrox)|^oh (i|idk|no)\\b",
      "notWith": [
        4,
        12
      ]
    },
    {
      "id": 14,
      "video": 3,
      "q": "What functional group is found at the 5′ end of DNA?",
      "a": "A phosphate group.",
      "word": "PHOSPHATE",
      "clue": "The 5′ end has a ___ group",
      "keywords": [
        "phosphate|phosfate|phospahte|fosfate"
      ],
      "reject": "\\bnot (an? |the )?(phos|fos)",
      "notWith": [
        4,
        1
      ]
    },
    {
      "id": 15,
      "video": 4,
      "q": "What is the structure of Okazaki fragments?",
      "a": "Short pieces of new DNA on the lagging strand. Each one starts with its own RNA primer and has a 3′ end.",
      "word": "PIECES",
      "clue": "Okazaki fragments are short ___ of DNA on the lagging strand",
      "keywords": [
        "short|segment|section|piece|peice|bits|small|little|tiny|chunk|fragments of",
        "lagging|laging|dna|primer|nucleotide|short piece|short peice|small piece|short strand|short segment"
      ],
      "notWith": [
        16
      ],
      "reject": "^(?!.*\\b(short|small|not long)).*\\blong\\b|\\bnot short|^(?!.*lag).*\\bleading\\b|\\bends? of (the )?chromosome|^(?!.*\\bdna\\b).*\\bof (rna|protein)"
    },
    {
      "id": 16,
      "video": 4,
      "q": "What is the function of Okazaki fragments?",
      "a": "They let the lagging strand be copied. DNA can only be added to a 3′ end, so that strand has to be made in pieces.",
      "word": "LAGGING",
      "clue": "Okazaki fragments build the ___ strand",
      "keywords": [
        "lagging|laging|lagin|pieces|peices|piecemeal|piece by piece|small parts|small fragments|other strand|opposite strand|second strand|both strands|both directions|other direction|continuous|only add|only be added|only go on|3 prime end|3 end|3 to 5|5 to 3"
      ],
      "notWith": [
        15
      ],
      "reject": "^((they|it|to|used|helps?) )*(seal|glue|cut|break|join|connect|stop)s?\\b|^(?!.*lag).*\\bleading\\b"
    },
    {
      "id": 17,
      "video": 4,
      "q": "What are telomeres?",
      "a": "Caps at the ends of chromosomes, like the tips on shoelaces, made of the sequence TTAGGG repeated 100–1,000 times.",
      "word": "ENDS",
      "clue": "Telomeres are repeated sequences that cap the ___ of chromosomes",
      "keywords": [
        "end|endcap|cap|tip|ttaggg|repeat|repetit|nonsense|buffer|shoelace|protect"
      ],
      "notWith": [
        18
      ],
      "reject": "^(?!.*\\bby (an |the )?(enzyme|telomerase)).*\\benzymes?\\b"
    },
    {
      "id": 18,
      "video": 4,
      "q": "What would happen if telomeres were not present?",
      "a": "DNA gets a little shorter each time it is copied, so important genes would be worn away instead of the telomeres' nonsense sequence.",
      "word": "SHORTER",
      "clue": "Without telomeres, genes would be lost, because DNA gets ___ each time it is copied",
      "keywords": [
        "short|shrink|lose|losing|loose|loss|lost|erod|eros|worn|wear|cut|eaten|remov|delet|destroy|damag|disappear|gone|degrad|not be protected|wouldnt be protected|no protection|unprotected"
      ],
      "notWith": [
        17
      ],
      "reject": "\\b(not|wouldnt|wont|never|doesnt|dont)( (be|get|become|any))* (short|lose|losing|lost|erod|worn|wear|cut|remov|delet|destroy|damag)|\\b(nothing|no (dna|genes?))( (would|will|be|is|gets?))* (lost|erod|worn|cut|remov|damag)"
    },
    {
      "id": 19,
      "video": 4,
      "q": "Which cells have active telomerase?",
      "a": "Reproductive cells, so the offspring don't start life with shorter chromosomes. Cancer cells have it too.",
      "word": "CANCER",
      "clue": "Telomerase is active in reproductive cells and in ___ cells",
      "keywords": [
        "germ|reprodu|gamete|sperm|egg|sex cell|cancer|tumor|tumour"
      ],
      "reject": "\\b(not|non|except|besides|(all|every|every cell|all cells|everything) but)( for)?( the)? (cancer|tumor|reprodu|sex|germ|gamete|sperm|egg)"
    },
    {
      "id": 20,
      "video": 5,
      "q": "Can mistakes made during DNA replication be corrected?",
      "a": "Yes. DNA polymerase proofreads, nuclease cuts the mistake out, polymerase puts in the right nucleotides, and DNA ligase seals the gaps.",
      "word": "PROOFREADS",
      "clue": "Yes: DNA polymerase ___ its own work to catch mistakes",
      "keywords": [
        "yes|yea|yeah|yep|yup|ya|can|proof|repair|nuclease|fix|fixes|fixed|correct|most|usually|sometimes|of course"
      ],
      "reject": "^(no|nope|nah)\\b|^(?!(yes|yea|yeah|yep|yup|ya)\\b).*\\b(cant|cannot|can not|wont|never|impossible|dont think|idk|dont know)\\b(?! always)|^((they|mistakes|it) )?((are|is|do) )?(not|arent|dont)\\b",
      "notWith": [
        8,
        21
      ]
    },
    {
      "id": 21,
      "video": 5,
      "q": "Are mistakes made during DNA replication always corrected?",
      "a": "No. Most mistakes are corrected, but not 100% of them.",
      "word": "MOST",
      "clue": "No: ___ mistakes are corrected, but not all of them",
      "keywords": [
        "no|nope|nah|not|arent|isnt|most|mostly|usually|some|sometimes|almost|nearly|once in a while"
      ],
      "reject": "\\bno (idea|clue)\\b|\\bnot sure\\b|\\b(dont|not) know\\b|\\bidk\\b|^(no )?(they )?((are|get) )?never\\b|^(none|nothing)\\b|^(yes|yeah|yep)\\b(?!.*\\b(not|most|mostly|usually|almost)\\b)|^(?!.*\\b(not|no|nope|nah|never|arent|isnt|almost|nearly)\\b).*\\balways\\b",
      "notWith": [
        22
      ]
    },
    {
      "id": 22,
      "video": 5,
      "q": "What is the significance of mistakes made during DNA replication that are left uncorrected?",
      "a": "They become mutations. Mutations create the alleles of our genes, which is the genetic variation natural selection works on.",
      "word": "MUTATIONS",
      "clue": "Replication mistakes left uncorrected are called ___",
      "keywords": [
        "mutat|mutai|muati|variation|variab|variety|variaton|allele|alelle|evol|diversity|natural selection|adapt|change|different version"
      ],
      "notWith": [
        21
      ],
      "reject": "\\b(no|not|dont|doesnt|never|prevents?|stops?|less|decreases?|reduces?)( (cause|become|lead|to|any|genetic|make|create|new))* (mutat|variat|variab|variety|evol|allel|divers|chang)"
    },
    {
      "id": 23,
      "video": 3,
      "q": "What is the function of primase?",
      "a": "It makes the RNA primer. The primer's free 3′ OH gives DNA polymerase a place to start adding nucleotides.",
      "word": "PRIMER",
      "clue": "Primase makes a short RNA ___",
      "keywords": [
        "primer|primmer|place to start|starting p|free oh|free 3|short rna|piece of rna|rna nucleotide|puts rna"
      ],
      "notWith": [
        8,
        12
      ],
      "reject": "\\b(remov\\w*|replac\\w*|cuts?( out)?|takes? (off|away|out)|gets? rid of|unzips?) (\\w+ ){0,2}prim|^(?!.*\\b(make|makes|creat\\w*|lays?|places?|puts?)\\b).*\\bto (the )?(end of )?(the|an?) (rna )?primer|^(?!.*(primer|\\boh\\b|hydrox)).*\\b(3|three|5|five) prime\\b"
    }
  ],
  "facts": [
    "Watson and Crick built their DNA model in 1953, based on Rosalind Franklin's X-ray work.",
    "A large purine (A or G) always pairs with a small pyrimidine (T or C), which keeps the double helix evenly spaced.",
    "Hydrogen bonds between the bases hold the two strands together.",
    "Replication starts at origins of replication. Bacteria copy a circular DNA; eukaryotes copy linear chromosomes with many origins.",
    "The template strand is read 3′ → 5′, while the new strand grows 5′ → 3′.",
    "The leading strand is made in one direction toward the replication fork; the lagging strand is made in pieces.",
    "Telomerase is the enzyme that makes telomeres.",
    "Telomeres getting too short stops the cell cycle. Overactive telomerase lets cancer cells keep dividing.",
    "DNA ligase seals the gaps between pieces of DNA."
  ]
});
