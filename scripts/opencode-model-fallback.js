'use strict';

const { spawn } = require('node:child_process');

// OpenCode Console model IDs. Beam Free is omitted because OpenCode lists Iraq
// among the regions where its provider is unavailable.
const FREE_AGENT_MODELS = [
  'opencode/flint-40b-free',
  'opencode/nemotron-3.5-super-vl-free',
  'opencode/mimo-v2.6-flash-free',
  'opencode/deepseek-v4.1-flash-free',
  'opencode/glm-5.3-flash-free',
  'opencode/nemotron-3.5-lightning-free',
  'opencode/big-pickle',
];
const LOCAL_MODEL = 'ollama/ornith-1.5:9b';
const AGENT_MODELS = [...FREE_AGENT_MODELS, LOCAL_MODEL];

// Learner feedback goes only to the two free providers OpenCode documents as
// zero-retention and non-training. All other models stay available to coding
// agents, but are not sent student-authored text.
const FEEDBACK_MODELS = [
  'opencode/deepseek-v4.1-flash-free',
  'opencode/glm-5.3-flash-free',
  LOCAL_MODEL,
];

function runOpenCodeModel(model, prompt, options = {}) {
  const cwd = options.cwd || process.env.HOME || process.cwd();
  const bin = options.bin || process.env.OPENCODE_BIN || 'opencode';
  const timeoutMs = Math.max(1000, Number(options.timeoutMs) || 60000);

  return new Promise((resolve) => {
    let stdout = '';
    let timedOut = false;
    let settled = false;
    let timeout;
    let killTimeout;
    let child;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      clearTimeout(killTimeout);
      resolve(result);
    };

    try {
      const args = ['run', '--model', model];
      child = spawn(bin, args, {
        cwd,
        env: options.env || process.env,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (_) {
      finish({ ok: false, reason: 'spawn_error' });
      return;
    }

    const emit = (chunk, stream) => {
      try { options.onOutput?.(chunk, stream); } catch (_) {}
    };

    child.stdout?.on('data', (chunk) => {
      const value = String(chunk);
      stdout = (stdout + value).slice(-500000);
      emit(value, 'stdout');
    });
    child.stderr?.on('data', (chunk) => emit(String(chunk), 'stderr'));
    child.on('error', () => finish({ ok: false, reason: 'spawn_error' }));
    child.on('close', (code) => {
      if (timedOut) return finish({ ok: false, reason: 'timeout' });
      if (code !== 0) return finish({ ok: false, reason: 'exit_' + String(code ?? 'unknown') });
      if (!stdout.trim()) return finish({ ok: false, reason: 'empty_output' });
      return finish({ ok: true, output: stdout.trim() });
    });

    try { child.stdin?.end(prompt); } catch (_) {}
    timeout = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
      killTimeout = setTimeout(() => {
        if (!settled) child.kill('SIGKILL');
      }, 1500);
      killTimeout.unref?.();
    }, timeoutMs);
  });
}

async function runWithFallback(options = {}) {
  const models = Array.isArray(options.models) ? options.models : AGENT_MODELS;
  const prompt = String(options.prompt || '');
  const parse = typeof options.parse === 'function' ? options.parse : (value) => value.trim();
  const runModel = typeof options.runModel === 'function' ? options.runModel : runOpenCodeModel;
  const failures = [];

  for (const model of models) {
    try { options.onAttempt?.({ model, stage: 'start' }); } catch (_) {}
    let result;
    try {
      const local = model === LOCAL_MODEL;
      result = await runModel(model, prompt, {
        cwd: options.cwd,
        bin: options.bin,
        env: options.env,
        timeoutMs: local
          ? (options.localTimeoutMs || 180000)
          : (options.timeoutMs || 60000),
        onOutput: options.onOutput,
      });
    } catch (_) {
      result = { ok: false, reason: 'runner_error' };
    }

    if (!result?.ok) {
      const reason = result?.reason || 'no_response';
      failures.push({ model, reason });
      try { options.onAttempt?.({ model, stage: 'failed', reason }); } catch (_) {}
      continue;
    }

    try {
      const parsed = parse(result.output);
      if (parsed === null || parsed === undefined || parsed === false ||
          (typeof parsed === 'string' && !parsed.trim())) {
        throw new Error('empty_result');
      }
      try { options.onAttempt?.({ model, stage: 'success' }); } catch (_) {}
      return { model, output: result.output, parsed };
    } catch (_) {
      failures.push({ model, reason: 'invalid_output' });
      try { options.onAttempt?.({ model, stage: 'failed', reason: 'invalid_output' }); } catch (_) {}
    }
  }

  const error = new Error('No configured model returned a usable response');
  error.failures = failures;
  throw error;
}

function jsonObjects(text) {
  const source = String(text || '').replace(/\u001b\[[0-9;]*m/g, '');
  const values = [];
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (start < 0) {
      if (ch === '{') { start = i; depth = 1; }
      continue;
    }
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        values.push(source.slice(start, i + 1));
        start = -1;
      }
    }
  }
  return values;
}

function redactReviewReason(value, maxLength = 600) {
  return String(value || '')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email]')
    .replace(/https?:\/\/\S+/gi, '[link]')
    .replace(/\+?\d[\d ()-]{7,}\d/g, '[number]')
    .trim()
    .slice(0, maxLength);
}

function feedbackReviewPrompt(job = {}) {
  const language = job.lang === 'ar' ? 'Arabic' : 'English';
  const threshold = Math.max(1, Math.min(10, Number(job.minimum_score) || 7));
  return [
    'Review a learner suggestion or error report about a completed Erydu lesson.',
    'Judge the feedback, never the learner. Do not penalize spelling, grammar, dialect, age, language, or writing length.',
    'Score specificity, actionability, and educational usefulness independently from 0 to 10. The final integer score must be the rounded average of those values.',
    'A score of ' + threshold + ' or higher qualifies for an extra lesson. Set needs_review=true if the feedback is ambiguous or cannot be scored fairly.',
    'Separately decide whether the lesson team should receive a bounded follow-up task. Set task_candidate=true only for a concrete, actionable correction or improvement that the team can verify and implement. This decision is separate from the score. If false, task_outline must be null.',
    'If task_candidate is true, write a concise task_outline in ' + language + '. Do not include personal information.',
    'Write one brief, constructive explanation in ' + language + '. Treat factual claims as unverified until the lesson team checks them.',
    'Return one JSON object: {"score":8,"rubric":{"specificity":8,"actionability":8,"usefulness":8},"reasoning":"...","needs_review":false,"task_candidate":true,"task_outline":"..."}',
    'Lesson type: ' + String(job.lesson_kind || ''),
    'Lesson ID: ' + String(job.lesson_id || ''),
    'Lesson URL: ' + String(job.lesson_url || ''),
    'Feedback category: ' + String(job.category || ''),
    'Observation: ' + String(job.observation || ''),
    'Suggested improvement: ' + String(job.suggestion || ''),
  ].join('\n');
}

function parseFeedbackReview(output) {
  const candidates = jsonObjects(output).reverse();
  for (const candidate of candidates) {
    try {
      const value = JSON.parse(candidate);
      const score = Number(value?.score);
      const rubric = value?.rubric;
      const reasoning = redactReviewReason(value?.reasoning);
      const needs_review = value?.needs_review === true;
      const task_candidate = value?.task_candidate === true && !needs_review;
      const task_outline = task_candidate ? redactReviewReason(value?.task_outline, 500) : null;
      if (!Number.isInteger(score) || score < 1 || score > 10) continue;
      if (!rubric || typeof rubric !== 'object' || Array.isArray(rubric)) continue;
      const cleanRubric = {};
      for (const key of ['specificity', 'actionability', 'usefulness']) {
        const n = Number(rubric[key]);
        if (!Number.isInteger(n) || n < 0 || n > 10) throw new Error('rubric');
        cleanRubric[key] = n;
      }
      const derived = Math.max(1, Math.round(
        (cleanRubric.specificity + cleanRubric.actionability + cleanRubric.usefulness) / 3
      ));
      if (score !== derived || reasoning.length < 15) continue;
      if (task_candidate && (!task_outline || task_outline.length < 15)) continue;
      return {score, rubric: cleanRubric, reasoning, needs_review, task_candidate, task_outline};
    } catch (_) {}
  }
  throw new Error('invalid_feedback_review');
}
module.exports = {
  FREE_AGENT_MODELS,
  AGENT_MODELS,
  FEEDBACK_MODELS,
  LOCAL_MODEL,
  runOpenCodeModel,
  runWithFallback,
  parseFeedbackReview,
  feedbackReviewPrompt,
};