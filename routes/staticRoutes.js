/**
 * Serves files from /path/to/local/workspace/realtime.erydu.com/media
 * at URL path /media/*
 */
const express = require('express');
const router = express.Router();
const path = require('path');

const MEDIA_ROOT = '/path/to/local/workspace/realtime.erydu.com/media';

router.get('/*', (req, res, next) => {
  const subPath = req.params[0] || '';
  // Security: block path traversal
  if (subPath.includes('..')) {
    return res.status(400).end();
  }
  const fullPath = path.join(MEDIA_ROOT, subPath);

  res.sendFile(fullPath, (err) => {
    if (err) next();
  });
});

module.exports = router;
