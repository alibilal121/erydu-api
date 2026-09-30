// How a lesson is practised. Keys: mcm (word -> meaning), mcr (meaning -> word), lw (listen to a word),
// ls (listen to a sentence), match, fill, tf (true/false), wo (word order), spw (say a word), sps (say a sentence).
module.exports = {
  // first meeting with new words: recognise, hear, say
  words:    { mcm: 3, lw: 2, match: 1, mcr: 1, fill: 2, tf: 1, wo: 1, spw: 1, sps: 1 },
  // useful sentences: understand, build, say
  phrases:  { mcm: 2, lw: 1, match: 1, ls: 2, fill: 2, tf: 1, wo: 3, sps: 2 },
  // a grammar point in use: complete and build sentences
  grammar:  { mcm: 2, fill: 4, tf: 3, ls: 1, wo: 3, sps: 1 },
  // conversation: listen and speak more
  talk:     { mcm: 2, fill: 2, tf: 1, ls: 3, wo: 3, sps: 3 },
  // numbers and times: hearing matters most
  numbers:  { mcm: 2, lw: 4, match: 1, mcr: 2, fill: 2, sps: 1 },
  // word groups (food, rooms, colours): recognise and match
  groups:   { mcm: 3, lw: 2, match: 1, mcr: 2, fill: 2, tf: 1, spw: 2 },
};

// Per-lesson changes on top of the profile, chosen for what the lesson teaches (key = "unit.lesson").
// e.g. a spelling lesson is listening-heavy, a grammar lesson is fill-blank-heavy, a phrases lesson has more speaking.
module.exports.OVERRIDES = {
  '1.1': { sps: 2, spw: 2, wo: 0 },          // greetings: say them aloud
  '1.2': { wo: 2, sps: 3, mcr: 1 },          // my name is ...: build and say
  '1.3': { ls: 3, tf: 0, fill: 3 },          // polite exchange: listen
  '1.4': { mcm: 1, wo: 2, fill: 3, ls: 3 },
  '1.5': { spw: 1, tf: 2, fill: 3, mcr: 3 },
  '1.6': { lw: 5, tf: 0, fill: 3, sps: 2 },  // numbers: hear them
  '1.7': { lw: 3, fill: 3, mcr: 3, sps: 2 },
  '1.8': { ls: 2, sps: 2, fill: 3, wo: 2 },
  '2.1': { lw: 3, sps: 2, mcr: 2 },
  '2.2': { fill: 4, wo: 2, tf: 2, mcm: 1 },
  '2.3': { fill: 3, tf: 2, mcr: 2, wo: 2 },
  '2.4': { mcr: 3, wo: 2, tf: 0, sps: 2 },
  '2.5': { wo: 4, fill: 3, ls: 0 },
  '2.6': { fill: 5, tf: 2, wo: 2 },
  '2.7': { ls: 3, tf: 1, fill: 3 },
  '2.8': { wo: 2, sps: 3, fill: 3 },
  '3.1': { lw: 3, spw: 2, wo: 2, fill: 3 },
  '3.2': { fill: 5, tf: 2, wo: 2, ls: 0 },
  '3.3': { lw: 5, fill: 3, sps: 2, tf: 0 },   // telling the time: hear it
  '3.4': { mcm: 4, lw: 3, mcr: 3, fill: 3 },
  '3.5': { fill: 5, wo: 3, tf: 1 },
  '3.6': { wo: 4, fill: 4, sps: 2, tf: 0 },   // questions: build them
  '3.7': { fill: 4, tf: 3, wo: 2 },
  '3.8': { ls: 2, sps: 3, fill: 3, tf: 0 },
  '4.1': { mcm: 4, lw: 3, fill: 3, sps: 1 },
  '4.2': { fill: 3, ls: 2, mcr: 3 },
  '4.3': { lw: 3, fill: 3, mcr: 3 },
  '4.4': { fill: 5, wo: 2, tf: 2 },
  '4.5': { fill: 4, ls: 2, wo: 3 },
  '4.6': { mcm: 4, mcr: 3, fill: 2, wo: 1 },
  '4.7': { fill: 5, wo: 3, tf: 1, sps: 2 },
  '4.8': { ls: 3, sps: 2, fill: 3, wo: 2 },
  '5.1': { mcm: 4, lw: 3, fill: 3, sps: 1 },
  '5.2': { fill: 4, mcr: 3, lw: 2 },
  '5.3': { lw: 4, fill: 3, mcm: 3 },
  '5.4': { sps: 3, wo: 2, fill: 3, ls: 1 },
  '5.5': { ls: 3, sps: 3, fill: 3, wo: 2 },
  '5.6': { wo: 4, sps: 3, fill: 3, ls: 2 },   // ordering: build and say
  '5.7': { mcm: 3, lw: 2, fill: 3, tf: 0 },
  '5.8': { ls: 3, sps: 3, wo: 3, fill: 3 },
  '6.1': { mcm: 4, mcr: 2, fill: 3, spw: 2 },
  '6.2': { lw: 3, fill: 3, mcr: 3, tf: 2 },
  '6.3': { ls: 2, wo: 3, sps: 3, fill: 3 },
  '6.4': { lw: 5, fill: 3, mcr: 2, sps: 2 },  // prices: hear them
  '6.5': { wo: 3, sps: 3, fill: 4, ls: 2 },
  '6.6': { fill: 5, wo: 3, tf: 2 },
  '6.7': { ls: 3, sps: 3, fill: 3, wo: 2 },
  '6.8': { ls: 2, fill: 4, sps: 2, wo: 2 },
  '7.1': { mcm: 4, lw: 3, fill: 3, mcr: 2 },
  '7.2': { fill: 4, wo: 2, ls: 2, sps: 2 },
  '7.3': { wo: 4, ls: 3, fill: 4, sps: 2 },   // directions: listen and build
  '7.4': { ls: 3, sps: 3, wo: 2, fill: 3 },
  '7.5': { lw: 3, mcr: 3, fill: 3, wo: 2 },
  '7.6': { ls: 3, sps: 3, fill: 3, wo: 2 },
  '7.7': { sps: 4, ls: 3, fill: 3, wo: 1 },
  '7.8': { ls: 2, sps: 3, fill: 3, tf: 2 },
  '8.1': { mcm: 4, mcr: 3, fill: 3, sps: 1 },
  '8.2': { ls: 2, sps: 2, fill: 3, wo: 2 },
  '8.3': { lw: 3, fill: 4, mcm: 3 },
  '8.4': { wo: 3, fill: 3, ls: 2, sps: 2 },
  '8.5': { mcm: 4, lw: 3, mcr: 3, fill: 2 },
  '8.6': { lw: 4, fill: 3, wo: 3, sps: 2 },
  '8.7': { sps: 3, ls: 2, fill: 3, wo: 3 },
  '8.8': { wo: 3, sps: 4, fill: 3, tf: 1 },
  '9.1': { ls: 4, sps: 4, fill: 3, wo: 2 },   // phone: listen and speak
  '9.2': { wo: 3, fill: 3, ls: 2, sps: 2 },
  '9.3': { lw: 3, fill: 4, wo: 2, sps: 1 },
  '9.4': { ls: 3, sps: 3, fill: 3, tf: 1 },
  '9.5': { fill: 4, ls: 3, sps: 3, wo: 2 },
  '9.6': { wo: 4, sps: 3, fill: 3, ls: 1 },
  '9.7': { sps: 4, ls: 2, fill: 3, wo: 2 },
  '9.8': { tf: 3, ls: 3, fill: 3, sps: 2 },
  '10.1': { fill: 5, wo: 3, ls: 2, tf: 1 },
  '10.2': { fill: 5, wo: 2, tf: 2, sps: 2 },
  '10.3': { fill: 5, ls: 2, wo: 3, tf: 0 },
  '10.4': { wo: 3, fill: 4, sps: 2, tf: 2 },
  '10.5': { mcm: 4, lw: 3, fill: 3, mcr: 3 },
  '10.6': { ls: 3, sps: 3, fill: 3, wo: 2 },
  '10.7': { fill: 5, wo: 3, ls: 2, tf: 1 },
  '10.8': { sps: 4, ls: 3, fill: 3, tf: 2 },
};
