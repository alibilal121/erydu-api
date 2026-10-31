// gateRewardService.js — the ONLY place XP is minted by the Adventure module.
//
// XP POLICY (deliberate, do not widen):
//   • XP is EARNED only by winning a gate.
//       – first time a gate is passed ............ 10 XP
//       – first time, with a perfect score ....... 15 XP
//       – replaying a gate already passed ........  2 XP  (small, capped)
//   • XP is SPENT only on avatar bases and cosmetics (see Avatars.buyCosmetic).
//   • XP can NEVER skip, unlock or bypass a gate. The gate is a mastery check;
//     letting a student buy their way past it would make the check meaningless
//     and would let an unprepared student reach content they cannot follow.
//
// If a stuck-student sink is wanted later, the two SANCTIONED designs are
// below — both keep the mastery check intact, because the student still has
// to answer correctly:
//
//   HINT_ON_NEXT_ATTEMPT  spend XP to reveal a hint on the next attempt only.
//   LOWERED_THRESHOLD     spend XP to lower the pass mark to 0.55 for ONE
//                         retry of ONE gate, then it snaps back to 0.70.
//
// Neither is wired up yet; they are declared here so that whoever adds the
// sink extends this table rather than inventing a bypass elsewhere.

const RewardsConfig = require('../economy/rewardsConfig');

const XP_GATE_FIRST_PASS = 10;
const XP_GATE_PERFECT = 15;
const XP_GATE_REPLAY = 2;

const PERFECT_SCORE = 1.0;

/**
 * How much XP this particular gate result is worth.
 * @param {object} o
 * @param {number} o.score       0..1, the submitted score
 * @param {boolean} o.passed     did it clear the threshold
 * @param {boolean} o.alreadyPassed  was this gate already passed before now
 */
function xpForGateResult({ score, passed, alreadyPassed }) {
  if (!passed) return 0;                                  // losing earns nothing
  if (alreadyPassed) return XP_GATE_REPLAY;               // small replay reward
  return score >= PERFECT_SCORE ? XP_GATE_PERFECT : XP_GATE_FIRST_PASS;
}

// Declared, not yet enabled — see the note above.
const STUCK_STUDENT_SINKS = Object.freeze({
  HINT_ON_NEXT_ATTEMPT: Object.freeze({
    id: 'hint_on_next_attempt',
    cost_xp: 15,
    effect: 'Reveal one hint on the next attempt of this gate.',
    enabled: false,
  }),
  LOWERED_THRESHOLD: Object.freeze({
    id: 'lowered_threshold_single_retry',
    cost_xp: 40,
    effect: 'Lower the pass threshold to 0.55 for a single retry of this gate.',
    lowered_threshold: 0.55,
    enabled: false,
  }),
});


async function gatePassXp() {
  return RewardsConfig.get('adventure_gate_pass', 10);
}
async function gateReplayXp() {
  return RewardsConfig.get('adventure_gate_replay', 2);
}

module.exports = {
  gatePassXp,
  gateReplayXp,
  xpForGateResult,
  XP_GATE_FIRST_PASS,
  XP_GATE_PERFECT,
  XP_GATE_REPLAY,
  PERFECT_SCORE,
  STUCK_STUDENT_SINKS,
};
