// Chapter 15 concept check — answers taken from the lecture transcripts (videos 1-3).
window.registerChapter({
  "num": 15,
  "title": "The Chromosomal Basis of Inheritance",
  "source": "Answers from the Chapter 15 lecture transcripts (all three videos).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What are sex-linked genes?",
      "a": "Genes located on one of the sex chromosomes (the X or the Y).",
      "word": "SEX",
      "clue": "These genes sit on the X or Y, the ___ chromosomes",
      "keywords": [
        "sex chrom|sex crom|x chrom|y chrom|x crom|chromosome x|x or y|x or the y|x and y|x and the y|on x|on the x|on the y|as the genes that control sex"
      ],
      "reject": "\\bnon ?sex|\\bnot (located |found |linked )?(on|to) (the |a |any )?(sex|x|y)\\b"
    },
    {
      "id": 2,
      "video": 1,
      "q": "What type of inheritance pattern is observed for sex-linked genes?",
      "a": "Males are more likely to show recessive X-linked traits. A male needs only one copy, because his Y has no version of the gene. A female needs two.",
      "word": "MALES",
      "clue": "Recessive X-linked traits show up more often in ___",
      "keywords": [
        "male|men|boy|son|guys|girl|women|hemizyg"
      ],
      "reject": "^(?!.*\\b(males?|men|boys?|sons?|guys|less|need two|need 2|two copies|2 copies)\\b).*(\\b(females?|women|girls?)\\b|mendel)|\\bmore (common |often |likely )?(in|for) (the )?(females|women|girls)|\\bless (common |often |likely )?(in|for) (the )?(males|men|boys)|\\b(females|women|girls|daughters) (are |get |have |show |inherit |it |the |trait )*(more|most)\\b|\\b(males|men|boys|sons) (are |get |have |show |inherit |it |the |trait )*less\\b(?! x)|\\b(males|men|boys|sons) need (two|2)\\b|^(?!.*\\b(more|less|not)\\b).*\\b(equal|equally|same)\\b|\\b(father|dad) to son"
    },
    {
      "id": 3,
      "video": 1,
      "q": "A normal-vision male (XᴺY) has children with a color-blind female (XⁿXⁿ). What % of all the children are color-blind?",
      "a": "50%. Every son gets mom's Xⁿ and is color-blind; no daughter is, so half of all children are.",
      "word": "FIFTY",
      "clue": "Normal male × color-blind female: ___ percent of all children are color-blind",
      "keywords": [
        "50|fifty|half|1/2|2/4|2 out of 4|1 out of 2"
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
        "0|zero|none|no|not|carrier|carier|carry|normal"
      ],
      "reject": "\\b(50|fifty|half|25|75)\\b|\\b0 5\\b|\\b(100|hundred)\\b(?! (percent |of |the |them |daughters |girls |are |will |be |just |only |have )*(carrier|normal|not ))|(not sure|no idea|no clue|dont know|do not know)$"
    },
    {
      "id": 5,
      "video": 1,
      "q": "In that same cross (normal-vision male × color-blind female), what % of the sons are color-blind?",
      "a": "100%. Every son gets his only X from mom (XⁿY), so all sons are color-blind.",
      "word": "HUNDRED",
      "clue": "Normal male × color-blind female: one ___ percent of sons are color-blind",
      "keywords": [
        "100|hundred|hunder|all|every"
      ],
      "reject": "^(0|50|fifty|half|zero|none)\\b|\\b(50|fifty|half|not|none) (percent )?(of |at )?all\\b|\\b(all|100|hundred|every) (percent |of |the |them |sons? |boys? |are |is |have |has |will |be )*(normal|carrier)"
    },
    {
      "id": 6,
      "video": 2,
      "q": "What process is responsible for generating gametes with new combinations of linked genes?",
      "a": "Crossing over between homologous chromosomes, in prophase I of meiosis.",
      "word": "CROSSING",
      "clue": "New combinations of linked genes come from ___ over",
      "keywords": [
        "cross|corss|recombin|exchang|swap"
      ],
      "notWith": [
        8,
        10
      ],
      "reject": "\\b(test|dihybrid|monohybrid) ?cross|\\bswap\\w* (places|sides)"
    },
    {
      "id": 7,
      "video": 2,
      "q": "What is genetic linkage?",
      "a": "Genes are physically connected because they are on the same chromosome, so they tend to be inherited together.",
      "word": "TOGETHER",
      "clue": "Linked genes on the same chromosome tend to be inherited ___",
      "keywords": [
        "same chrom|same crom|same physical chrom|one chromosome|together|physically connect|physically link|near each other|close to each other|connected|attached to each"
      ],
      "notWith": [
        8
      ],
      "reject": "\\b(not|arent|never|dont) (be |get |located |found |inherited |passed |physically |on |the |stay )*(together|same|connected)\\b|^(?!.*\\bsame\\b).*\\b(different|separate) chrom"
    },
    {
      "id": 8,
      "video": 2,
      "q": "What effect does genetic linkage have on independent assortment of alleles?",
      "a": "It decreases it. Linked genes can't assort independently, so offspring mostly get the parental combinations unless crossing over separates them.",
      "word": "PARENTAL",
      "clue": "Linked genes mostly stay in their ___ combinations",
      "keywords": [
        "not|dont|doesnt|cant|cannot|wont|arent|isnt|no independent|no longer|prevent|reduce|less|lower|limit|decreas|decres|block|stop|together|parental"
      ],
      "also": [
        "TOGETHER"
      ],
      "notWith": [
        7,
        6
      ],
      "reject": "(not sure|no idea|no clue|dont know|do not know)$|^nothing|\\bno (effect|affect|impact|change)\\b|\\b(not|doesnt|dont|isnt) (really )?(have |do )?(an |any |a )?(affect|effect|change|impact|matter|anything)|^(it |they |linkage |genetic |would |will )*(increas|rais)|\\b(increas|rais)\\w* (the |likelihood |chance |of )*independent|\\bmore independent|\\b(not|dont|arent) (get |be |inherited |stay |passed )*together\\b"
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is genetic mapping?",
      "a": "Finding where genes are on a chromosome by how often they recombine. The percent of recombinants equals how many map units apart they are.",
      "word": "DISTANCE",
      "clue": "Genetic mapping uses recombination to find the ___ between genes",
      "keywords": [
        "gene|loci|locus|recombin|crossing|crossover|map unit|centimorgan",
        "distance|position|order|location|locat|where gene|where the|where a|where each|where on|loci|locus|map unit|units apart|how far|far apart|further apart|how close"
      ],
      "notWith": [
        10
      ],
      "reject": "\\bwhere .*\\b(come|comes|came) from\\b|^(any |when |the |two )*genes? (that are |are )?(physically )?(locat|far)"
    },
    {
      "id": 10,
      "video": 2,
      "q": "How is the frequency of recombination related to the position of genes on a chromosome?",
      "a": "The farther apart two genes are, the more likely crossing over separates them, so the higher the recombination frequency. Close genes recombine less.",
      "word": "FARTHER",
      "clue": "The ___ apart two genes are, the higher their recombination frequency",
      "keywords": [
        "far|farther|apart|distan|further|clos|near",
        "high|more|great|increase|likely|low|lower|less|decreas|fewer|proportion|larg|small|rare|up|down"
      ],
      "reject": "\\b(clos|near)(?:(?!\\b(low|less(?! (fa|ap|di))|few|decreas|unlikely|rare|small|down)|far|furth).)*\\b(high|more(?! (cl|fa|ap|di))|great|increas|larg|up\\b)(?!(?:(?!than).)*far)(?!.*(stay|inherit|linked))|(\\bfar|furth|more apart|(great|larg|more)\\w*( the)? dist|distance incr)(?:(?!\\b(high|more(?! (cl|fa|ap|di))|great|increas|larg|up\\b)|clos|near).)*\\b(low|less(?! (fa|ap|di))|few|decreas|unlikely|rare|small|down)(?!(?:(?!than).)*clos)(?!.*(stay|inherit|linked))|^(?:(?!clos|near|far|furth|apart|dist|\\b(low|less(?! (fa|ap|di))|few|decreas|unlikely|rare|small|down)).)*\\b(high|more(?! (cl|fa|ap|di))|great|increas|larg|up\\b)(?:(?!far|furth|apart|dist|\\b(low|less(?! (fa|ap|di))|few|decreas|unlikely|rare|small|down)).)*\\b(clos|near)|^(?:(?!clos|near|far|furth|apart|dist|\\b(high|more(?! (cl|fa|ap|di))|great|increas|larg|up\\b)).)*\\b(low|less(?! (fa|ap|di))|few|decreas|unlikely|rare|small|down)(?:(?!clos|near|\\b(high|more(?! (cl|fa|ap|di))|great|increas|larg|up\\b)).)*(\\bfar|furth)|\\binvers",
      "notWith": [
        9
      ]
    },
    {
      "id": 11,
      "video": 3,
      "q": "What is nondisjunction?",
      "a": "When chromosomes don't separate correctly in meiosis, because the spindle attaches wrong. Some gametes end up with an extra chromosome and others are missing one.",
      "word": "SEPARATE",
      "clue": "Nondisjunction: chromosomes fail to ___ during meiosis",
      "keywords": [
        "separat|seperat|split|apart|divid|disjoin|attach|same cell|to one cell|one side|stay together",
        "not|dont|doesnt|didnt|cant|never|fail|improper|incorrect|wrong|error|abnormal|uneven|unequal|same cell|to one cell|one side|stay together"
      ],
      "notWith": [
        13
      ],
      "reject": "\\bgenes?\\b.*(same chrom|together)|^(?!.*(chrom|homolog)).*\\bcells? (does not|doesnt|dont|do not|fails to|fail to|not) (split|separat|divid)|\\b(part|piece|section|tip) of (a|one|the) chromosome"
    },
    {
      "id": 12,
      "video": 3,
      "q": "What types of disorders can arise from nondisjunction?",
      "a": "Disorders from a wrong number of chromosomes: Down syndrome (three copies of chromosome 21), Turner (only one X), Klinefelter (XXY), and triple X.",
      "word": "DOWN",
      "clue": "Three copies of chromosome 21 cause ___ syndrome",
      "keywords": [
        "down|trisomy|klinefelter|kleinfelter|klienfelter|turner|triple x|tripple x|xxx|xxy|monosomy|aneuploid|chromosome 21|chromosome number|number of chromosome|extra chromosome|missing chromosome|extra copy|too many|one x"
      ],
      "reject": "^(?!.*(syndrom|turner|felter|trisomy|extra|number)).*\\b(pass|passed|handed) down\\b"
    },
    {
      "id": 13,
      "video": 3,
      "q": "If nondisjunction happens at Anaphase II of meiosis, what goes wrong and what gametes are made?",
      "a": "The homologs separate normally, but one pair of sister chromatids doesn't. One gamete gets an extra chromosome (n+1), one is missing one (n−1), and two are normal (n).",
      "word": "CHROMATIDS",
      "clue": "In meiosis II nondisjunction, sister ___ fail to separate",
      "keywords": [
        "chromatid|cromatid|sister",
        "extra|n+1|n plus|two copies|2 copies|normal|missing|both|one cell|same cell|one gamete|same gamete"
      ],
      "notWith": [
        11
      ],
      "reject": "\\bno normal\\b|^(?!.*\\bnot all\\b).*\\ball (\\w+ )?(are )?normal|\\b(chromatids|sisters) separate (normal|correct|fine)|\\bhomolog\\w* (chromosomes )?(dont|do not|doesnt|fail)|\\b(2|two|half)( \\w+){0,4} (extra|missing|n 1|n plus|n minus)\\b.*\\b(2|two|half)( \\w+){0,4} (extra|missing|n 1|n plus|n minus)\\b|\\b(2|two) n 1\\b.*\\b(2|two) n 1\\b"
    }
  ],
  "facts": [
    "Morgan used fruit flies because they have many offspring, a new generation every two weeks, and only four pairs of chromosomes.",
    "Wild type is the most common phenotype in a population; mutant is the rarer one. That doesn't tell you which is dominant.",
    "Morgan's white-eyed F2 flies were all male, so he placed the eye-color gene on the X chromosome.",
    "A male with one copy of an X-linked gene is hemizygous.",
    "Carrier mother × normal father: half the sons are expected to be color-blind, and half the daughters to be carriers.",
    "Carrier mother × color-blind father: half the sons and half the daughters are expected to be color-blind.",
    "Unlinked genes recombine 50% of the time (1:1:1:1). Genes far apart on one chromosome behave the same way.",
    "Body color and wing size in flies gave 17% recombinants, so those genes are 17 map units apart.",
    "Parts of a chromosome can be deleted, duplicated, inverted, or moved to another chromosome (translocation).",
    "Nondisjunction in meiosis I gives two n+1 and two n−1 gametes, with no normal ones.",
    "From the slides: mitochondrial genes are inherited from the mother, because the zygote's cytoplasm comes from the egg."
  ]
});
