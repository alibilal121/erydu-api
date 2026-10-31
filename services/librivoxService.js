// Finds the LibriVox recording (free, public-domain, human-read) for a book by exact title and author surname.
const UA = { 'User-Agent': 'ErydouLibrary/1.0 (library@erydu.com)' };
const norm = (t) => (t || '').toLowerCase().replace(/&amp;/g, '&').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const mainTitle = (t) => (t || '').split(/[;:(]/)[0].trim();
const stripArticle = (t) => t.replace(/^(the|a|an)\s+/i, '');
const surname = (a) => norm((a || '').split(',')[0].split(' ').pop()).split(' ').pop();

async function search(q) {
  const r = await fetch(`https://librivox.org/api/feed/audiobooks/?title=${encodeURIComponent('^' + q)}&extended=1&format=json&limit=25`, { headers: UA, signal: AbortSignal.timeout(60000) });
  if (!r.ok) return []; // LibriVox answers 404 when nothing matches
  const d = await r.json().catch(() => ({}));
  return d.books || [];
}

/** { url, tracks:[{title,url,seconds}], readers:[names], readerCount, minutes } or null */
async function find(title, authors) {
  const main = mainTitle(title).replace(/[^\w\s'’]/g, ' ').replace(/\s+/g, ' ').trim();
  const tries = [...new Set([main, stripArticle(main)])].filter((x) => x.length > 2);
  const want = norm(mainTitle(title));
  const sn = surname(authors);
  for (const q of tries) {
    for (const b of await search(q)) {
      if (b.language !== 'English') continue; // the API ignores a language filter; other languages are found through archive.org
      const got = norm(mainTitle(b.title));
      if (got !== want && stripArticle(got) !== stripArticle(want)) continue;
      const bookAuthors = (b.authors || []).map((a) => norm(`${a.first_name} ${a.last_name}`));
      if (!sn || !bookAuthors.some((a) => a.includes(sn))) continue;
      const secs = (b.sections || []).filter((s) => s.listen_url);
      if (!secs.length) continue;
      const tracks = secs.map((s) => ({ title: (s.title || '').trim() || `Part ${s.section_number}`, url: s.listen_url.replace(/^http:/, 'https:'), seconds: Number(s.playtime) || 0 }));
      const names = [...new Set(secs.flatMap((s) => (s.readers || []).map((x) => x.display_name)))];
      return { url: b.url_librivox, tracks, readers: names.slice(0, 6), readerCount: names.length, minutes: Math.round(tracks.reduce((n, t) => n + t.seconds, 0) / 60) };
    }
  }
  return null;
}

module.exports = { find, norm, surname };
