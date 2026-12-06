// Chapter 15 concept check — answers taken only from the Chapter 15 lecture slides and slide notes.
window.registerChapter({
  "num": 15,
  "title": "The Chromosomal Basis of Inheritance",
  "source": "Answers from the Chapter 15 lecture slides and slide notes (no transcripts were provided for this chapter).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What are sex-linked genes?",
      "a": "Genes located on either sex chromosome (the X or the Y).",
      "word": "SEX",
      "clue": "These genes sit on the X or Y, the ___ chromosomes",
      "keywords": [
        "sex chromosome|x chromosome|y chromosome|x or y|x or the y|x and y"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "What type of inheritance pattern is observed for sex-linked genes?",
      "a": "For a recessive X-linked trait, a female needs two copies but a male needs only one, so X-linked recessive disorders are much more common in males.",
      "word": "MALES",
      "clue": "X-linked recessive disorders are much more common in ___",
      "keywords": [
        "male|men|boy|hemizyg"
      ],
      "reject": "^(?!.*\\b(males?|men|boys?)\\b).*\\b(females?|women|girls?)\\b|more (common |often |likely )?in (females|women|girls)|\\b(females|women|girls) (are |get it |have it )?more (common|often|likely|affected)"
    },
    {
      "id": 3,
      "video": 1,
      "q": "A normal-vision male (XᴺY) has children with a color-blind female (XⁿXⁿ). What % of all the children are color-blind?",
      "a": "50%. Every son gets mom's Xⁿ and is color-blind; no daughter is, so half of all children are.",
      "word": "FIFTY",
      "clue": "Normal male × color-blind female: ___ percent of all children are color-blind",
      "keywords": [
        "50|fifty|half"
      ],
      "notWith": [
        4,
        5
      ]
    },
    {
      "id": 4,
      "video": 1,
      "q": "In that same cross (normal-vision male × color-blind female), what % of the daughters are color-blind?",
      "a": "0%. Every daughter gets dad's normal X, so she is a carrier (XᴺXⁿ) with normal vision.",
      "word": "ZERO",
      "clue": "Normal male × color-blind female: ___ percent of daughters are color-blind",
      "keywords": [
        "0|zero|none|no|not|carrier"
      ],
      "reject": "\\b(50|100|fifty|hundred|half)\\b"
    },
    {
      "id": 5,
      "video": 1,
      "q": "In that same cross (normal-vision male × color-blind female), what % of the sons are color-blind?",
      "a": "100%. Every son gets mom's Xⁿ and dad's Y (XⁿY), so all sons are color-blind.",
      "word": "HUNDRED",
      "clue": "Normal male × color-blind female: one ___ percent of sons are color-blind",
      "keywords": [
        "100|hundred|all"
      ],
      "reject": "\\b(50|fifty|half|zero|none)\\b|^0"
    },
    {
      "id": 6,
      "video": 2,
      "q": "What process is responsible for generating gametes with new combinations of linked genes?",
      "a": "Crossing over of homologous chromosomes during meiosis.",
      "word": "CROSSING",
      "clue": "New combinations of linked genes come from ___ over",
      "keywords": [
        "cross"
      ],
      "notWith": [
        8
      ]
    },
    {
      "id": 7,
      "video": 2,
      "q": "What is genetic linkage?",
      "a": "Genes located near each other on the same chromosome tend to be inherited together.",
      "word": "TOGETHER",
      "clue": "Linked genes on the same chromosome tend to be inherited ___",
      "keywords": [
        "same chromosome|together|near each other|close to each other"
      ],
      "notWith": [
        8
      ]
    },
    {
      "id": 8,
      "video": 2,
      "q": "What effect does genetic linkage have on independent assortment of alleles?",
      "a": "Linked genes do not assort independently; they mostly stay in their parental combinations unless crossing over makes recombinants.",
      "word": "PARENTAL",
      "clue": "Linked genes mostly stay in their ___ combinations",
      "keywords": [
        "not|dont|doesnt|cant|prevent|reduce|less|block|stop|together|parental"
      ],
      "also": [
        "TOGETHER"
      ],
      "notWith": [
        7,
        6
      ],
      "reject": "\\bno effect\\b|\\b(does not|doesnt|dont|do not) (affect|change|effect)\\b"
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is genetic mapping?",
      "a": "Using recombination frequencies to figure out the distances between genes on a chromosome (1 map unit = 1% recombination).",
      "word": "DISTANCE",
      "clue": "Genetic mapping uses recombination to find the ___ between genes",
      "keywords": [
        "recombination|crossing|crossover|map unit|centimorgan",
        "distance|position|order|location|map unit|apart"
      ],
      "notWith": [
        10
      ]
    },
    {
      "id": 10,
      "video": 2,
      "q": "How is the frequency of recombination related to the position of genes on a chromosome?",
      "a": "The farther apart two genes are, the more likely a crossover happens between them, so the higher the recombination frequency.",
      "word": "FARTHER",
      "clue": "The ___ apart two genes are, the higher their recombination frequency",
      "keywords": [
        "far|apart|distance",
        "high|more|great|increase|likely"
      ],
      "reject": "\\b(closer|nearer) (together )?(the |means |has |have |gives )?(higher|more|greater)\\b|\\b(far|farther|further) apart (the |means |has |have |gives )?(lower|less|fewer|smaller)\\b",
      "notWith": [
        9
      ]
    },
    {
      "id": 11,
      "video": 3,
      "q": "What is nondisjunction?",
      "a": "When chromosomes don't separate normally during meiosis, so one gamete gets two copies of a chromosome and another gets none.",
      "word": "SEPARATE",
      "clue": "Nondisjunction: chromosomes fail to ___ during meiosis",
      "keywords": [
        "separat|split|apart",
        "not|dont|doesnt|didnt|fail|improper|incorrect|wrong|error|abnormal|uneven|unequal"
      ],
      "notWith": [
        13
      ]
    },
    {
      "id": 12,
      "video": 3,
      "q": "What types of disorders can arise from nondisjunction?",
      "a": "Aneuploid conditions (wrong chromosome number), like Down syndrome (trisomy 21), Klinefelter (XXY), and Turner (X0).",
      "word": "ANEUPLOIDY",
      "clue": "Wrong chromosome number from nondisjunction is called ___",
      "keywords": [
        "aneuploid|down|trisomy|klinefelter|turner|monosomy|chromosome number"
      ]
    },
    {
      "id": 13,
      "video": 3,
      "q": "If nondisjunction happens at Anaphase II of meiosis, what goes wrong and what gametes are made?",
      "a": "One pair of sister chromatids doesn't separate, so one gamete gets an extra copy (n+1), one gets none (n−1), and the other two are normal (n).",
      "word": "CHROMATIDS",
      "clue": "In meiosis II nondisjunction, sister ___ fail to separate",
      "keywords": [
        "chromatid",
        "extra|n+1|n + 1|two copies|2 copies|normal"
      ],
      "notWith": [
        11
      ]
    }
  ],
  "facts": [
    "Morgan used fruit flies: many offspring, a new generation every two weeks, and only four pairs of chromosomes.",
    "Morgan's white-eyed flies showed up only in males in the F2, so he placed the eye-color gene on the X chromosome.",
    "Wild type is the common phenotype in the population; a mutant phenotype is the less common alternative.",
    "The SRY gene on the Y chromosome directs development of male features.",
    "In female mammals one X is randomly inactivated and condenses into a Barr body, so heterozygous females are mosaics.",
    "One map unit (centimorgan) equals a 1% recombination frequency; genes on different chromosomes show 50%.",
    "Chromosome breakage can cause a deletion, duplication, inversion, or translocation.",
    "Turner syndrome (X0) is the only known viable monosomy in humans.",
    "Organelle genes (mitochondria, chloroplasts) are inherited from the mother because the zygote's cytoplasm comes from the egg."
  ]
});
