/**
 * Server-side grading of a submitted exercise answer.
 *
 * Strict `===` marked correct answers wrong: "Hello." vs "hello", a curly apostrophe in "I’d like",
 * a trailing space, a boolean `true` for a true/false question, and — for every language that
 * separates words with spaces — a word-order answer, because the apps join the tiles without
 * spaces ("Iamastudent" never equals "I am a student").
 *
 * The comparison stays exact in meaning: it ignores only case, spacing, quote style and end-of-sentence
 * punctuation, never letters. `metadata.accepted` may list extra correct answers.
 */

const QUOTES = /[‘’ʼ`´]/g;
const DQUOTES = /[“”]/g;

function base(s) {
  return String(s ?? '')
    .normalize('NFKC')
    .replace(QUOTES, "'")
    .replace(DQUOTES, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const stripEnd = (s) => s.replace(/[.!?。！？]+$/u, '').trim();
// Word order: the learner builds a sentence out of tiles, so spaces and punctuation carry no information.
const squash = (s) => base(s).replace(/[\s.,!?;:'"。，！？；：、]/gu, '');

function acceptedList(exercise) {
  // The driver may hand JSON columns over already decoded, or as text.
  let meta = exercise.metadata;
  if (typeof meta === 'string') { try { meta = JSON.parse(meta); } catch { meta = null; } }
  const extra = meta && Array.isArray(meta.accepted) ? meta.accepted : [];
  return [exercise.correct_answer, ...extra].filter((x) => x !== null && x !== undefined);
}

function isCorrectAnswer(exercise, answer) {
  if (!exercise || answer === null || answer === undefined) return false;
  const given = typeof answer === 'string' ? answer : String(answer);
  const candidates = acceptedList(exercise);
  if (candidates.some((c) => c === given)) return true;
  if (exercise.type === 'word-order') {
    const g = squash(given);
    return g !== '' && candidates.some((c) => squash(c) === g);
  }
  const g = stripEnd(base(given));
  return g !== '' && candidates.some((c) => stripEnd(base(c)) === g);
}

module.exports = { isCorrectAnswer, _base: base, _squash: squash };
