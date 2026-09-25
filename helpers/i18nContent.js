// Localize DB content rows: when lang=ar, prefer *_ar column, else fall back.
// Deletes the *_ar keys from output so the frontend sees one field.

function pickLang(row, field, lang) {
  if (!row) return undefined;
  if (lang === 'ar' && row[`${field}_ar`]) return row[`${field}_ar`];
  return row[field];
}

function localizeRow(row, fields, lang) {
  if (!row) return row;
  const out = { ...row };
  for (const f of fields) {
    if (f in row || `${f}_ar` in row) {
      out[f] = pickLang(row, f, lang);
    }
    delete out[`${f}_ar`];
  }
  return out;
}

function localizeRows(rows, fields, lang) {
  return rows.map(r => localizeRow(r, fields, lang));
}

// Get lang from request: ?lang=ar → 'ar', else 'en'
function getLang(req) {
  const l = String(req.query.lang || req.headers['x-lang'] || 'en').toLowerCase();
  return l === 'ar' ? 'ar' : 'en';
}

module.exports = { pickLang, localizeRow, localizeRows, getLang };
