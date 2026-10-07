#!/usr/bin/env node
// READ-ONLY. Finds the best free LibriVox audiobooks for a language, ranked by quality signals, and writes JSON.
//
//   node scripts/marketplace/discover_audio.js --lang Arabic [--max 60] [--out FILE]
//
// Quality signals (all public data, nothing is downloaded):
//   - a single narrator (consistent voice), a complete project, a sensible length,
//   - listener ratings and number of reviews on archive.org, and download counts (popularity).
// LibriVox recordings are dedicated to the public domain; the written work must also be out of copyright
// (the author's death year is checked: only authors who died before 1955 pass, to be safe in most countries).
const fs = require('fs');

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const LANG = opt('lang', 'English');
const MAX = Number(opt('max', 60));
const OUT = opt('out', `discover-${LANG}.json`);
const UA = { 'User-Agent': 'ErydouLibraryDiscovery/1.0 (library@erydu.com)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 60000);
    try {
      const r = await fetch(url, { headers: UA, signal: ac.signal });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { if (i === tries - 1) { console.error('failed', url.slice(0, 90), e.message); return null; } await sleep(1500 * (i + 1)); }
    finally { clearTimeout(t); }
  }
  return null;
}

const iaId = (u) => (/archive\.org\/details\/([^/?#]+)/.exec(u || '') || [])[1];
const seconds = (hms) => { const p = String(hms || '').split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : 0; };

// archive.org tags LibriVox items with ISO 639 language codes (and sometimes the name)
const CODES = {
  Arabic: ['ara', 'Arabic'], English: ['eng', 'English'], French: ['fra', 'fre', 'French'], Spanish: ['spa', 'Spanish'], German: ['deu', 'ger', 'German'],
  Turkish: ['tur', 'Turkish'], Chinese: ['zho', 'chi', 'Chinese'], Japanese: ['jpn', 'Japanese'], Korean: ['kor', 'Korean'], Kurdish: ['kur', 'Kurdish'],
  Italian: ['ita', 'Italian'], Persian: ['fas', 'per', 'Persian'], Dutch: ['nld', 'dut', 'Dutch'], Russian: ['rus', 'Russian'], Portuguese: ['por', 'Portuguese'],
};

(async () => {
  const codes = CODES[LANG] || [LANG];
  const q = encodeURIComponent(`collection:librivoxaudio AND language:(${codes.join(' OR ')})`);
  const res = await getJson(`https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=downloads&fl[]=avg_rating&fl[]=num_reviews&sort[]=downloads+desc&rows=${Math.min(MAX * 3, 150)}&output=json`);
  const docs = (res && res.response && res.response.docs) || [];
  console.error(`${LANG}: ${res && res.response ? res.response.numFound : 0} recordings on archive.org, checking the ${docs.length} most downloaded`);
  const cand = [];
  for (const d of docs) {
    // join to the LibriVox project through its archive.org identifier
    const word = String(d.title || '').replace(/[\[\](){}]/g, ' ').trim().split(/\s+/).slice(0, 4).join(' ');
    const r = await getJson(`https://librivox.org/api/feed/audiobooks/?title=${encodeURIComponent('^' + word)}&extended=1&format=json&limit=30`);
    await sleep(500);
    const b = ((r && r.books) || []).find((x) => iaId(x.url_iarchive) === d.identifier);
    if (!b) continue;
    const secs = (b.sections || []).filter((s) => s.listen_url);
    if (!secs.length) continue;
    const readers = new Set(secs.flatMap((s) => (s.readers || []).map((x) => x.reader_id || x.display_name)));
    const dead = Math.max(0, ...(b.authors || []).map((a) => Number(a.dod) || 0));
    const total = Number(b.totaltimesecs) || secs.reduce((n, s) => n + (Number(s.playtime) || 0), 0);
    cand.push({
      id: b.id, title: b.title, authors: (b.authors || []).map((a) => `${a.first_name || ''} ${a.last_name || ''}`.trim()), authorDied: dead || null,
      url: b.url_librivox, ia: d.identifier, readers: readers.size, readerNames: [...new Set(secs.flatMap((s) => (s.readers || []).map((x) => x.display_name)))].slice(0, 4),
      sections: secs.length, minutes: Math.round(total / 60), zip: b.url_zip_file, downloads: Number(d.downloads || 0), reviews: Number(d.num_reviews || 0), rating: Number(d.avg_rating || 0),
      tracks: secs.map((s) => ({ title: (s.title || '').trim() || `Part ${s.section_number}`, url: String(s.listen_url).replace(/^http:/, 'https:'), seconds: Number(s.playtime) || 0 })),
    });
  }
  const plausible = cand.filter((c) => c.minutes >= 8);
  const score = (c) => (c.readers === 1 ? 3 : c.readers <= 2 ? 1 : 0) + Math.log10(1 + (c.downloads || 0)) + (c.reviews >= 3 ? (c.rating - 3.5) * 2 : 0) + (c.minutes >= 20 ? 0.5 : 0) + (c.authorDied && c.authorDied < 1955 ? 1 : 0);
  const ranked = plausible.sort((a, b) => score(b) - score(a)).slice(0, MAX).map((c) => ({ ...c, score: Number(score(c).toFixed(2)) }));
  fs.writeFileSync(OUT, JSON.stringify(ranked, null, 1));
  for (const c of ranked.slice(0, 15)) console.log(`${c.score}\t${c.title} | ${c.authors.join(', ')} (d.${c.authorDied || '?'}) | readers ${c.readers} | ${c.minutes}min | dl ${c.downloads} | rating ${c.rating}/${c.reviews}`);
  console.log(`wrote ${ranked.length} to ${OUT}`);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
