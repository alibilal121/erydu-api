#!/usr/bin/env node
/**
 * The list of audio clips the English A1 course needs.
 *
 *   node scripts/english-audio.js            summary
 *   node scripts/english-audio.js --manifest JSON [{file, text}] on stdout (one clip per distinct text)
 *
 * scripts/generate-english-audio.py reads the manifest and writes the MP3 files (free Edge voices).
 * After the files are uploaded, re-run the seed with ENGLISH_AUDIO_BASE=<public folder url> so the exercises
 * and vocabulary point at them.
 */
const E = require('./data/english-a1/engine');
const UNIT_MODULES = require('./data/english-a1');

function manifest() {
  const c = E.build(E.load(UNIT_MODULES));
  const texts = new Set();
  for (const e of c.exercises) if (e.audio_text) texts.add(e.audio_text.trim());
  for (const v of c.vocabulary) texts.add(v.word.trim());
  return [...texts].sort().map((text) => ({ file: E.audioFileFor(text), text }));
}

if (require.main === module) {
  const m = manifest();
  if (process.argv.includes('--manifest')) {
    process.stdout.write(JSON.stringify(m));
  } else {
    const chars = m.reduce((a, x) => a + x.text.length, 0);
    console.log(`${m.length} clips, ${chars} characters`);
  }
}

module.exports = { manifest };
