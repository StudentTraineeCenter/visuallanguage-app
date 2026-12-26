// Grades a typed answer in "Type the word".
//   correct = exact word (capital letters do not matter, except German nouns)
//   close   = a missing accent, the wrong capital in German, one slip of the pen,
//             or the Latin spelling of a Russian / Greek word
//   wrong   = anything else
const stripMarks = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
const clean = s => s.trim().replace(/\s+/g, ' ');

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({length: m + 1}, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

export function gradeAnswer(input, word, {roman, lang} = {}) {
  const typed = clean(input || '');
  if (!typed) {
    return {verdict: 'wrong', reason: 'empty'};
  }
  if (typed === word) {
    return {verdict: 'correct'};
  }
  const sameLetters = typed.toLowerCase() === word.toLowerCase();
  if (sameLetters) {
    return lang === 'de' ? {verdict: 'close', reason: 'capital'} : {verdict: 'correct'};
  }
  const t = stripMarks(typed.toLowerCase());
  const w = stripMarks(word.toLowerCase());
  const r = roman ? stripMarks(roman.toLowerCase()) : null;
  if (t === w) {
    return {verdict: 'close', reason: 'accent'};
  }
  if (r && t === r) {
    return {verdict: 'close', reason: 'alphabet'};
  }
  const limit = w.length <= 5 ? 1 : 2;
  if (levenshtein(t, w) <= limit) {
    return {verdict: 'close', reason: 'spelling'};
  }
  if (r && levenshtein(t, r) <= limit) {
    return {verdict: 'close', reason: 'alphabet'};
  }
  return {verdict: 'wrong'};
}

export function feedbackText(result, word) {
  if (result.verdict === 'correct') {
    return 'Correct!';
  }
  if (result.verdict === 'close') {
    const why = {
      capital: 'Nouns start with a capital letter in German.',
      accent: 'Watch the accents.',
      alphabet: 'Write it in the letters of the language.',
      spelling: 'Check the spelling.',
    }[result.reason] || 'Check the spelling.';
    return `Almost! ${why} It's "${word}".`;
  }
  return `Not quite. The word is "${word}".`;
}

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
