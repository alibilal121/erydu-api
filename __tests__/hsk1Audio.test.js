const { clipFile, clipUrl, textOfOldUrl, clips, BASE_URL } = require('../scripts/hsk1-audio');
const { buildContent } = require('../scripts/seed-hsk1');

test('a text always maps to the same file, and different texts to different files', () => {
  expect(clipFile('你好')).toBe(clipFile('你好'));
  expect(clipFile('你好')).toMatch(/^[0-9a-f]{12}\.mp3$/);
  expect(clipFile('你好')).not.toBe(clipFile('你'));
  expect(clipUrl('你好')).toBe(BASE_URL + clipFile('你好'));
});

test('the old text-to-speech link is recognised and its text recovered; other links are left alone', () => {
  const old = 'https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=' + encodeURIComponent('你好');
  expect(textOfOldUrl(old)).toBe('你好');
  expect(textOfOldUrl(clipUrl('你好'))).toBeNull();
  expect(textOfOldUrl('https://erydu.com/uploads/a.mp3')).toBeNull();
  expect(textOfOldUrl(null)).toBeNull();
});

test('the seed points every audio link at a clip file that the generator list contains', () => {
  const list = clips();
  const byText = new Map(list.map((c) => [c.text, c]));
  const c = buildContent();
  const rows = [...c.vocabulary, ...c.exercises].filter((r) => r.audio_url);
  expect(rows.length).toBeGreaterThan(500);
  for (const r of rows) {
    expect(r.audio_text).toBeTruthy();
    expect(r.audio_url).toBe(byText.get(r.audio_text).url);
    expect(r.audio_url.startsWith(BASE_URL)).toBe(true);
  }
  expect(new Set(list.map((x) => x.file)).size).toBe(list.length); // no two texts share a file
  expect(list.length).toBe(179);
});
