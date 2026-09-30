/**
 * The values `exercises.type` accepts (it is a database ENUM).
 *
 * MariaDB in non-strict mode stores any other value as an empty string, and a row with an empty
 * type is a question no app can show. Every writer of exercises must run its type through
 * `resolveExerciseType` and refuse the row when it returns null.
 */
const EXERCISE_TYPES = [
  'multiple-choice', 'fill-blank', 'match', 'listening', 'speaking', 'word-order', 'true-false',
  'unscramble', 'sentence-builder', 'word-guess', 'word-search', 'crossword', 'spin-wheel',
];

// Names the apps and older content use for the same thing.
const ALIASES = {
  matching: 'match',
  speak: 'speaking',
  'multiple_choice': 'multiple-choice',
  'fill_blank': 'fill-blank',
  'true_false': 'true-false',
  'word_order': 'word-order',
};

/** Canonical ENUM value for `type`, or null when it is not a valid exercise type. */
function resolveExerciseType(type) {
  if (typeof type !== 'string') return null;
  const t = type.trim();
  if (EXERCISE_TYPES.includes(t)) return t;
  return ALIASES[t] || null;
}

module.exports = { EXERCISE_TYPES, resolveExerciseType };
