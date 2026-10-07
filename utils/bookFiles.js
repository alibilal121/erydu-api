// What counts as a readable book file, decided from the file's own bytes (never from the name alone).
const path = require('path');

const FILE_TYPES = { pdf: 'application/pdf', epub: 'application/epub+zip', txt: 'text/plain; charset=utf-8' };

function kindOf(buf, name) {
  const ext = path.extname(name || '').toLowerCase().slice(1);
  if (ext === 'pdf' && buf.slice(0, 5).toString() === '%PDF-') return 'pdf';
  if (ext === 'epub' && buf.slice(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) && buf.slice(0, 120).toString('latin1').includes('mimetype')) return 'epub';
  if (ext === 'txt' && !buf.includes(0)) return 'txt';
  return null;
}

module.exports = { FILE_TYPES, kindOf };
