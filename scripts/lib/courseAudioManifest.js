'use strict';
const { createHash } = require('node:crypto');
const normalized = value => typeof value === 'string' ? value.normalize('NFC').trim() : '';
function parsed(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return fallback; }
}
function staticRecording(value) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value, 'https://daybook.invalid');
    return url.protocol === 'https:' && !url.username && !url.password &&
      (value.startsWith('/') || value.startsWith('https://')) && !value.startsWith('//') &&
      !/(^|\.)streamelements\.com$/i.test(url.hostname) && !/(?:^|\/)tts(?:\/|\.|$)/i.test(url.pathname) &&
      /\.(mp3|wav|ogg|m4a|webm)$/i.test(url.pathname);
  } catch { return false; }
}
function keyFor(locale, text) {
  return createHash('sha256').update(JSON.stringify([locale, normalized(text)])).digest('hex');
}
function buildManifest(input) {
  const courses = new Map(input.courses.map(c => [c.id, c]));
  const vocabulary = new Map(input.vocabulary.map(v => [v.id, v]));
  const courseLocales = new Map();
  for (const e of input.exercises) {
    const lang = parsed(e.metadata, {}).lang;
    if (typeof lang === 'string' && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(lang)) {
      if (!courseLocales.has(e.course_id)) courseLocales.set(e.course_id, new Set());
      courseLocales.get(e.course_id).add(lang);
    }
  }
  const slots = [], notices = [];
  function localeFor(courseId, metadata = {}) {
    if (typeof metadata.lang === 'string' && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(metadata.lang))
      return { locale: metadata.lang, locale_source: 'exercise_metadata' };
    const langs = [...(courseLocales.get(courseId) || [])];
    return langs.length === 1 ? { locale: langs[0], locale_source: 'inherited_existing_course_metadata' }
      : { locale: '', locale_source: 'requires_locale_review' };
  }
  function add(row, role, table, field, text, textSource, url, extra = {}) {
    const c = courses.get(row.course_id);
    if (!c) throw new Error('Orphan course reference');
    const locale = localeFor(row.course_id, extra.metadata);
    text = normalized(text);
    const ready = text && locale.locale && !extra.review_reason;
    const recordingKey = ready ? keyFor(locale.locale, text) : '';
    const urlStatus = staticRecording(url) ? 'stored_url_unchecked' : normalized(url) ? 'unsupported_url' : 'empty';
    slots.push({ slot_id: `${table}:${row.id}:${field}${extra.option_index == null ? '' : ':' + extra.option_index}`,
      course_id: c.id, language: c.language, level: c.level, published: !!c.is_published,
      unit_id: row.unit_id || '', lesson_id: row.lesson_id || '', source_id: row.id,
      role, table, field, option_index: extra.option_index ?? null,
      ...locale, text, text_source: textSource, recording_key: recordingKey,
      suggested_filename: recordingKey ? `${locale.locale}/${recordingKey}.mp3` : '',
      current_audio_url: normalized(url), url_status: urlStatus,
      status: !ready ? 'needs_text_or_locale_review' : extra.option_problem || (urlStatus === 'stored_url_unchecked' ? urlStatus : 'needs_recording'),
      review_reason: extra.review_reason || (!text ? 'No reliable target-language transcript' : !locale.locale ? 'Course has no single declared speech locale' : ''),
      attachment_supported: extra.attachment_supported !== false,
      client_note: extra.client_note || '',
    });
  }
  for (const v of input.vocabulary) {
    add(v, 'vocabulary_word', 'vocabulary', 'audio_url', v.word, 'vocabulary.word', v.audio_url);
    if (normalized(v.example_sentence)) notices.push({ course_id: v.course_id, source_id: v.id,
      role: 'vocabulary_example', text: v.example_sentence,
      reason: 'No separate example recording field in the verified vocabulary schema; do not put a sentence recording into the word audio_url.' });
  }
  function listeningText(e, m, opts) {
    const candidates = ['audio_text', 'transcript', 'target_text'].filter(k => normalized(m[k]));
    if (new Set(candidates.map(k => normalized(m[k]))).size > 1)
      return ['', 'conflicting_metadata', 'Stored transcript fields disagree'];
    if (candidates.length) return [m[candidates[0]], `metadata.${candidates[0]}`, ''];
    // A meaning answer is support text. Recover its target only from a unique
    // declared vocabulary link whose stored meaning matches the answer exactly.
    if (/\bmeaning\b/i.test(e.question || '')) {
      const linked = Array.isArray(m.vocab_ids) ? m.vocab_ids.map(id => vocabulary.get(id)).filter(Boolean) : [];
      const matches = linked.filter(v => v.course_id === e.course_id &&
        [v.translation, v.translation_ar].some(t => normalized(t) === normalized(e.correct_answer)));
      const words = [...new Set(matches.map(v => normalized(v.word)))];
      return words.length === 1 ? [words[0], 'unique_linked_vocabulary_meaning', '']
        : ['', 'unresolved_meaning', 'Meaning answer is not a reliable recording transcript'];
    }
    const spanishCheckpoint = m.lang === 'es-ES' && e.question === 'Listen again and choose the correct sentence.';
    if ((spanishCheckpoint || /\b(choose|select)\b.*\b(sentence|expression|word|phrase)\b.*\b(hear|exact)|\bexact\b.*\b(expression|sentence|word|phrase)\b/i.test(e.question || '')) &&
        opts.some(o => normalized(typeof o === 'string' ? o : o?.text) === normalized(e.correct_answer)))
      return [e.correct_answer, 'exact_target_option_prompt', ''];
    return ['', 'unresolved', 'No transcript or unambiguous target-language listening prompt'];
  }
  for (const e of input.exercises) {
    const m = parsed(e.metadata, {}), optsRaw = parsed(e.options, []);
    const opts = Array.isArray(optsRaw) ? optsRaw : [];
    if (e.type === 'listening') {
      const [text, source, reason] = listeningText(e, m, opts);
      add(e, 'listening_prompt', 'exercises', 'audio_url', text, source, e.audio_url, { metadata: m, review_reason: reason });
    } else if (['speaking', 'speak'].includes(e.type)) {
      const transcript = normalized(m.transcript || m.target_text || m.audio_text);
      const answer = normalized(e.correct_answer);
      const conflict = transcript && answer && transcript !== answer;
      add(e, 'speaking_example', 'exercises', 'audio_url', conflict ? '' : transcript || answer,
        transcript ? 'metadata_target' : 'correct_answer_speaking_target', e.audio_url,
        { metadata: m, review_reason: conflict ? 'Speaking target and correct answer disagree' : '',
          client_note: 'Reference audio only; recording does not provide pronunciation grading. Flutter exercise playback still needs device verification.' });
    } else if (normalized(m.audio_text || m.transcript) || normalized(e.audio_url)) {
      const conflict = normalized(m.audio_text) && normalized(m.transcript) && normalized(m.audio_text) !== normalized(m.transcript);
      const quoted = (e.question || '').match(/^What does ["“]([^"”]+)["”] mean\?/);
      const linkedWord = quoted && Array.isArray(m.vocab_ids) && m.vocab_ids.some(id => {
        const v = vocabulary.get(id);
        return v && v.course_id === e.course_id && normalized(v.word) === normalized(quoted[1]) &&
          [v.translation,v.translation_ar].some(t=>normalized(t)===normalized(e.correct_answer));
      }) ? quoted[1] : '';
      add(e, 'exercise_prompt', 'exercises', 'audio_url', conflict ? '' : m.audio_text || m.transcript || linkedWord,
        m.audio_text || m.transcript ? 'declared_metadata_transcript' : linkedWord ? 'quoted_target_verified_against_linked_vocabulary' : 'unresolved', e.audio_url, { metadata:m,
          review_reason: conflict ? 'Stored transcript fields disagree' : '' });
    }
    if (!['multiple-choice', 'listening', 'fill-blank', 'word-order', 'matching', 'match'].includes(e.type) || !opts.length) continue;
    const matching = ['match', 'matching'].includes(e.type);
    const meaningBank = /\bmean(?:ing|s)?\b|\bdefinition\b/i.test(e.question || '') && !matching;
    const knownWords = new Set(input.vocabulary.filter(v => v.course_id === e.course_id).map(v => normalized(v.word)));
    const explicitTarget = matching || e.type === 'word-order' || (!meaningBank &&
      (e.type === 'fill-blank' || /\b(expression|sentence|in (?:Spanish|Chinese|English|Arabic|Turkish|French|German|Japanese|Korean)|Japanese expression|Korean expression)\b/i.test(e.question || '')));
    const eligible = opts.map((option, index) => ({ text: typeof option === 'string' ? option : option?.text, index }))
      .filter(o => !matching || o.index % 2 === 0);
    // If the bank's language is uncertain, report it for review rather than
    // assigning target-language speech to English/Arabic meaning distractors.
    for (const option of eligible) {
      const target = !meaningBank && (explicitTarget || eligible.every(o => knownWords.has(normalized(o.text))));
      const records = Array.isArray(m.option_audio) ? m.option_audio.filter(r => normalized(r?.text) === normalized(option.text)) : [];
      const valid = records.filter(r => r.reviewed === true && r.lang === m.lang && staticRecording(r.audio_url));
      const problem = valid.length > 1 ? 'ambiguous_option_recording' : records.length && valid.length !== 1 ? 'option_recording_needs_review' : '';
      add(e, 'option_word_or_phrase', 'exercises', 'metadata.option_audio', option.text, `options[${option.index}]`,
        valid.length === 1 ? valid[0].audio_url : '', { metadata: m, option_index: option.index,
          option_problem: problem, review_reason: !target ? meaningBank ? 'Support-language meaning option; decide whether support audio is desired and declare its own locale' : 'Option bank language not established' : '',
          client_note: 'Current web playback requires explicit metadata.lang and every eligible target option to have exactly one reviewed record. Locale inheritance in this report does not activate playback. Flutter option audio is separate unfinished work.' });
    }
  }
  for (const p of input.speaking_prompts || []) add(p, 'speaking_reference', 'speaking_prompts', 'example_audio_url',
    p.target_text, 'speaking_prompts.target_text', p.example_audio_url,
    { client_note: 'A model/reference recording, never a learner submission. No prompt-update endpoint was verified.' });
  for (const line of input.story_lines || []) add(line, 'story_line', 'story_lines', 'audio_url',
    line.line_text, 'story_lines.line_text', line.audio_url);
  for (const line of input.radio_lines || []) add(line, 'radio_line', 'radio_lines', 'audio_url',
    line.text, 'radio_lines.text', line.audio_url);
  const recordings = new Map();
  for (const s of slots) {
    if (!s.recording_key) continue;
    if (!recordings.has(s.recording_key)) recordings.set(s.recording_key, {
      recording_key: s.recording_key, locale: s.locale, text: s.text,
      suggested_filename: s.suggested_filename, slots: [], missing_slots: 0, stored_urls_unchecked: [],
      new_audio_url: '', pronunciation_reviewed: false, reviewer: '', provenance: '', reuse_rights: '',
    });
    const r = recordings.get(s.recording_key);
    r.slots.push(s.slot_id);
    if (s.status !== 'stored_url_unchecked') r.missing_slots++;
    if (s.current_audio_url && s.url_status === 'stored_url_unchecked' && !r.stored_urls_unchecked.includes(s.current_audio_url))
      r.stored_urls_unchecked.push(s.current_audio_url);
  }
  slots.sort((a,b) => a.slot_id.localeCompare(b.slot_id));
  const grouped = [...recordings.values()].sort((a,b) => a.locale.localeCompare(b.locale) || a.text.localeCompare(b.text) || a.recording_key.localeCompare(b.recording_key));
  const byCourse = [...courses.values()].map(c => {
    const own = slots.filter(s => s.course_id === c.id);
    return { course_id: c.id, language: c.language, slots: own.length,
      needs_recording: own.filter(s => !['stored_url_unchecked','needs_text_or_locale_review'].includes(s.status)).length,
      needs_review: own.filter(s => s.status === 'needs_text_or_locale_review').length,
      stored_urls_unchecked: own.filter(s => s.status === 'stored_url_unchecked').length };
  });
  return { schema_version: 1, generated_at: new Date().toISOString(), read_only: true,
    limitations: ['No recording URL was fetched or quality/licence approved.', 'No course rows or learner records were written/read.',
      'Inherited locales are existing metadata, not a new dialect decision.', 'Examples without an audio field and Hear-it clip production are separate work.'],
    summary: { courses: courses.size, slots: slots.length, unique_text_locale_pairs: grouped.length,
      unique_pairs_with_missing_slots: grouped.filter(r => r.missing_slots > 0).length, by_course: byCourse },
    recordings: grouped, slots, notices };
}
function csv(rows, columns) {
  const cell = value => {
    let text = String(value ?? '');
    if (/^[=+@\t\r-]/.test(text)) text = "'" + text; // spreadsheet formula protection; JSON retains exact text
    return '"' + text.replace(/"/g, '""') + '"';
  };
  return columns.map(cell).join(',') + '\r\n' + rows.map(r => columns.map(k => cell(r[k])).join(',')).join('\r\n') + '\r\n';
}
module.exports = { normalized, staticRecording, keyFor, buildManifest, csv };
