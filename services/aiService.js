const db = require('../config/database');

class AIService {
  /**
   * Generate vocabulary words for a topic.
   * Uses fallback generator if no API key is set.
   */
  static async generateVocabulary(topic, language, count = 10) {
    const config = await AIService._getConfig();

    if (config.provider === 'fallback' || !config.api_key) {
      return AIService._fallbackVocabulary(topic, language, count);
    }

    try {
      if (config.provider === 'openai') {
        return await AIService._openaiVocabulary(config, topic, language, count);
      }
      if (config.provider === 'anthropic') {
        return await AIService._anthropicVocabulary(config, topic, language, count);
      }
    } catch (err) {
      console.warn('AI failed, using fallback:', err.message);
      return AIService._fallbackVocabulary(topic, language, count);
    }
  }

  /**
   * Generate exercises from a list of vocabulary.
   */
  static async generateExercises(vocabList, language, count = 10) {
    const config = await AIService._getConfig();

    if (config.provider === 'fallback' || !config.api_key) {
      return AIService._fallbackExercises(vocabList, language, count);
    }

    try {
      if (config.provider === 'openai') {
        return await AIService._openaiExercises(config, vocabList, language, count);
      }
      if (config.provider === 'anthropic') {
        return await AIService._anthropicExercises(config, vocabList, language, count);
      }
    } catch (err) {
      console.warn('AI failed, using fallback:', err.message);
      return AIService._fallbackExercises(vocabList, language, count);
    }
  }

  /**
   * Generate a story dialogue.
   */
  static async generateStory(topic, language, lines = 6) {
    const config = await AIService._getConfig();
    if (config.provider === 'fallback' || !config.api_key) {
      return AIService._fallbackStory(topic, language, lines);
    }

    try {
      if (config.provider === 'openai') {
        return await AIService._openaiStory(config, topic, language, lines);
      }
      if (config.provider === 'anthropic') {
        return await AIService._anthropicStory(config, topic, language, lines);
      }
    } catch (err) {
      return AIService._fallbackStory(topic, language, lines);
    }
  }

  // ─── CONFIG ────────────────────────────────────────────────────────────
  static async _getConfig() {
    const [rows] = await db.query('SELECT * FROM ai_settings WHERE id = 1');
    return rows[0] || { provider: 'fallback', is_enabled: true };
  }

  // ─── FALLBACK GENERATORS ───────────────────────────────────────────────
  static _fallbackVocabulary(topic, language, count) {
    const templates = {
      greetings: [
        { word: 'Hello', translation: 'A common greeting', pronunciation: 'heh-LOH' },
        { word: 'Goodbye', translation: 'Farewell', pronunciation: 'good-BYE' },
        { word: 'Thank you', translation: 'Expression of gratitude', pronunciation: 'THANK yoo' },
        { word: 'Please', translation: 'Polite request', pronunciation: 'pleez' },
        { word: 'Sorry', translation: 'Apology', pronunciation: 'SOR-ee' },
        { word: 'Yes', translation: 'Affirmative', pronunciation: 'yes' },
        { word: 'No', translation: 'Negative', pronunciation: 'noh' },
        { word: 'Excuse me', translation: 'Polite interruption', pronunciation: 'ex-KYOOZ mee' },
        { word: 'Good morning', translation: 'Morning greeting', pronunciation: 'good MOR-ning' },
        { word: 'Good night', translation: 'Night farewell', pronunciation: 'good nyt' },
      ],
      food: [
        { word: 'Water', translation: 'Drinking water', pronunciation: 'WAH-ter' },
        { word: 'Bread', translation: 'Baked bread', pronunciation: 'bred' },
        { word: 'Coffee', translation: 'Hot beverage', pronunciation: 'KOF-ee' },
        { word: 'Tea', translation: 'Hot beverage', pronunciation: 'tee' },
        { word: 'Rice', translation: 'Grain', pronunciation: 'rys' },
        { word: 'Chicken', translation: 'Poultry meat', pronunciation: 'CHIK-en' },
        { word: 'Vegetable', translation: 'Plant food', pronunciation: 'VEJ-tuh-bul' },
        { word: 'Fruit', translation: 'Sweet plant food', pronunciation: 'froot' },
        { word: 'Salt', translation: 'Seasoning', pronunciation: 'sawlt' },
        { word: 'Sugar', translation: 'Sweetener', pronunciation: 'SHOOG-er' },
      ],
      family: [
        { word: 'Mother', translation: 'Female parent', pronunciation: 'MUTH-er' },
        { word: 'Father', translation: 'Male parent', pronunciation: 'FAH-ther' },
        { word: 'Sister', translation: 'Female sibling', pronunciation: 'SIS-ter' },
        { word: 'Brother', translation: 'Male sibling', pronunciation: 'BRUTH-er' },
        { word: 'Daughter', translation: 'Female child', pronunciation: 'DAW-ter' },
        { word: 'Son', translation: 'Male child', pronunciation: 'sun' },
        { word: 'Grandmother', translation: 'Parent of parent', pronunciation: 'GRAND-muth-er' },
        { word: 'Grandfather', translation: 'Parent of parent', pronunciation: 'GRAND-fah-ther' },
        { word: 'Aunt', translation: "Parent's sister", pronunciation: 'ant' },
        { word: 'Uncle', translation: "Parent's brother", pronunciation: 'UN-kul' },
      ],
    };

    const key = Object.keys(templates).find(k =>
      topic.toLowerCase().includes(k)
    ) || 'greetings';

    return {
      provider: 'fallback',
      topic,
      language,
      words: templates[key].slice(0, count).map((w, i) => ({
        ...w,
        example_sentence: `I say "${w.word}" when needed.`,
        order_number: i + 1,
      })),
    };
  }

  static _fallbackExercises(vocabList, language, count) {
    const exercises = [];
    const vocab = vocabList.slice(0, count);

    vocab.forEach((v, i) => {
      // Multiple choice
      if (i % 2 === 0) {
        const wrong1 = vocab[(i + 1) % vocab.length]?.word || 'Word A';
        const wrong2 = vocab[(i + 2) % vocab.length]?.word || 'Word B';
        const wrong3 = vocab[(i + 3) % vocab.length]?.word || 'Word C';
        exercises.push({
          type: 'multiple-choice',
          question: `How do you say "${v.translation}" in ${language}?`,
          options: [v.word, wrong1, wrong2, wrong3].sort(() => Math.random() - 0.5),
          correct_answer: v.word,
          hint: `Starts with "${v.word[0]}"`,
          difficulty: 1,
          xp_reward: 5,
        });
      } else {
        // Fill in blank
        exercises.push({
          type: 'fill-blank',
          question: `Complete: "_____" means "${v.translation}" in ${language}.`,
          correct_answer: v.word,
          hint: `${v.word.length} letters`,
          difficulty: 2,
          xp_reward: 5,
        });
      }

      // True/False
      exercises.push({
        type: 'true-false',
        question: `Is "${v.word}" the correct translation for "${v.translation}"?`,
        correct_answer: 'true',
        hint: 'Trust your memory',
        difficulty: 1,
        xp_reward: 5,
      });
    });

    return {
      provider: 'fallback',
      count: exercises.length,
      exercises,
    };
  }

  static _fallbackStory(topic, language, lines) {
    const dialogue = [
      { speaker: 'Marie', line_text: `Bonjour! Comment ça va?`, line_translation: `Hello! How are you?` },
      { speaker: 'Jean', line_text: `Ça va bien, merci! Et toi?`, line_translation: `I'm well, thank you! And you?` },
      { speaker: 'Marie', line_text: `Ça va. Tu veux un café?`, line_translation: `I'm fine. Do you want a coffee?` },
      { speaker: 'Jean', line_text: `Oui, avec plaisir!`, line_translation: `Yes, with pleasure!` },
      { speaker: 'Marie', line_text: `Voilà. Bonne journée!`, line_translation: `Here you go. Have a good day!` },
      { speaker: 'Jean', line_text: `Merci, à bientôt!`, line_translation: `Thank you, see you soon!` },
    ];

    return {
      provider: 'fallback',
      topic,
      language,
      title: `A short conversation in ${language}`,
      lines: dialogue.slice(0, lines),
    };
  }

  // ─── OPENAI ────────────────────────────────────────────────────────────
  static async _openaiVocabulary(config, topic, language, count) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.api_key}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        max_tokens: config.max_tokens || 2000,
        messages: [
          {
            role: 'system',
            content: 'You are a language course designer. Return ONLY valid JSON.'
          },
          {
            role: 'user',
            content: `Generate ${count} vocabulary words for the topic "${topic}" in ${language}. 
Return JSON: {"words": [{"word": "...", "translation": "...", "pronunciation": "...", "example_sentence": "..."}]}`,
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    const data = await res.json();
    const content = JSON.parse(data.choices[0].message.content);
    return {
      provider: 'openai',
      topic,
      language,
      words: content.words.slice(0, count).map((w, i) => ({
        ...w,
        order_number: i + 1,
      })),
      tokens_used: data.usage?.total_tokens || 0,
    };
  }

  static async _openaiExercises(config, vocabList, language, count) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.api_key}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        max_tokens: config.max_tokens || 2000,
        messages: [
          { role: 'system', content: 'Return ONLY valid JSON.' },
          {
            role: 'user',
            content: `Generate ${count} exercises (mix of multiple-choice, fill-blank, true-false) 
for ${language} vocabulary: ${vocabList.map(v => v.word).join(', ')}.
JSON: {"exercises": [{"type": "...", "question": "...", "options": ["..."], "correct_answer": "...", "hint": "...", "difficulty": 1, "xp_reward": 5}]}`,
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    const data = await res.json();
    const content = JSON.parse(data.choices[0].message.content);
    return {
      provider: 'openai',
      exercises: content.exercises,
      tokens_used: data.usage?.total_tokens || 0,
    };
  }

  static async _openaiStory(config, topic, language, lines) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.api_key}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        max_tokens: config.max_tokens || 1500,
        messages: [
          { role: 'system', content: 'Return ONLY valid JSON.' },
          {
            role: 'user',
            content: `Write a ${lines}-line dialogue story in ${language} about "${topic}".
JSON: {"title": "...", "lines": [{"speaker": "...", "line_text": "...", "line_translation": "..."}]}`,
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    const data = await res.json();
    const content = JSON.parse(data.choices[0].message.content);
    return {
      provider: 'openai',
      title: content.title,
      lines: content.lines,
      tokens_used: data.usage?.total_tokens || 0,
    };
  }

  // ─── ANTHROPIC ─────────────────────────────────────────────────────────
  static async _anthropicVocabulary(config, topic, language, count) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.api_key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-5-sonnet-20241022',
        max_tokens: config.max_tokens || 2000,
        messages: [
          {
            role: 'user',
            content: `Return ONLY JSON. Generate ${count} vocabulary words for "${topic}" in ${language}.
{"words": [{"word": "...", "translation": "...", "pronunciation": "...", "example_sentence": "..."}]}`,
          },
        ],
      }),
    });
    const data = await res.json();
    const content = JSON.parse(data.content[0].text);
    return {
      provider: 'anthropic',
      topic,
      language,
      words: content.words.slice(0, count),
      tokens_used: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
    };
  }

  static async _anthropicExercises(config, vocabList, language, count) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.api_key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-5-sonnet-20241022',
        max_tokens: config.max_tokens || 2000,
        messages: [
          {
            role: 'user',
            content: `Return ONLY JSON. Generate ${count} exercises for ${language}: ${vocabList.map(v => v.word).join(', ')}.
{"exercises": [{"type": "...", "question": "...", "options": [], "correct_answer": "...", "hint": "...", "difficulty": 1, "xp_reward": 5}]}`,
          },
        ],
      }),
    });
    const data = await res.json();
    const content = JSON.parse(data.content[0].text);
    return {
      provider: 'anthropic',
      exercises: content.exercises,
      tokens_used: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
    };
  }

  static async _anthropicStory(config, topic, language, lines) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.api_key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-5-sonnet-20241022',
        max_tokens: config.max_tokens || 1500,
        messages: [
          {
            role: 'user',
            content: `Return ONLY JSON. Write a ${lines}-line dialogue in ${language} about "${topic}".
{"title": "...", "lines": [{"speaker": "...", "line_text": "...", "line_translation": "..."}]}`,
          },
        ],
      }),
    });
    const data = await res.json();
    const content = JSON.parse(data.content[0].text);
    return {
      provider: 'anthropic',
      title: content.title,
      lines: content.lines,
      tokens_used: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
    };
  }
}

module.exports = AIService;
