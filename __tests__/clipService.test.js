jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
const db = require('../config/database');
const Clips = require('../services/clips/clipService');

beforeEach(() => jest.resetAllMocks());

describe('youtubeId', () => {
  test.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?si=x', 'dQw4w9WgXcQ'],
    ['https://youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://vimeo.com/123', null],
  ])('%s', (url, id) => expect(Clips.youtubeId(url)).toBe(id));
});

describe('cleanVideo', () => {
  const base = { lang: 'Chinese', source: 'youtube', youtube_url: 'https://youtu.be/dQw4w9WgXcQ', title: 'Café talk', rights: 'own' };
  test('normalises a valid YouTube video', () => {
    expect(Clips.cleanVideo(base)).toMatchObject({ lang: 'zh', source: 'youtube', youtube_id: 'dQw4w9WgXcQ', media_url: null, rights: 'own' });
  });
  test('rights are mandatory', () => {
    expect(() => Clips.cleanVideo({ ...base, rights: undefined })).toThrow(/rights is required/);
  });
  test('uploads must point at our media or https', () => {
    expect(() => Clips.cleanVideo({ ...base, source: 'upload', media_url: 'javascript:alert(1)' })).toThrow(/media_url/);
    expect(Clips.cleanVideo({ ...base, source: 'upload', media_url: '/media/video/a.mp4' })).toMatchObject({ media_url: '/media/video/a.mp4', youtube_id: null });
  });
});

describe('cleanSegment', () => {
  test('builds search columns for the video language', () => {
    expect(Clips.cleanSegment({ start_ms: 0, end_ms: 1200, text: '我喜欢喝茶。' }, 'zh')).toMatchObject({ text_compact: '我喜欢喝茶' });
  });
  test('rejects bad timing and over-long lines', () => {
    expect(() => Clips.cleanSegment({ start_ms: 5, end_ms: 5, text: 'x' }, 'en')).toThrow(/timing/);
    expect(() => Clips.cleanSegment({ start_ms: 0, end_ms: 61000, text: 'x' }, 'en')).toThrow(/60 seconds/);
  });
});

describe('search', () => {
  const row = (id, videoId, t) => ({
    id, start_ms: 1000, end_ms: 2000, text: t, translation: null, romanization: null,
    video_id: videoId, lang: 'zh', source: 'youtube', youtube_id: 'dQw4w9WgXcQ', media_url: null,
    title: 'v', speaker: null, accent: null, level: null,
  });

  test('queries published clips in the language with an escaped pattern, caps per video, highlights', async () => {
    db.query
      .mockResolvedValueOnce([[{ total: 5 }]])
      .mockResolvedValueOnce([[row(1, 1, '茶'), row(2, 1, '喝茶'), row(3, 1, '我喝茶'), row(4, 1, '他们喝茶'), row(5, 2, '茶很好')]]);
    const out = await Clips.search({ q: '茶', lang: 'Chinese', perVideo: 3 });
    const [countSql, countParams] = db.query.mock.calls[0];
    expect(countSql).toMatch(/s\.text_compact LIKE \?/);
    expect(countSql).toMatch(/v\.status = 'published'/);
    expect(countParams).toEqual(['%茶%', 'zh']);
    expect(out.items.map((i) => i.id)).toEqual([1, 2, 3, 5, 4]); // 4th line of video 1 goes after video 2
    expect(out.items[1].highlight).toEqual([[1, 2]]);
    expect(out.total).toBe(5);
  });

  test('blank query returns nothing without touching the DB', async () => {
    await expect(Clips.search({ q: '  ', lang: 'en' })).resolves.toMatchObject({ total: 0, items: [] });
    expect(db.query).not.toHaveBeenCalled();
  });
});
