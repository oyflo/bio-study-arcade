// Chapter 2 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 2,
  "title": "The Chemical Context of Life",
  "source": "Answers from the Chapter 2 lecture transcripts, with the slides where needed.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is an isotope?",
      "a": "An atom of an element with a different number of neutrons than usual. It is less stable and can decay.",
      "word": "NEUTRONS",
      "clue": "An isotope has a different number of ___",
      "keywords": [
        "neutron"
      ],
      "reject": "\\bdifferent (number of |amount of )?(proton|electron)"
    },
    {
      "id": 2,
      "video": 1,
      "q": "What is an ion?",
      "a": "An atom with a charge, because its electrons and protons are out of balance (it gained or lost electrons).",
      "word": "CHARGE",
      "clue": "An ion is an atom that has a ___",
      "keywords": [
        "charge"
      ]
    },
    {
      "id": 3,
      "video": 1,
      "q": "Which components of an atom contribute to mass?",
      "a": "Protons and neutrons. Electrons have no mass.",
      "word": "NEUTRONS",
      "clue": "Protons and ___ add up to the mass number",
      "keywords": [
        "proton",
        "neutron"
      ],
      "also": [
        "PROTONS"
      ],
      "reject": "^(?!.*\\b(not|no|dont|doesnt|zero|none|without|massless)\\b).*electron",
      "notWith": [
        4,
        5
      ]
    },
    {
      "id": 4,
      "video": 1,
      "q": "Which components of an atom contribute to charge?",
      "a": "Protons (positive) and electrons (negative). Neutrons have no charge.",
      "word": "ELECTRONS",
      "clue": "Charge comes from protons (+) and ___ (−)",
      "keywords": [
        "proton",
        "electron"
      ],
      "also": [
        "PROTONS"
      ],
      "reject": "^(?!.*\\b(not|no|dont|doesnt|zero|none|without|neutral)\\b).*neutron",
      "notWith": [
        5,
        2
      ]
    },
    {
      "id": 5,
      "video": 1,
      "q": "Which component of an atom defines the element?",
      "a": "The protons. The number of protons (the atomic number) never changes for an element.",
      "word": "PROTONS",
      "clue": "The number of ___ (the atomic number) defines the element",
      "keywords": [
        "proton|atomic number"
      ],
      "reject": "^(?!.*\\b(not|no|dont|doesnt|never|change|changes|can|vary|varies)\\b).*\\b(neutron|electron)"
    },
    {
      "id": 6,
      "video": 1,
      "q": "What determines how an atom behaves and how many chemical bonds it forms with other atoms?",
      "a": "Its valence electrons: how many electrons it is short of a full valence (outermost) shell.",
      "word": "VALENCE",
      "clue": "The outermost shell, called the ___ shell, decides bonding",
      "keywords": [
        "valence|valance|outer"
      ],
      "notWith": [
        7
      ]
    },
    {
      "id": 7,
      "video": 1,
      "q": "Use the octet rule to figure out how many bonds carbon needs to make to be stable.",
      "a": "Carbon has 6 electrons: 2 in the first shell and 4 in the valence shell. It is 8 − 4 = 4 short, so it makes 4 bonds.",
      "word": "FOUR",
      "clue": "Carbon makes ___ bonds to fill its valence shell",
      "keywords": [
        "4|four"
      ],
      "reject": "\\b(1|one|2|two|3|three|6|six|8|eight)\\s+(chemical\\s+|covalent\\s+)?bonds"
    },
    {
      "id": 8,
      "video": 2,
      "q": "What is an ionic bond?",
      "a": "One atom steals an electron from the other, making two ions; the bond is the attraction between their opposite charges.",
      "word": "OPPOSITE",
      "clue": "Ionic bond: attraction between ___ full charges",
      "keywords": [
        "opposite|attract|steal|transfer|take|give"
      ],
      "notWith": [
        11
      ],
      "reject": "\\b(partial|partially|slight|slightly)\\b|^(?!.*\\b(not|no|instead|rather|dont|doesnt)\\b).*\\bshar(e|es|ed|ing)\\b"
    },
    {
      "id": 9,
      "video": 2,
      "q": "What is a polar covalent bond?",
      "a": "Unequal sharing of a pair of electrons; the electrons sit closer to the more electronegative atom.",
      "word": "UNEQUAL",
      "clue": "Polar covalent = ___ sharing of electrons",
      "keywords": [
        "unequal|not equal|uneven|closer"
      ],
      "notWith": [
        17,
        10
      ]
    },
    {
      "id": 10,
      "video": 2,
      "q": "What is a nonpolar covalent bond?",
      "a": "Equal sharing of a pair of electrons between two atoms.",
      "word": "EQUAL",
      "clue": "Nonpolar covalent = ___ sharing of electrons",
      "keywords": [
        "equal|even|same"
      ],
      "reject": "\\b(unequal|not equal|uneven|unevenly|closer)",
      "notWith": [
        18
      ]
    },
    {
      "id": 11,
      "video": 2,
      "q": "What is a hydrogen bond?",
      "a": "The attraction between the partial positive (hydrogen) of one polar molecule and the partial negative of another.",
      "word": "PARTIAL",
      "clue": "Hydrogen bond: attraction between ___ (δ+ and δ−) charges",
      "keywords": [
        "partial|slight",
        "attract|another|other|between|molecule|partial shar"
      ]
    },
    {
      "id": 12,
      "video": 2,
      "q": "Give an example of an ionic bond.",
      "a": "Sodium chloride (NaCl), table salt.",
      "word": "SODIUM",
      "clue": "Ionic example: ___ chloride (table salt)",
      "keywords": [
        "sodium|nacl|salt"
      ]
    },
    {
      "id": 13,
      "video": 2,
      "q": "Give an example of a polar covalent bond.",
      "a": "The bonds between oxygen and hydrogen in water (H2O).",
      "word": "OXYGEN",
      "clue": "Polar covalent example: ___ bonded to hydrogen in H2O",
      "keywords": [
        "water|h2o|oxygen and hydrogen|hydrogen and oxygen|o-h"
      ],
      "also": [
        "WATER"
      ],
      "notWith": [
        15
      ]
    },
    {
      "id": 14,
      "video": 2,
      "q": "Give an example of a nonpolar covalent bond.",
      "a": "Hydrogen bonded to hydrogen (H2). Oxygen gas (O2) and the C–H bonds in methane are also nonpolar.",
      "word": "HYDROGEN",
      "clue": "Nonpolar example: two ___ atoms sharing equally (H2)",
      "keywords": [
        "h2|o2|methane|ch4|hydrogen gas|oxygen gas|two hydrogen|two oxygen|hydrogen to hydrogen|hydrogen and hydrogen|hydrogen bonded to hydrogen|carbon and hydrogen|c-h|c–h|h-h"
      ],
      "reject": "\\b(water|h2o|nacl|sodium)\\b"
    },
    {
      "id": 15,
      "video": 2,
      "q": "Give an example of a hydrogen bond.",
      "a": "Between water molecules: the partial positive hydrogen of one water is attracted to the partial negative oxygen of another.",
      "word": "WATER",
      "clue": "Hydrogen bonds form between ___ molecules",
      "keywords": [
        "water|h2o|ammonia|nh3"
      ],
      "notWith": [
        11
      ]
    },
    {
      "id": 16,
      "video": 2,
      "q": "Which elements found commonly in biology are highly electronegative?",
      "a": "Oxygen and nitrogen.",
      "word": "NITROGEN",
      "clue": "Oxygen and ___ are the highly electronegative ones",
      "keywords": [
        "oxygen",
        "nitrogen"
      ],
      "also": [
        "OXYGEN"
      ]
    },
    {
      "id": 17,
      "video": 2,
      "q": "Why does a covalent bond between oxygen and hydrogen give oxygen a partial negative charge?",
      "a": "Oxygen pulls harder on electrons, so the shared pair sits closer to oxygen. That extra negative charge makes oxygen partly negative (and hydrogen partly positive).",
      "word": "CLOSER",
      "clue": "The shared electrons sit ___ to oxygen",
      "keywords": [
        "closer|pull|attract|toward|nearer"
      ],
      "also": [
        "UNEQUAL"
      ]
    },
    {
      "id": 18,
      "video": 2,
      "q": "What type of chemical bond forms when two atoms share an electron equally?",
      "a": "A nonpolar covalent bond.",
      "word": "NONPOLAR",
      "clue": "Equal sharing = a ___ covalent bond",
      "keywords": [
        "nonpolar|non-polar|non polar"
      ],
      "also": [
        "EQUAL"
      ]
    }
  ],
  "facts": [
    "Carbon, hydrogen, oxygen, and nitrogen make up 96% of the mass of living things.",
    "A compound is two or more elements in a fixed ratio, with new emergent properties (sodium + chlorine = table salt).",
    "The first electron shell holds 2 electrons; the second holds 8.",
    "Atoms with a full valence shell, like helium and neon, don't react.",
    "Neutrons = atomic mass − protons (carbon: 12 − 6 = 6).",
    "Isotopes are used to date fossils (carbon-14), trace metabolism, and diagnose disease (PET scans).",
    "Hydrogen forms 1 bond, oxygen 2, nitrogen 3, and carbon 4.",
    "A hydrogen bond is not a bond between two hydrogens; it's an attraction between partial charges.",
    "Chemical reactions make and break bonds: reactants become products, and all reactions are reversible."
  ]
});
