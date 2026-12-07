// Practice Exam 4 (chapters 14-17). Format: data/SCHEMA.md, "Practice exams".
// The questions follow the practice exam in our own words; right answers match its key. Ids are the exam's question
// numbers. 33, 34 and 39 (restriction enzymes, PCR) are left out: the key marks them as not covered.
window.registerExam({
  num: 4,
  title: "Practice Exam 4",
  short: "Exam 4",
  unit: "Ch",
  scope: "Chapters 14-17",
  note: "Answers match the exam's key.",
  figures: {
    pedigree: `<svg viewBox="0 0 460 232" role="img" aria-label="Pedigree. Generation one: father I-1, unshaded, ww, and mother I-2, shaded, Ww. Their children: II-2, II-3 and II-4 are shaded; II-6, II-7 and II-8 are not. II-4 and his unshaded wife II-5 have three children; one is shaded." font-family="ui-monospace, Menlo, monospace" font-size="14" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M152 32H268M210 32V78M60 78H400M60 78V100M120 78V100M180 78V100M300 78V100M350 78V100M400 78V100M191 111H229M210 111V164M150 164H270M150 164V184M210 164V184M270 164V184"/>
      <g fill="currentColor"><circle cx="279" cy="32" r="11"/><path d="M49 100h22v22H49zM169 100h22v22h-22zM259 184h22v22h-22z"/><circle cx="120" cy="111" r="11"/></g>
      <path d="M130 21h22v22h-22zM289 100h22v22h-22zM339 100h22v22h-22zM389 100h22v22h-22zM199 184h22v22h-22z"/>
      <circle cx="240" cy="111" r="11"/><circle cx="150" cy="195" r="11"/>
      <path d="M161 92h38v54h-38z" stroke-dasharray="5 4" style="stroke:var(--accent-2)"/>
      <g fill="currentColor" stroke="none" text-anchor="middle"><text x="141" y="14">1</text><text x="279" y="14">2</text><text x="141" y="60">ww</text><text x="279" y="60">Ww</text>
        <text x="60" y="140">2</text><text x="120" y="140">3</text><text x="180" y="140">4</text><text x="240" y="140">5</text><text x="300" y="140">6</text><text x="350" y="140">7</text><text x="400" y="140">8</text>
        <text x="20" y="37">I</text><text x="20" y="116">II</text></g>
    </svg>`
  },
  questions: [
    {
      id: 2, from: 13,
      q: "What three things in sexual reproduction add genetic variation to a species?",
      a: "Independent assortment of chromosomes, crossing over, and random fertilization. Each one mixes genes in a new way.",
      right: "Independent assortment, random fertilization and crossing over all add variation",
      wrong: ["Only independent assortment of chromosomes", "Only random fertilization", "Only crossing over", "Independent assortment and random fertilization, but not crossing over"],
      word: "RANDOM", clue: "Independent assortment, crossing over and ___ fertilization",
      keywords: ["assort", "cross", "fertili|sperm"], reject: "\\b(not|no|without|except) cross"
    },
    {
      id: 3, from: 14,
      q: "Both parents of an affected child are healthy, but each has relatives with the same disorder. How is the disorder inherited?",
      a: "It is recessive. Both parents are carriers: they have one copy of the allele without showing it, and the child got both copies.",
      right: "It is recessive", wrong: ["It is incompletely dominant", "It is dominant", "It is a new mutation", "It comes only from the mother"],
      word: "RECESSIVE", clue: "Healthy parents, affected child: the disorder is ___",
      keywords: ["recessive"], reject: "\\bnot (a )?recessive"
    },
    {
      id: 4, from: 14,
      q: "Tall is dominant to short. A heterozygous tall plant is crossed with a homozygous tall plant. What is the chance of a short offspring?",
      a: "0. Every offspring gets a dominant allele from the homozygous parent, so they are all tall.",
      right: "0", wrong: ["1/6", "1/2", "1/4", "1"],
      word: "ZERO", clue: "Tt × TT: the chance of a short plant is ___",
      keywords: ["0|zero|none|impossible|no chance|all tall"], rejectRaw: "\\.\\d*[1-9]"
    },
    {
      id: 5, from: 17,
      q: "Does every type of cell in an organism transcribe and translate every gene in the genome?",
      ask: "Which statement about genes is NOT correct?",
      a: "Each cell type reads only some of its genes. A gene is read only when the cell needs the protein it codes for.",
      right: "Each type of cell transcribes and translates every gene in the genome",
      wrong: ["The sperm and the egg both give genes to the fertilized egg", "Many genes hold the information for making enzymes and other proteins", "Genes are segments of DNA", "Mutations, which are changes in the DNA, can cause genetic differences"],
      word: "SOME", clue: "Each cell type reads only ___ of its genes",
      keywords: ["no|not|some|only|dont|doesnt|false"], reject: "^\\s*(yes|true)\\b|\\b(not sure|no idea|no clue|dont know)\\b"
    },
    {
      id: 6, from: 14,
      q: "What does it mean if a disease is multifactorial?",
      a: "Both genes and the environment contribute to the disease.",
      right: "Both genes and the environment contribute to it",
      wrong: ["It has many different symptoms", "It affects a large number of people", "It tends to skip a generation", "It is caused by a gene with many alleles"],
      word: "ENVIRONMENT", clue: "Multifactorial: genes and the ___ both play a part",
      keywords: ["gene|hered|inherit", "environment|lifestyle|surrounding"]
    },
    {
      id: 7, from: 15,
      q: "In cats, black and orange are X-linked alleles, and a female with one of each is tortoiseshell. What offspring do a black female and an orange male have?",
      a: "Tortoiseshell daughters (a black X from mom, an orange X from dad) and black sons (their only X comes from mom).",
      right: "Tortoiseshell females and black males",
      wrong: ["Tortoiseshell females and tortoiseshell males", "Black females and orange males", "Orange females and orange males", "Orange females and black males"],
      word: "BLACK", clue: "Sons get their only X from mom, so every son is ___",
      keywords: ["tort", "black"],
      reject: "\\b(tort\\w*|orange) (males?|sons?|boys?)\\b|\\b(males?|sons?|boys?) (are |will be |is )?(all )?(tort|orange)|\\b(black|orange) (females?|daughters?|girls?)\\b|\\b(females?|daughters?|girls?) (are |will be |is )?(all )?(black|orange)"
    },
    {
      id: 8, from: 14,
      q: "What is a Punnett square used for?",
      a: "Predicting the offspring of a cross when you know the parents' genotypes. It tracks every possible combination of egg and sperm.",
      right: "Predicting the results of a cross between parents with known genotypes",
      wrong: ["Working out the DNA sequence of a gene", "Finding the locus where a gene's alleles can vary", "Testing whether a dominant allele is present", "More than one of the other answers"],
      word: "PREDICT", clue: "A Punnett square helps you ___ the offspring of a cross",
      keywords: ["predict|ratio|probab|chance|possib|combin|figure|find|show|determin|outcome|likel|percent", "offspring|cross|child|kid|bab|genotype|phenotype|gamete|egg|trait"]
    },
    {
      id: 10, from: 14,
      q: "What was the most important thing Mendel concluded from his pea plants about how traits are inherited?",
      a: "Traits are inherited as separate units, which we now call genes. They don't blend: his hybrids looked like one parent, not a mix.",
      right: "Traits are inherited as separate units and don't blend",
      wrong: ["Garden peas have a lot of genetic variation", "Recessive genes are more common than dominant ones in the F1", "Genes are made of DNA", "Being homozygous for many recessive traits is a disadvantage"],
      word: "BLEND", clue: "Mendel: traits are inherited as separate units and do not ___",
      keywords: ["unit|factor|discrete|separate|particle|not blend|dont blend|do not blend|doesnt blend|no blend|never blend|without blend|not a blend|not mix|dont mix|do not mix|not a mix"]
    },
    {
      id: 11, from: 13,
      q: "How do the two chromosomes of a homologous pair differ from each other?",
      a: "In their exact DNA sequence. They carry the same genes in the same places, but can have different versions (alleles) of them.",
      right: "In their exact DNA sequence",
      wrong: ["In their length", "In which genes they carry and where those genes are", "In their staining patterns", "In the position of their centromere"],
      word: "SEQUENCE", clue: "Homologous chromosomes differ in their exact DNA ___",
      keywords: ["sequence|allele|version"]
    },
    {
      id: 12, from: 14,
      q: "What does the law of segregation say happens to the two alleles for a trait?",
      ask: "Which statement about the law of segregation is FALSE?",
      a: "The two alleles separate into different gametes, because homologous chromosomes separate in meiosis. The law can't tell you how many chromosomes a plant has.",
      right: "It is a way to find out how many chromosomes a plant has",
      wrong: ["It says the two alleles for a trait go into different gametes", "It is explained by homologous chromosomes separating in meiosis", "It explains the 3:1 ratio in the F2 of Mendel's monohybrid crosses", "It helps predict how likely some genetic diseases are to be passed on in a family"],
      word: "GAMETES", clue: "Segregation: the two alleles go into different ___",
      keywords: ["separat|segregat|split|different|apart|one", "gamete|egg|sperm|meiosis|sex cell"]
    },
    {
      id: 13, from: 15,
      q: "Color blindness is X-linked recessive (Xᴺ = normal, Xⁿ = color-blind). Two parents with normal vision have a color-blind son. What are the parents' genotypes?",
      a: "Mom is XᴺXⁿ (a carrier) and dad is XᴺY. A son gets his only X from his mother, so she must carry the color-blind allele.",
      right: "XᴺXⁿ and XᴺY", wrong: ["XⁿXⁿ and XⁿY", "XⁿXⁿ and XᴺY", "XᴺXᴺ and XⁿY", "XᴺXᴺ and XᴺY"],
      word: "CARRIER", clue: "Mom sees normally but has a color-blind son, so she is a ___",
      keywords: ["carrier|heterozyg|xnxn|xn xn|x n x n|xcxc|xc xc"],
      reject: "\\b(dad|father|man|male) (is |must be )?(a |the )?(carrier|heterozyg)",
      rejectRaw: "X[\\s^]*[nc][\\s^]*Y|^(?!.*(X[\\s^]*N[\\s^]*X[\\s^]*n|X[\\s^]*n[\\s^]*X[\\s^]*N|X[\\s^]*C[\\s^]*X[\\s^]*c|X[\\s^]*c[\\s^]*X[\\s^]*C|[Cc]arrier|[Hh]eterozyg)).*X[\\s^]*[NnCc][\\s^]*X"
    },
    {
      id: 14, from: 14,
      q: "Hydrangeas with the same genotype grow in one garden, but some bloom blue and others pink. Why?",
      a: "The environment. They have the same genes, but the soil's pH changes how the flower color is expressed.",
      right: "Environmental factors, such as soil pH",
      wrong: ["The blue allele is completely dominant", "The alleles are codominant", "A mutation happened", "The gene has multiple alleles"],
      word: "SOIL", clue: "Same genotype, but the pH of the ___ changes the flower color",
      keywords: ["environment|soil|acid"]
    },
    {
      id: 15, from: 14,
      q: "You cross an organism that shows a dominant phenotype, but has an unknown genotype, with a homozygous recessive one. What is this cross called?",
      a: "A testcross. If any offspring look recessive, the unknown parent is heterozygous.",
      right: "A testcross", wrong: ["A self-cross", "A hybrid cross", "An F1 cross", "A dihybrid cross"],
      word: "TESTCROSS", clue: "Unknown dominant × homozygous recessive is a ___",
      keywords: ["testcross|test cross"]
    },
    {
      id: 20, from: 14,
      q: "Homozygous purple pea plants crossed with homozygous white ones have only purple offspring. What does this show?",
      a: "Dominance. Every offspring is Pp, and one purple allele is enough to make the flowers purple.",
      right: "Dominance", wrong: ["The blending model of inheritance", "True-breeding", "A dihybrid cross", "Mistakes that Mendel made"],
      word: "DOMINANCE", clue: "Purple × white gives all purple, which shows ___",
      keywords: ["dominan"], reject: "incomplete|co ?dominan|white (is|was) dominan|purple (is|was) (not dominan|recessive)"
    },
    {
      id: 21, from: 14,
      q: "A mother with type A blood has a type O daughter and a type B son. What is the son's genotype?",
      a: "Iᴮi. He is type B, so he has Iᴮ, which came from his father. His mother must be Iᴬi, so she gave him i.",
      right: "Iᴮi", wrong: ["IᴮIᴮ", "IᴬIᴬ", "ii", "IᴬIᴮ"],
      word: "FATHER", clue: "The son got i from his mother and Iᴮ from his ___",
      keywords: ["ibi|ib i|bi|bo|ibio|b and i|b and o|heterozyg"],
      reject: "^(?!.*(\\b(ibi|ib i|bi|bo|ibio)\\b|\\bb and [io]\\b|heterozyg)).*|\\b(ib ?ib|bb) or\\b|\\bor (ib ?ib|bb|ia ?ib|ab)\\b"
    },
    {
      id: 22, from: 14,
      q: "A mother with type A blood has a type O daughter and a type B son. What is the mother's genotype?",
      a: "Iᴬi. Her daughter is type O (ii), so one i had to come from her.",
      right: "Iᴬi", wrong: ["IᴬIᴬ", "IᴬIᴮ", "ii"],
      word: "DAUGHTER", clue: "Mom must carry an i, because she gave one to her type O ___",
      keywords: ["iai|ia i|ai|ao|iaio|a and i|a and o|heterozyg"],
      reject: "^(?!.*(\\b(iai|ia i|ai|ao|iaio)\\b|\\ba and [io]\\b|heterozyg)).*|\\b(ia ?ia|aa) or\\b|\\bor (ia ?ia|aa|ia ?ib|ab)\\b"
    },
    {
      id: 23, from: 14,
      q: "A mother with type A blood has a type O daughter and a type B son. What blood type could the father have?",
      a: "Type B (Iᴮi). He gave Iᴮ to his son and i to his type O daughter. If he were AB, he would have no i to give.",
      right: "Type B", wrong: ["Type A", "Type O", "Type AB"],
      word: "BOTH", clue: "Dad must carry ___ Iᴮ (for his son) and i (for his daughter)",
      keywords: ["b|ibi"], reject: "^(?!.*\\b(b|bo|bi|ibi|ib i)\\b).*|\\b(a|o|ab) (or|and) b\\b|\\bb (or|and) (type )?(a|o|ab)\\b"
    },
    {
      id: 26, from: 14, fig: "pedigree",
      q: "In this pedigree for a dominant trait (W), II-4 is shaded. His father is ww and his mother is Ww. What is II-4's genotype? (Capital letters count.)",
      a: "Ww. He shows the dominant trait, so he has a W. His father is ww, so he also got a w.",
      right: "Ww", wrong: ["WW", "ww", "WW or ww", "ww or Ww"],
      word: "FATHER", clue: "II-4 has a W, and got a w from his ___",
      keywords: ["ww|heterozyg"], reject: "\\bor\\b", rejectRaw: "^(?!.*(Ww|wW|[Hh]eterozyg)).*"
    },
    {
      id: 27, from: 15,
      q: "What creates new combinations of linked genes?",
      a: "Crossing over, when homologous chromosomes swap pieces in meiosis. Linked genes are on the same chromosome, so they don't assort independently.",
      right: "Crossing over",
      wrong: ["Nondisjunction", "Independent assortment", "The mixing of sperm and egg", "Both nondisjunction and independent assortment"],
      word: "CROSSING", clue: "Linked genes get new combinations from ___ over",
      keywords: ["crossing|cross over|crossover|crossed over|recombin"]
    },
    {
      id: 28, from: 15,
      q: "Which of these does every human male get from his mother: an X chromosome, a Y chromosome, mitochondrial DNA?",
      a: "An X chromosome and mitochondrial DNA. Mitochondria come from the egg, and the Y comes from the father.",
      right: "An X chromosome and mitochondrial DNA, but not a Y",
      wrong: ["Only mitochondrial DNA", "Only an X chromosome", "Only a Y chromosome", "An X chromosome, a Y chromosome and mitochondrial DNA"],
      word: "EGG", clue: "Mitochondrial DNA comes from mom, because mitochondria come from the ___",
      keywords: ["x", "mitochon|mtdna|mt dna|mdna"],
      reject: "^(?!.*\\b(not|no|except|isnt|father|dad|without)\\b).*\\by\\b|\\ball (three|3|of)\\b"
    },
    {
      id: 29, from: 14,
      q: "Huntington's disease is dominant. One parent inherited a single disease allele from their father, and the other parent has none. What is the chance their child has the disease?",
      a: "1/2. The affected parent is heterozygous, so half of their gametes carry the allele, and one copy is enough.",
      right: "1/2", wrong: ["3/4", "0", "1/4", "1"],
      word: "HALF", clue: "Hh × hh: ___ of the children are expected to have the disease",
      keywords: ["1 2|half|50|fifty|one in two|1 in 2|1 out of 2|one out of two|0 5|2 4"], reject: "\\b1 2\\d|\\b(25|75|100)\\b"
    },
    {
      id: 30, from: 14,
      q: "In males, the baldness allele (Hᵇ) is dominant over the non-bald allele (Hⁿ). Two HⁿHᵇ parents have a son. What is the chance he goes bald?",
      a: "75%. HⁿHᵇ × HⁿHᵇ gives a 3:1 ratio, and a son with even one Hᵇ goes bald.",
      right: "75%", wrong: ["25%", "33%", "50%", "0%"],
      word: "THREE", clue: "HⁿHᵇ × HⁿHᵇ: ___ out of 4 sons are expected to go bald",
      keywords: ["75|3 4|three fourth|three quarter|3 out of 4|three out of four|3 in 4|three in four|seventy five"], reject: "\\b(25|50|33)\\b"
    },
    {
      id: 31, from: 14,
      q: "What is the physical appearance of a character (how the organism looks) called?",
      a: "The phenotype, like purple flowers. The genotype is the genes behind it.",
      right: "The phenotype", wrong: ["The genotype", "An allele", "A trait", "A gene"],
      word: "PHENOTYPE", clue: "Purple flowers are a ___; PP and Pp are genotypes",
      keywords: ["phenotyp"]
    },
    {
      id: 32, from: 14,
      q: "What are different forms of the same gene called?",
      a: "Alleles, like the purple and white versions of the flower-color gene.",
      right: "Alleles", wrong: ["Traits", "Phenotypes", "Genotypes", "None of the other answers"],
      word: "ALLELES", clue: "Different versions of one gene are ___",
      keywords: ["allele"]
    },
    {
      id: 35, from: 16,
      q: "What do you end up with when one DNA molecule is replicated, and what is that pattern of copying called?",
      ask: "What does replication of one DNA molecule do?",
      a: "Two DNA molecules. Copying is semi-conservative: each new molecule has one old strand and one new strand.",
      right: "It is semi-conservative and makes two DNA molecules",
      wrong: ["It makes RNA molecules", "It makes so much extra DNA that the nucleus divides five times", "It is too complex to describe"],
      word: "STRAND", clue: "Semi-conservative: each new DNA has one old ___ and one new one",
      keywords: ["semi"], reject: "\\brna\\b"
    },
    {
      id: 36, from: 17,
      q: "What type of molecule is made when DNA is transcribed?",
      ask: "All of these are transcribed directly from DNA EXCEPT:",
      a: "Only RNA is transcribed from DNA: mRNA, tRNA, rRNA, and the exons in it. Lipids are not RNA.",
      right: "Lipids", wrong: ["Exons", "rRNA", "tRNA", "mRNA"],
      word: "RNA", clue: "Transcription copies DNA into ___",
      keywords: ["rna"]
    },
    {
      id: 37, from: 17,
      q: "In the genetic code, what does each group of three mRNA nucleotides stand for?",
      ask: "Which of these is true of the genetic code?",
      a: "One amino acid. The code is a dictionary from mRNA to amino acids, and it is nearly the same in all living things.",
      right: "All of the other answers are true",
      wrong: ["It is almost universal among living things", "Each nucleotide triplet stands for a certain amino acid", "It is a dictionary from mRNA sequences to amino acid sequences"],
      word: "AMINO", clue: "Each group of three nucleotides stands for one ___ acid",
      keywords: ["amino"]
    },
    {
      id: 38, from: 17,
      q: "Translation is basically the same thing as what?",
      a: "Protein synthesis. Ribosomes read the mRNA and string amino acids together.",
      right: "Protein synthesis", wrong: ["Transcription", "Ribosomes", "DNA and its structural proteins", "Transfer RNA"],
      word: "PROTEIN", clue: "Translation is also called ___ synthesis",
      keywords: ["protein"], reject: "\\bdna and\\b|structural"
    },
    {
      id: 40, from: 14,
      q: "How are DNA, genes and chromosomes related?",
      a: "Genes are sections of DNA, and one chromosome carries hundreds of genes or more.",
      right: "Most chromosomes carry hundreds of genes, and genes are made of DNA",
      wrong: ["Most chromosomes carry hundreds of genes, and genes are made of protein", "A gene carries hundreds of chromosomes, which are made of DNA", "Genes are made of DNA but have nothing to do with chromosomes", "A gene carries hundreds of chromosomes, which are made of protein"],
      word: "SECTIONS", clue: "Genes are ___ of the DNA in a chromosome",
      keywords: ["gene", "dna", "chromosome", "section|segment|part|piece|made|contain|carr|hold|have|has|on|in|locat|up"],
      reject: "\\bgenes? (contain|hold|have|has|carr)\\w* (many |hundreds of |lots of )?chromosomes|of protein|nothing to do|no relation|not related"
    }
  ]
});
