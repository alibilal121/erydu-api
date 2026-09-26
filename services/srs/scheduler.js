// services/srs/scheduler.js
// ─────────────────────────────────────────────────────────────
// Pure spaced-repetition maths shared by every review queue
// (school skills, language vocabulary). SM-2 style: the interval
// grows by the ease factor on success and resets on failure.
// No DB access here — callers own their tables.
// ─────────────────────────────────────────────────────────────

const INITIAL_INTERVAL = 1;   // days
const EASE_DEFAULT     = 2.5;
const EASE_MIN         = 1.3;
const EASE_MAX         = 3.0;
const MAX_INTERVAL     = 180; // days
const DAY_MS           = 86400000;

/** First time an item enters a queue. */
function firstSchedule(wasCorrect, now = Date.now()) {
  const interval = INITIAL_INTERVAL;
  return {
    interval,
    ease: EASE_DEFAULT,
    repetitions: wasCorrect ? 1 : 0,
    dueAt: new Date(now + interval * DAY_MS),
  };
}

/**
 * Next schedule after a review.
 * @param {{interval_days?:number, ease_factor?:number, repetitions?:number}} prev
 */
function nextSchedule(prev, wasCorrect, now = Date.now()) {
  const ease = Number(prev?.ease_factor) || EASE_DEFAULT;
  let newEase, newInterval, newReps;
  if (wasCorrect) {
    newEase = Math.min(EASE_MAX, ease + 0.05);
    newReps = (Number(prev?.repetitions) || 0) + 1;
    newInterval = Math.max(1, Math.round((Number(prev?.interval_days) || 1) * newEase));
  } else {
    newEase = Math.max(EASE_MIN, ease - 0.20);
    newReps = 0;
    newInterval = 1;
  }
  newInterval = Math.min(MAX_INTERVAL, newInterval);
  return {
    interval: newInterval,
    ease: newEase,
    repetitions: newReps,
    dueAt: new Date(now + newInterval * DAY_MS),
  };
}

module.exports = {
  firstSchedule, nextSchedule,
  INITIAL_INTERVAL, EASE_DEFAULT, EASE_MIN, EASE_MAX, MAX_INTERVAL,
};
