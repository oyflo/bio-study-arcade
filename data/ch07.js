// Chapter 7 concept check — answers taken only from the lecture transcripts (slides where needed).
window.registerChapter({
  "num": 7,
  "title": "Membrane Structure and Function",
  "source": "Answers from the Chapter 7 lecture transcripts (Parts 1-5), with the slides where needed.",
  "questions": [
    {
      "id": 1,
      "video": 1,
      "q": "What is the structure of the plasma membrane?",
      "a": "A double layer (bilayer) of phospholipids, tails pointing in and phosphate heads facing out, with proteins embedded and sugars attached.",
      "word": "BILAYER",
      "clue": "A phospholipid ___: tails in, heads out",
      "keywords": [
        "lipid|bilayer",
        "protein"
      ]
    },
    {
      "id": 2,
      "video": 1,
      "q": "How do saturated fatty acid tails affect the fluidity of the membrane?",
      "a": "Saturated tails (no double bonds) pack closely, so the membrane is less fluid (more viscous).",
      "word": "VISCOUS",
      "clue": "Saturated tails pack tightly, making the membrane less fluid and more ___",
      "keywords": [
        "less fluid|viscous|dense|tight|close|rigid|stiff|solid"
      ],
      "reject": "more fluid|less (viscous|dense)|(not|dont|cant|cannot) (be )?(pack|tight|close)"
    },
    {
      "id": 3,
      "video": 1,
      "q": "How do unsaturated fatty acid tails affect the fluidity of the membrane?",
      "a": "Their double bonds put kinks in the tails so they can't pack closely, so the membrane is more fluid.",
      "word": "FLUID",
      "clue": "Kinked unsaturated tails make the membrane more ___",
      "keywords": [
        "more fluid|kink|loose|not pack|don't pack|can't pack|cannot pack|less viscous|less dense|bend|liquid"
      ],
      "reject": "less fluid|less liquid|(more|very|is) (viscous|dense|rigid|solid)"
    },
    {
      "id": 4,
      "video": 1,
      "q": "How does cholesterol affect the fluidity of the membrane?",
      "a": "It acts as a buffer, keeping fluidity stable at different temperatures so the membrane doesn't get too liquidy when warm.",
      "word": "BUFFER",
      "clue": "Cholesterol acts as a ___ against changes in fluidity",
      "keywords": [
        "buffer|stabil|stable|steady"
      ],
      "reject": "unstab|destab"
    },
    {
      "id": 5,
      "video": 1,
      "q": "Why are membranes not the same on their two sides (cytoplasm side vs. outside)?",
      "a": "The outside face has sugars attached to its lipids and proteins (glycolipids and glycoproteins); the cytoplasm side has none. The sugars help cells recognize self vs. nonself.",
      "word": "SUGARS",
      "clue": "Only the outside face has ___ attached (glycolipids, glycoproteins)",
      "keywords": [
        "sugar|carbohydrate|glyco"
      ],
      "reject": "(inside|cytoplasm\\w*|cytosol\\w*) (side |face )?(has|have) (the )?(sugar|carbohydrate)|(sugar|carbohydrate)s? (are |is )?(on|facing) (the )?(inside|cytoplasm|cytosol)",
      "notWith": [
        6,
        7
      ]
    },
    {
      "id": 6,
      "video": 1,
      "q": "How is the \"sidedness\" of the membrane established?",
      "a": "As lipids and proteins are made, they get sugars added inside the Golgi; vesicles then fuse with the membrane so their inside ends up facing the outside of the cell.",
      "word": "GOLGI",
      "clue": "Sugars are stamped on inside the ___, then vesicles carry them to the membrane",
      "keywords": [
        "golgi|vesicle|synthes|endomembrane|endoplasmic"
      ]
    },
    {
      "id": 7,
      "video": 1,
      "q": "How is the \"sidedness\" of the membrane maintained?",
      "a": "Lipids only move side to side and almost never flip (about once a month), so the sugars stay on the outside.",
      "word": "FLIP",
      "clue": "Lipids move side to side but almost never ___ (about once a month)",
      "keywords": [
        "flip|side to side|sideways|lateral"
      ],
      "reject": "\\b(often|frequently|constantly|always|easily) flip|flip\\w* (a lot|often|frequently|constantly|easily|all the time)"
    },
    {
      "id": 8,
      "video": 2,
      "q": "What function does the plasma membrane serve?",
      "a": "It is a selectively permeable barrier: it controls what comes into and goes out of the cell.",
      "word": "BARRIER",
      "clue": "The plasma membrane is a selectively permeable ___",
      "keywords": [
        "selective|barrier|control|regulat"
      ]
    },
    {
      "id": 9,
      "video": 2,
      "q": "What features of the cell membrane make it selectively permeable?",
      "a": "The nonpolar fatty acid tails block charged, water-loving things; embedded transport proteins give those things a water-friendly channel to get through.",
      "word": "PROTEINS",
      "clue": "Charged things can only cross through embedded transport ___",
      "keywords": [
        "tail|nonpolar|non-polar|hydrophobic|lipid|fat",
        "protein|channel"
      ],
      "notWith": [
        8
      ]
    },
    {
      "id": 10,
      "video": 2,
      "q": "What is a concentration gradient?",
      "a": "A difference in the concentration of a substance from one area to another (more on one side, less on the other).",
      "word": "DIFFERENCE",
      "clue": "A concentration gradient is a ___ in concentration from one area to another",
      "keywords": [
        "differ|more|higher|high|less|lower|change"
      ]
    },
    {
      "id": 11,
      "video": 2,
      "q": "What is diffusion?",
      "a": "The movement of a solute from where it is more concentrated to where it is less concentrated (down its gradient), with no energy needed.",
      "word": "SOLUTE",
      "clue": "Diffusion: a ___ moves down its concentration gradient",
      "keywords": [
        "high|more|down|spread"
      ],
      "reject": "\\blow\\w* to (high|more)|\\bless to more|\\bagainst\\b|\\bup (its |the )?(concentration )?gradient|(needs|uses|requires) (energy|atp)",
      "notWith": [
        12,
        20,
        21
      ]
    },
    {
      "id": 12,
      "video": 2,
      "q": "What is osmosis, and how is it different from diffusion?",
      "a": "Osmosis is the diffusion of water across a selectively permeable membrane; it happens when the solute can't cross, so water moves toward the side with more solute.",
      "word": "WATER",
      "clue": "Osmosis is the diffusion of ___",
      "keywords": [
        "water"
      ],
      "reject": "(more|higher) (concentration of )?solute to (less|lower|fewer)|hypertonic to hypotonic"
    },
    {
      "id": 13,
      "video": 2,
      "q": "What is dynamic equilibrium?",
      "a": "Molecules are spread evenly but keep moving, just randomly with no net direction.",
      "word": "RANDOM",
      "clue": "At dynamic equilibrium, molecules keep moving in ___ directions",
      "keywords": [
        "move|moving|motion",
        "random|no net|no direction|even|equal"
      ]
    },
    {
      "id": 14,
      "video": 2,
      "q": "What does the word tonicity mean?",
      "a": "The relative concentration of solute in two solutions, compared to each other.",
      "word": "RELATIVE",
      "clue": "Tonicity = the ___ concentration of solute in two areas",
      "keywords": [
        "relative|compar",
        "solute|concentration"
      ]
    },
    {
      "id": 15,
      "video": 2,
      "q": "What does hypertonic mean?",
      "a": "The solution with the higher concentration of solute (more solute) compared to another solution.",
      "word": "HIGHER",
      "clue": "Hypertonic = a ___ solute concentration than the other side",
      "keywords": [
        "more|higher|greater"
      ],
      "reject": "(less|lower|fewer) (concentration of )?solute|(more|higher) (concentration of )?water"
    },
    {
      "id": 16,
      "video": 2,
      "q": "What does isotonic mean?",
      "a": "The same concentration of solute on both sides.",
      "word": "SAME",
      "clue": "Isotonic = the ___ solute concentration on both sides",
      "keywords": [
        "same|equal"
      ]
    },
    {
      "id": 17,
      "video": 2,
      "q": "What does hypotonic mean?",
      "a": "The solution with the lower concentration of solute (less solute) compared to another solution.",
      "word": "LOWER",
      "clue": "Hypotonic = a ___ solute concentration than the other side",
      "keywords": [
        "less|lower|fewer"
      ],
      "reject": "(more|higher|greater) (concentration of )?solute|(less|lower|fewer) (concentration of )?water"
    },
    {
      "id": 18,
      "video": 3,
      "q": "List 6 possible functions of transmembrane proteins.",
      "a": "Transport, enzymes, receptors (signaling), cell-cell recognition, joining cells together (junctions), and attaching to the extracellular matrix.",
      "word": "TRANSPORT",
      "clue": "Of the 6 jobs, this chapter focuses most on ___ proteins",
      "keywords": [
        "transport",
        "enzyme",
        "receptor|signal"
      ]
    },
    {
      "id": 19,
      "video": 3,
      "q": "How are passive and active transport alike?",
      "a": "Both move solutes across the membrane, and both can use transport proteins embedded in it.",
      "word": "MEMBRANE",
      "clue": "Both move solutes across the ___",
      "keywords": [
        "across|membrane",
        "protein|transporter"
      ],
      "reject": "both (need|use|require)s? (energy|atp)"
    },
    {
      "id": 20,
      "video": 3,
      "q": "How are passive and active transport different?",
      "a": "Passive moves solutes down their gradient (high to low) with no energy; active moves them against their gradient (low to high) and needs energy, usually ATP.",
      "word": "ENERGY",
      "clue": "Active transport needs ___ (usually ATP); passive does not",
      "keywords": [
        "energy|atp",
        "gradient|against|high|low"
      ],
      "reject": "passive (transport )?(needs|uses|requires) (energy|atp)|active (transport )?(does not|doesn ?t|dont|do not) (need|use|require)"
    },
    {
      "id": 21,
      "video": 3,
      "q": "How are simple diffusion and facilitated diffusion alike?",
      "a": "Both are passive: the solute moves from high to low concentration and no energy is needed.",
      "word": "PASSIVE",
      "clue": "Simple and facilitated diffusion are both ___ transport",
      "keywords": [
        "passive|no energy|without energy|down|high to low|not need energy|dont need energy|doesnt need energy|not require energy|no atp"
      ],
      "reject": "both (are )?active|both (need|use|require)",
      "notWith": [
        20
      ]
    },
    {
      "id": 22,
      "video": 3,
      "q": "How are simple diffusion and facilitated diffusion different?",
      "a": "In simple diffusion, small nonpolar molecules (like oxygen) squeeze straight through the lipid bilayer; facilitated diffusion goes through a channel or carrier protein.",
      "word": "CARRIER",
      "clue": "Facilitated diffusion uses a channel or ___ protein",
      "keywords": [
        "protein|channel|carrier",
        "lipid|bilayer|nonpolar|non-polar|straight through"
      ],
      "reject": "simple (diffusion )?(uses|needs|goes through|requires) (a )?(channel|carrier|protein|transport)|facilitated (diffusion )?(needs|uses|requires) (energy|atp)"
    },
    {
      "id": 23,
      "video": 4,
      "q": "Describe how the sodium-potassium pump works.",
      "a": "Energy from ATP makes the pump change shape so it carries sodium out of the cell and potassium into the cell, both against their concentration gradients.",
      "word": "SHAPE",
      "clue": "ATP's phosphate makes the pump change ___ to release its ions",
      "keywords": [
        "sodium|na",
        "potassium|k"
      ],
      "reject": "pumps? (potassium|k) out|pumps? (sodium|na) in(to)?\\b|\\b(potassium|k)( ions?)?( is| are)? (pumped|moved|carried|sent) out|\\b(sodium|na)( ions?)?( is| are)? (pumped|moved|carried|brought) in(to)?\\b",
      "notWith": [
        24,
        25
      ]
    },
    {
      "id": 24,
      "video": 4,
      "q": "How many of each ion does the sodium-potassium pump move, and to which side of the membrane?",
      "a": "3 sodium ions are pumped out of the cell and 2 potassium ions are pumped into the cell.",
      "word": "THREE",
      "clue": "Each round: ___ sodium out, two potassium in",
      "keywords": [
        "3|three",
        "2|two"
      ],
      "reject": "(3|three) (potassium|k)\\b|(2|two) (sodium|na)\\b|\\b(sodium|na)( ions?)?( is| are)?( pumped| moved| carried| brought)? in(to)?\\b|\\b(potassium|k)( ions?)?( is| are)?( pumped| moved| carried| sent)? out\\b",
      "notWith": [
        26
      ]
    },
    {
      "id": 25,
      "video": 4,
      "q": "Is the sodium-potassium pump an active or passive transporter? Explain.",
      "a": "Active: it uses energy from ATP to move ions against their concentration gradients.",
      "word": "ACTIVE",
      "clue": "It uses ATP to pump ions against their gradients, so it is ___",
      "keywords": [
        "active",
        "atp|energy|against"
      ],
      "reject": "not (an |a )?active|^\\s*passive"
    },
    {
      "id": 26,
      "video": 4,
      "q": "Is the sodium-potassium pump an electrogenic pump? Explain.",
      "a": "Yes. It moves 3 positive charges out but only 2 in, so it builds up a charge difference (membrane potential) across the membrane.",
      "word": "CHARGE",
      "clue": "3 positives out, 2 in: it builds up a ___ difference across the membrane",
      "keywords": [
        "charge|voltage|potential"
      ],
      "reject": "^\\s*no\\b",
      "notWith": [
        27
      ]
    },
    {
      "id": 27,
      "video": 4,
      "q": "What is an electrochemical gradient?",
      "a": "A difference in both charge and ion (chemical) concentration across a membrane. It is a form of stored energy.",
      "word": "STORED",
      "clue": "An electrochemical gradient acts like a battery of ___ energy",
      "keywords": [
        "charge|voltage|electric",
        "concentration|ion|chemical"
      ],
      "notWith": [
        10
      ]
    },
    {
      "id": 28,
      "video": 4,
      "q": "Give an example of how the cell can use an electrochemical gradient.",
      "a": "A cotransporter lets H+ flow back down its gradient and uses that energy to pump sucrose into the cell; the gradient is also used to make ATP in mitochondria.",
      "word": "SUCROSE",
      "clue": "Plants use the H+ gradient to cotransport ___ into the cell",
      "keywords": [
        "sucrose|cotransport|co-transport|make atp|makes atp|making atp|produce atp|nutrient"
      ]
    },
    {
      "id": 29,
      "video": 5,
      "q": "Which is more specific, phagocytosis or receptor-mediated endocytosis? Explain.",
      "a": "Receptor-mediated endocytosis: it only starts when the right solute fits the receptor's shape, while phagocytosis takes in whatever gets caught.",
      "word": "RECEPTOR",
      "clue": "The most specific type of endocytosis is ___-mediated",
      "keywords": [
        "receptor"
      ],
      "reject": "^\\s*(phago|pino)|(phagocytosis|pinocytosis) is (more|most|the more|the most) specific",
      "notWith": [
        30
      ]
    },
    {
      "id": 30,
      "video": 5,
      "q": "Which of these pathways is used by coronavirus to enter the cell?",
      "a": "Receptor-mediated endocytosis: its spike proteins fit the ACE2 receptor on human lung cells.",
      "word": "RECEPTOR",
      "clue": "Coronavirus enters by ___-mediated endocytosis (via ACE2)",
      "keywords": [
        "receptor"
      ],
      "reject": "^\\s*(phago|pino)"
    }
  ],
  "facts": [
    "Phospholipids are amphipathic: a hydrophilic phosphate head and hydrophobic fatty acid tails.",
    "Small nonpolar molecules like oxygen can pass through the membrane without a transport protein.",
    "An animal cell in a hypotonic solution swells and can lyse; in a hypertonic solution it shrivels.",
    "A plant cell in a hypotonic solution becomes turgid (firm); in a hypertonic one it pulls away from its wall and can die.",
    "Membrane potential is a charge separation (voltage) across a membrane; it works like a battery.",
    "A proton pump uses ATP to pump H+ against its gradient and is also an electrogenic pump.",
    "Phagocytosis brings in large particles and pinocytosis brings in small solutes; neither is very specific.",
    "Coat proteins line the membrane as it pinches in during receptor-mediated endocytosis."
  ]
});
