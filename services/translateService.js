const axios = require('axios');

/**
 * Auto-translate using Google Translate's public endpoint.
 * Works without an API key. For production-grade, swap with
 * official Google Cloud Translation or DeepL.
 */
class TranslateService {
  static async translate(text, from = 'en', to = 'ar') {
    if (!text || !text.trim()) return '';

    try {
      const url = 'https://translate.googleapis.com/translate_a/single';
      const { data } = await axios.get(url, {
        params: {
          client: 'gtx',
          sl: from,
          tl: to,
          dt: 't',
          q: text,
        },
        timeout: 10000,
      });

      // Google returns [[[translated, original, ...], ...], ...]
      if (Array.isArray(data) && Array.isArray(data[0])) {
        return data[0].map(seg => seg[0]).filter(Boolean).join('');
      }
      return text;
    } catch (err) {
      console.warn('translate error:', err.message);
      return null;
    }
  }

  /**
   * Batch translate — translates an array of strings.
   * Adds small delay between requests to avoid rate limits.
   */
  static async translateBatch(texts, from = 'en', to = 'ar', delayMs = 100) {
    const out = [];
    for (const t of texts) {
      const translated = await this.translate(t, from, to);
      out.push(translated);
      if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
    }
    return out;
  }
}

module.exports = TranslateService;
