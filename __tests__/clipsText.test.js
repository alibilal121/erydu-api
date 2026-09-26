const T = require('../services/clips/text');

describe('langCode', () => {
  test('maps course language names and codes', () => {
    expect(T.langCode('Chinese')).toBe('zh');
    expect(T.langCode('Arabic')).toBe('ar');
    expect(T.langCode('es-MX')).toBe('es');
    expect(T.langCode('tr')).toBe('tr');
    expect(T.langCode('')).toBe('und');
  });
});

describe('queryPlan + indexColumns: a search finds the line it should', () => {
  const finds = (line, q, lang) => {
    const cols = T.indexColumns(line, lang);
    const plan = T.queryPlan(q, lang);
    return cols[plan.column].includes(plan.needle);
  };

  test('Chinese: substring match (segmenter reads 喝茶 as one word)', () => {
    expect(finds('我喜欢喝茶。', '茶', 'zh')).toBe(true);
    expect(finds('我喜欢喝茶。', '喜欢', 'zh')).toBe(true);
    expect(finds('我喜欢喝茶。', '咖啡', 'zh')).toBe(false);
  });

  test('Japanese and Thai use substring matching too', () => {
    expect(finds('ありがとうございます', 'ありがとう', 'ja')).toBe(true);
    expect(finds('ฉันชอบกินข้าว', 'กิน', 'th')).toBe(true);
  });

  test('Arabic: ignores harakat, tatweel and alef variants', () => {
    expect(finds('شُكْرًا جَزِيلًا', 'شكرا', 'ar')).toBe(true);
    expect(finds('أنا أحب القهوة', 'احب', 'ar')).toBe(true);
    expect(finds('مـــرحبا', 'مرحبا', 'ar')).toBe(true);
  });

  test('English: whole words only, case and punctuation ignored', () => {
    expect(finds('Thank you, see you soon!', 'thank you', 'en')).toBe(true);
    expect(finds('I cannot go', 'can', 'en')).toBe(false);
    expect(finds('Can I go?', 'can', 'en')).toBe(true);
  });

  test('Spanish accents fold; Turkish dotted/dotless I lower-cases correctly', () => {
    expect(finds('¿Cómo estás?', 'como estas', 'es')).toBe(true);
    expect(finds('İstanbul çok güzel', 'istanbul', 'tr')).toBe(true);
  });

  test('empty / punctuation-only queries have no plan', () => {
    expect(T.queryPlan('   ', 'en')).toBeNull();
    expect(T.queryPlan('?!', 'zh')).toBeNull();
  });
});

describe('highlightRanges point at the original text', () => {
  const cut = (text, q, lang) => T.highlightRanges(text, q, lang).map(([a, b]) => text.slice(a, b));
  test('keeps accents / harakat of the original', () => {
    expect(cut('¿Cómo estás?', 'como', 'es')).toEqual(['Cómo']);
    expect(cut('شُكْرًا جَزِيلًا', 'شكرا', 'ar')).toEqual(['شُكْرًا']);
  });
  test('CJK substring and repeated matches', () => {
    expect(cut('谢谢，谢谢你', '谢谢', 'zh')).toEqual(['谢谢', '谢谢']);
  });
  test('word mode does not highlight inside a longer word', () => {
    expect(cut('cannot can', 'can', 'en')).toEqual(['can']);
  });
});

test('likeEscape escapes LIKE wildcards', () => {
  expect(T.likeEscape('100%_a\\b')).toBe('100\\%\\_a\\\\b');
});
