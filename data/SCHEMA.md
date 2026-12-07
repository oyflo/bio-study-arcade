# Chapter data format

One file per chapter: data/chNN.js (two digits), containing exactly one call:

window.registerChapter({
  num: 12,                                  // chapter number
  title: "The Cell Cycle",                  // short chapter title
  source: "Answers from the lecture transcripts and slides.",  // one line on where answers came from
  questions: [ /* 8–30 question objects, see below */ ],
  facts: [ /* 4–10 short extra facts from the sources, plain strings */ ]
});

Question object:
  id        integer, unique within the chapter, 1..N in order
  video     integer, which "Video #N" section of the concept check it belongs to (1 if none)
  q         the question, as a student would read it (split multi-part questions into separate ones)
  a         SIMPLE correct answer, 1–2 short sentences, taken only from the sources
  word      ONE key answer word, UPPERCASE letters A–Z only, 3–11 letters (numbers spelled out: SIX)
  clue      fill-in-the-blank clue with "___" where `word` goes; must NOT contain `word` itself
  keywords  array of lowercase groups a typed answer must contain; "a|b" = either; every group required.
            Keep it to the 1–3 groups that actually prove understanding. Include common spellings.
  also      OPTIONAL array of other UPPERCASE `word`s from THIS chapter that are also correct answers
  notWith   OPTIONAL array of other question ids whose `a` is too similar / partly correct for this
            question, so it must never be shown as a wrong choice for it (applied both ways)
  reject    OPTIONAL regex source string (case-insensitive) — a typed answer matching it is wrong even
            if it contains the keywords (e.g. "\\b(more than|several)\\b")

# Practice exams

data/exam4.js and data/lab2.js each make one call: window.registerExam({ num, title, short, unit, scope, note, figures, questions }).
num is 1-9 and unique. Multiplayer rooms find an exam by its exact title. short is for small tags ("Exam 4"), unit and the question's
`from` make "Ch 14" or "Lab 9", scope is "Chapters 14-17", note is one line for the menu.

Exam questions use id (the exam's question number), q, a, word, clue, keywords and reject as above, plus:

  from      the chapter or lab the question is about
  right     the correct choice, as one of the exam's options
  wrong     the exam's other options (1–5). Options are shuffled, so they must not refer to each other by letter
  ask       OPTIONAL multiple-choice wording, when the exam's question only works with its options
            ("Which is NOT correct?"). q is then the same idea as an open question, for typing the answer
  fig       OPTIONAL key in `figures` (an inline SVG). q must still make sense without it
  rejectRaw OPTIONAL case-sensitive regex source, tested on the answer exactly as typed (Ww vs WW)
