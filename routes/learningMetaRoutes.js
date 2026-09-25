const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ============================================================================
// TAGS
// ============================================================================

router.get('/tags', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tags ORDER BY name');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/tags', async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    const [result] = await db.query(
      'INSERT INTO tags (name, color) VALUES (?, ?)',
      [name, color || '#6C5CE7']
    );
    res.status(201).json({ id: result.insertId, name, color: color || '#6C5CE7' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Tag exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/tags/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM tags WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Attach tag to entity
router.post('/tags/attach', async (req, res) => {
  try {
    const { tag_id, entity_type, entity_id } = req.body;
    await db.query(
      `INSERT IGNORE INTO content_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)`,
      [tag_id, entity_type, entity_id]
    );
    res.json({ message: 'Attached' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Detach
router.post('/tags/detach', async (req, res) => {
  try {
    const { tag_id, entity_type, entity_id } = req.body;
    await db.query(
      `DELETE FROM content_tags WHERE tag_id = ? AND entity_type = ? AND entity_id = ?`,
      [tag_id, entity_type, entity_id]
    );
    res.json({ message: 'Detached' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get tags for entity
router.get('/tags/entity/:entityType/:entityId', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.* FROM tags t 
       JOIN content_tags ct ON t.id = ct.tag_id 
       WHERE ct.entity_type = ? AND ct.entity_id = ?`,
      [req.params.entityType, req.params.entityId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// PREREQUISITES
// ============================================================================

router.get('/prerequisites/:entityType/:entityId', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM prerequisites WHERE entity_type = ? AND entity_id = ?`,
      [req.params.entityType, req.params.entityId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/prerequisites', async (req, res) => {
  try {
    const { entity_type, entity_id, requires_type, requires_id } = req.body;
    if (!entity_type || !entity_id || !requires_type || !requires_id) {
      return res.status(400).json({ error: 'All fields required' });
    }
    await db.query(
      `INSERT IGNORE INTO prerequisites (entity_type, entity_id, requires_type, requires_id)
       VALUES (?, ?, ?, ?)`,
      [entity_type, entity_id, requires_type, requires_id]
    );
    res.json({ message: 'Prerequisite added' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/prerequisites/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM prerequisites WHERE id = ?', [req.params.id]);
    res.json({ message: 'Removed' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
