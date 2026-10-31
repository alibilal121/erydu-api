'use strict';

// Admin scenario authoring validation. Keep unreviewed scenarios as drafts,
// never publish blank AI prompts or a scenario linked to a missing course.
const fields = Object.freeze([
  'course_id', 'title', 'title_ar', 'description', 'description_ar',
  'character_name', 'character_avatar', 'setting_description', 'system_prompt',
  'starter_message', 'starter_hint', 'xp_reward', 'difficulty', 'order_number',
  'is_published',
]);
const lengths = {
  course_id: 50, title: 200, title_ar: 255, description_ar: 500,
  character_name: 100, character_avatar: 10,
};
function normalizeScenario(input, { creating = false, prior = {} } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Invalid scenario body');
  const result = { ...prior };
  if (creating) {
    const id = String(input.id || '').trim();
    if (!/^[a-zA-Z0-9_-]{2,50}$/.test(id)) throw new Error('Invalid scenario ID');
    result.id = id;
  }
  for (const key of fields) {
    if (!Object.hasOwn(input, key)) continue;
    if (key === 'is_published') {
      if (input[key] !== true && input[key] !== false && input[key] !== 0 && input[key] !== 1)
        throw new Error('Invalid publication flag');
      result[key] = input[key] === true || input[key] === 1 ? 1 : 0;
      continue;
    }
    if (['xp_reward', 'difficulty', 'order_number'].includes(key)) {
      const n = Number(input[key]);
      if (!Number.isInteger(n) || n < 0 || n > 100000 ||
          (key === 'difficulty' && (n < 1 || n > 5))) {
        throw new Error('Invalid ' + key);
      }
      result[key] = n;
      continue;
    }
    if (input[key] != null && typeof input[key] !== 'string')
      throw new Error('Invalid ' + key);
    const value = typeof input[key] === 'string' ? input[key].trim() : '';
    if (lengths[key] && value.length > lengths[key]) throw new Error('Too long: ' + key);
    if (value.length > 16000) throw new Error('Too long: ' + key);
    result[key] = value || null;
  }
  if (creating) {
    if (!Object.hasOwn(result, 'is_published')) result.is_published = 0;
    result.xp_reward ??= 30;
    result.difficulty ??= 1;
    result.order_number ??= 0;
  }
  for (const key of ['course_id', 'title', 'character_name', 'system_prompt', 'starter_message']) {
    if (!result[key] || !String(result[key]).trim()) throw new Error('Required field: ' + key);
  }
  if (!/^[a-zA-Z0-9_-]{1,50}$/.test(result.course_id))
    throw new Error('Invalid course ID');
  return result;
}
module.exports = { fields, normalizeScenario };
