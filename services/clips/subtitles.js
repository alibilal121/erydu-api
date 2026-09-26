// services/clips/subtitles.js
// ─────────────────────────────────────────────────────────────
// Parse SRT and WebVTT subtitle files into timed lines.
// Tolerant of what real files contain: BOM, CRLF, missing cue
// numbers, hour-less timestamps, comma or dot milliseconds, VTT
// headers / NOTE / STYLE / REGION blocks, cue settings, inline tags
// (<i>, <c.x>, <00:00:01.000>, {\an8}) and multi-line cues.
// ─────────────────────────────────────────────────────────────

const TIME = String.raw`(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})`;
const ARROW = new RegExp(`^\\s*${TIME}\\s*-->\\s*${TIME}`);

function toMs(h, m, s, ms) {
  return ((Number(h || 0) * 60 + Number(m)) * 60 + Number(s)) * 1000 + Number(String(ms).padEnd(3, '0'));
}

function cleanText(lines) {
  return lines
    .join(' ')
    .replace(/\{\\[^}]*\}/g, '')            // ASS/SSA overrides {\an8}
    .replace(/<[^>]*>/g, '')                // <i>, <c.x>, <00:00:01.000>
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * @param {string} content  raw .srt or .vtt text
 * @param {{offsetMs?: number}} opts  shift every cue (e.g. subtitles made for a trimmed video)
 * @returns {{start_ms:number,end_ms:number,text:string}[]}
 */
function parseSubtitles(content, { offsetMs = 0 } = {}) {
  const src = String(content || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const blocks = src.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.trim() !== '');
    if (!lines.length) continue;
    const head = lines[0].trim();
    if (/^(WEBVTT|NOTE|STYLE|REGION)\b/.test(head)) continue;
    const arrowIdx = lines.findIndex((l) => ARROW.test(l));
    if (arrowIdx === -1) continue;
    const m = lines[arrowIdx].match(ARROW);
    const start = toMs(m[1], m[2], m[3], m[4]) + offsetMs;
    const end = toMs(m[5], m[6], m[7], m[8]) + offsetMs;
    const text = cleanText(lines.slice(arrowIdx + 1));
    if (!text || end <= start || start < 0) continue;
    cues.push({ start_ms: start, end_ms: end, text });
  }
  cues.sort((a, b) => a.start_ms - b.start_ms);
  // Rolling auto-captions repeat the previous line; drop exact consecutive duplicates.
  return cues.filter((c, i) => i === 0 || c.text !== cues[i - 1].text);
}

module.exports = { parseSubtitles };
