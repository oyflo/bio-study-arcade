// Chapter 13 concept check — no lecture transcripts were provided, so answers come only from the Chapter 13 lecture slides.
window.registerChapter({
  "num": 13,
  "title": "Meiosis and Sexual Life Cycles",
  "source": "Answers from the Chapter 13 lecture slides (no transcripts were available for this chapter).",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "During meiosis, can a diploid cell become haploid?",
      "a": "Yes. Meiosis reduces the number of chromosome sets from diploid (two sets) to haploid (one set).",
      "word": "HAPLOID",
      "clue": "Meiosis turns a diploid cell into ___ cells",
      "keywords": [
        "yes|haploid|reduc"
      ],
      "reject": "^\\s*(no|nope)\\b|^\\s*(it\\s+)?(cannot|can ?not|can'?t)\\b|\\bstays?\\s+diploid\\b"
    },
    {
      "id": 2,
      "video": 1,
      "q": "Can a diploid cell become haploid during mitosis?",
      "a": "No. Mitosis keeps the number of chromosomes the same, so diploid cells stay diploid.",
      "word": "SAME",
      "clue": "Mitosis keeps the chromosome number the ___",
      "keywords": [
        "no|not|same|cannot|cant|stay"
      ],
      "reject": "^\\s*yes\\b"
    },
    {
      "id": 3,
      "video": 2,
      "q": "How does the DNA content of a cell entering Meiosis II compare to a cell entering Meiosis I?",
      "a": "It has half as much DNA, because meiosis I separated the homologous pairs and the DNA is not copied again before meiosis II.",
      "word": "HALF",
      "clue": "Meiosis I splits the homologs apart, so a cell entering meiosis II has ___ the DNA",
      "keywords": [
        "half|50|haploid"
      ],
      "reject": "\\b(double|twice|same amount)\\b"
    },
    {
      "id": 4,
      "video": 2,
      "q": "What events are common between Meiosis II and mitosis?",
      "a": "Both go through prophase, metaphase, anaphase and telophase, and both separate sister chromatids.",
      "word": "CHROMATIDS",
      "clue": "Meiosis II and mitosis both pull apart sister ___",
      "keywords": [
        "sister|chromatid|four phase|4 phase|same phase"
      ],
      "notWith": [
        7
      ]
    },
    {
      "id": 5,
      "video": 2,
      "q": "What events are unique to meiosis?",
      "a": "Synapsis and crossing over of homologs, homologous pairs lining up at the metaphase plate, and homologous chromosomes separating.",
      "word": "SYNAPSIS",
      "clue": "Homologs pairing up gene by gene is called ___",
      "keywords": [
        "synapsis|crossing|cross over|crossover|homolog"
      ],
      "notWith": [
        6,
        8,
        9
      ]
    },
    {
      "id": 6,
      "video": 2,
      "q": "Do the events unique to meiosis happen in meiosis I or meiosis II?",
      "a": "All three happen in meiosis I (prophase I, metaphase I and anaphase I).",
      "word": "FIRST",
      "clue": "The events unique to meiosis all happen in the ___ division (meiosis I)",
      "keywords": [
        "meiosis i|first|1|one"
      ],
      "reject": "^(?!.*\\bnot\\s+(in\\s+)?(meiosis\\s+)?(ii|2|two)\\b).*\\b(ii|2|two|second|both)\\b",
      "notWith": [
        8
      ]
    },
    {
      "id": 7,
      "video": 2,
      "q": "What happens during anaphase II?",
      "a": "The sister chromatids separate and move to opposite poles as individual chromosomes.",
      "word": "SEPARATE",
      "clue": "In anaphase II, sister chromatids ___",
      "keywords": [
        "sister|chromatid",
        "separat|apart|split|pull|move"
      ]
    },
    {
      "id": 8,
      "video": 3,
      "q": "When does crossing over occur?",
      "a": "Very early in prophase I of meiosis, as homologous chromosomes pair up gene by gene.",
      "word": "PROPHASE",
      "clue": "Crossing over happens in ___ I",
      "keywords": [
        "prophase|synapsis"
      ],
      "reject": "prophase\\s*(ii|2)\\b"
    },
    {
      "id": 9,
      "video": 3,
      "q": "What events contribute to genetic diversity?",
      "a": "Independent assortment of chromosomes, crossing over, and random fertilization. Mutations are the original source of diversity.",
      "word": "ASSORTMENT",
      "clue": "Independent ___, crossing over and random fertilization",
      "keywords": [
        "assort",
        "crossing|cross over|crossover",
        "fertiliz|fertilis"
      ]
    },
    {
      "id": 10,
      "video": 3,
      "q": "Why is genetic diversity important for evolution by natural selection?",
      "a": "Natural selection works by building up the genetic variations that the environment favors, so it needs that variation to act on.",
      "word": "ENVIRONMENT",
      "clue": "Natural selection keeps the variations favored by the ___",
      "keywords": [
        "variation|diversity|differen",
        "environment|favor|favour|surviv|adapt|accumulat|build"
      ]
    }
  ],
  "facts": [
    "Human somatic cells are diploid: 2n = 46, two sets of 23 (one from mom, one from dad).",
    "Human gametes are haploid: n = 23, made of 22 autosomes and one sex chromosome.",
    "Meiosis makes four haploid daughter cells; mitosis makes two identical diploid cells.",
    "Meiosis I is the reductional division; meiosis II is the equational division.",
    "Prophase I takes up more than 90% of the time needed for meiosis.",
    "Chiasmata are the X-shaped regions where crossing over happened.",
    "Independent assortment alone gives humans about 8 million (2^23) chromosome combinations.",
    "Random fertilization can produce a zygote with about 70 trillion possible combinations.",
    "No DNA replication happens between meiosis I and meiosis II."
  ]
});
