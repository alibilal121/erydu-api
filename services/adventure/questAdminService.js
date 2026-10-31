// services/adventure/questAdminService.js
// Admin CRUD for adventure_quests (list/get/create/update/remove)
const db = require('../../config/database');

const ALLOWED_FIELDS = [
  'code','title_ar','title_en','description_ar','location_id',
  'reward_xp','reward_gems','reward_item_id','chain_order','chain_group','status',
];

function safeJson(s) {
  if (s == null) return null;
  if (typeof s === 'object') return s;
  try { return JSON.parse(s); } catch { return null; }
}

const Quests = {
  async list() {
    const [rows] = await db.query(
      `SELECT * FROM adventure_quests ORDER BY chain_group ASC, chain_order ASC, title_en ASC`
    );
    return rows.map(r => ({ ...r, requirement_json: safeJson(r.requirement_json) }));
  },

  async get(id) {
    const [rows] = await db.query(`SELECT * FROM adventure_quests WHERE id = ?`, [id]);
    if (!rows.length) return null;
    const r = rows[0];
    r.requirement_json = safeJson(r.requirement_json);
    return r;
  },

  async create(body) {
    const {
      id, code, title_ar, title_en, description_ar, location_id,
      requirement_json, reward_xp, reward_gems, reward_item_id,
      chain_order, chain_group, status,
    } = body;
    if (!id || !code) throw new Error('id and code are required');
    await db.query(
      `INSERT INTO adventure_quests
       (id, code, title_ar, title_en, description_ar, location_id,
        requirement_json, reward_xp, reward_gems, reward_item_id,
        chain_order, chain_group, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, code, title_ar || null, title_en || null, description_ar || null,
        location_id || null,
        requirement_json ? JSON.stringify(requirement_json) : null,
        reward_xp ?? 0, reward_gems ?? 0, reward_item_id || null,
        chain_order ?? 0, chain_group || null, status || 'draft',
      ]
    );
    return this.get(id);
  },

  async update(id, patch) {
    const fields = [];
    const values = [];
    for (const key of ALLOWED_FIELDS) {
      if (key in patch) { fields.push(`${key} = ?`); values.push(patch[key]); }
    }
    if ('requirement_json' in patch) {
      fields.push('requirement_json = ?');
      values.push(patch.requirement_json ? JSON.stringify(patch.requirement_json) : null);
    }
    if (!fields.length) return this.get(id);
    values.push(id);
    await db.query(`UPDATE adventure_quests SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.get(id);
  },

  async remove(id) {
    const [r] = await db.query(`DELETE FROM adventure_quests WHERE id = ?`, [id]);
    return r.affectedRows > 0;
  },
};

module.exports = { Quests };
