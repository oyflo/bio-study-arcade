// Playing several chapters at once. A mix looks like one chapter to the games: its questions are copies whose
// ids carry their chapter (chapter 9, question 5 -> 9005), so progress is always saved to the right chapter and
// multiplayer rooms need no extra fields. Each copy also has:
//   ch     its chapter number. Wrong choices and answer maps must stay within one chapter (see sameChapter).
//   video  made unique per chapter (9003 = chapter 9, video 3); show videoLabel(q), not q.video.
// Exams (data/exam4.js, data/lab2.js) work the same way under a number no chapter uses: exam 4, question 26 -> 94026.
(function () {
  const STEP = 1000, EXAM = 90;
  const all = () => Object.keys(window.CHAPTERS || {}).map(Number).sort((a, b) => a - b);
  const clean = list => { const want = new Set((Array.isArray(list) ? list : [list]).map(Number)); return all().filter(n => want.has(n)); };

  // [1,2,3,9] -> "1-3, 9"
  function ranges(nums) {
    const out = [];
    for (let i = 0; i < nums.length; i++) {
      let j = i;
      while (nums[j + 1] === nums[j] + 1) j++;
      if (j - i >= 2) { out.push(nums[i] + "-" + nums[j]); i = j; } else out.push(String(nums[i]));
    }
    return out.join(", ");
  }
  // "Chapters 1-3, 9" -> [1,2,3,9]; [] if it isn't such a label. Text from another player's browser may come through here.
  function parse(label) {
    const m = /^Chapters ([\d, -]{1,70})$/.exec(String(label));
    if (!m) return [];
    const have = all(), got = [];
    for (const part of m[1].split(", ")) {
      const r = /^(\d{1,2})(?:-(\d{1,2}))?$/.exec(part);
      if (!r) return [];
      have.forEach(n => { if (n >= +r[1] && n <= +(r[2] || r[1])) got.push(n); });
    }
    const nums = clean(got);
    return nums.length > 1 ? nums : [];
  }
  const label = nums => (nums.length > 1 ? "Chapters " + ranges(nums) : "Chapter " + nums[0]);

  function build(list) {
    const nums = clean(list);
    if (nums.length < 2) return window.CHAPTERS[nums[0]];
    const questions = [];
    nums.forEach(n => window.CHAPTERS[n].questions.forEach(q => questions.push(Object.assign({}, q, {
      id: n * STEP + q.id, ch: n, video: n * STEP + q.video, notWith: (q.notWith || []).map(i => n * STEP + i)
    }))));
    return { nums, title: label(nums), source: "", questions };
  }
  // The original { ch, q } behind a mixed id, or null.
  function find(qid) {
    if (!Number.isInteger(qid) || qid < STEP) return null;
    const ch = Math.floor(qid / STEP), c = ch > EXAM ? (window.EXAMS || {})[ch - EXAM] : window.CHAPTERS[ch];
    const q = c && c.questions.find(x => x.id === qid % STEP);
    return q ? { ch, q } : null;
  }
  // n questions spread evenly over the chapters of a mix, or the chapters or labs of an exam, in random order.
  function spread(questions, n, shuffle) {
    const by = new Map();
    shuffle(questions).forEach(q => { const k = q.from || q.ch; if (!by.has(k)) by.set(k, []); by.get(k).push(q); });
    const piles = shuffle([...by.values()]), out = [];
    for (let i = 0; out.length < Math.min(n, questions.length); i++) piles.forEach(p => { if (i < p.length && out.length < n) out.push(p[i]); });
    return shuffle(out);
  }
  // Exam n as one set of questions, and the exam number behind its title (0 if none).
  function exam(n) {
    const e = window.EXAMS[n], ch = EXAM + n;
    return { exam: n, ch, title: e.title, short: e.short, scope: e.scope, note: e.note, questions: e.questions.map(q => Object.assign({}, q, { id: ch * STEP + q.id, ch })) };
  }
  function examOf(title) {
    const all = window.EXAMS || {};
    return Number(Object.keys(all).find(n => all[n].title === title)) || 0;
  }
  // The small tag over a question: "Video 3", "Ch 9 · Video 3" or "Exam 4 · Q26 · Ch 14".
  function tag(ch, q) {
    if (ch > EXAM) { const e = window.EXAMS[ch - EXAM]; return e.short + " · Q" + (q.id % STEP) + " · " + e.unit + " " + q.from; }
    return (ch ? "Ch " + ch + " · " : "") + "Video " + (q.video % STEP);
  }
  window.CHAPTER_MIX = {
    clean, label, ranges, parse, build, find, spread, STEP, exam, examOf, tag,
    right: q => q.right || q.a,      // the correct choice: exams have their own options
    fig: q => (q && q.svg ? '<div class="q-fig">' + q.svg + "</div>" : ""),
    sameChapter: (a, b) => a.ch === b.ch,
    videoLabel: q => tag(q.ch, q)
  };
})();
