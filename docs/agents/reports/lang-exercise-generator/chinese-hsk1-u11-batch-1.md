# README: Draft-only HSK1 Unit 11 exercise batch; no learner-facing content or production data was changed.

```json
{
  "language": "Chinese",
  "unit": "hsk1-u11",
  "unit_title": "Likes, Wants & Abilities",
  "level": "HSK1",
  "validation": {
    "basis": "routes/adminLearningRoutes.js exercise insert shape plus the exercise builders in scripts/seed-hsk1.js",
    "checks": [
      "Every exercise has a supported type used by the repository: multiple-choice, listening, or speak.",
      "Every multiple-choice/listening item has exactly four options and exactly one correct_answer that is one of those options.",
      "Every speak item uses an existing HSK1 word/sentence from scripts/data/hsk1.js and has no options.",
      "All practice words and sentence tokens are present in scripts/data/hsk1.js.",
      "Every exercise has difficulty, practice, level, and bilingual feedback in metadata."
    ]
  },
  "exercises": [
    {
      "id": "hsk1-u11-draft-e01",
      "lesson_id": "hsk1-u11-l1",
      "type": "multiple-choice",
      "question": "How do you say \"to love\" in Chinese?",
      "options": ["爱", "喜欢", "想", "能"],
      "correct_answer": "爱",
      "hint": "This verb expresses strong affection.",
      "difficulty": 1,
      "practice": "爱 — to love",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 爱 means “to love.”",
        "feedback_ar": "صحيح: 爱 تعني «يحبّ / الحب»."
      }
    },
    {
      "id": "hsk1-u11-draft-e02",
      "lesson_id": "hsk1-u11-l1",
      "type": "multiple-choice",
      "question": "What does “喜欢” mean?",
      "options": ["to like", "to want", "to love", "to be able to"],
      "correct_answer": "to like",
      "hint": "Use this verb for things you enjoy or like.",
      "difficulty": 1,
      "practice": "喜欢 — to like",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 喜欢 means “to like.”",
        "feedback_ar": "صحيح: 喜欢 تعني «يحبّ / يعجب بـ»."
      }
    },
    {
      "id": "hsk1-u11-draft-e03",
      "lesson_id": "hsk1-u11-l1",
      "type": "multiple-choice",
      "question": "What does “想” mean in “我想买衣服”?",
      "options": ["want to", "can", "love", "to rain"],
      "correct_answer": "want to",
      "hint": "It expresses a desire or intention.",
      "difficulty": 1,
      "practice": "想 — want to",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 想 expresses wanting or intending to do something.",
        "feedback_ar": "صحيح: 想 تعبّر عن الرغبة أو النية في فعل شيء."
      }
    },
    {
      "id": "hsk1-u11-draft-e04",
      "lesson_id": "hsk1-u11-l1",
      "type": "listening",
      "question": "Listen and choose the word you hear.",
      "options": ["衣服", "天气", "朋友", "学校"],
      "correct_answer": "衣服",
      "audio_url": "https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=%E8%A1%A3%E6%9C%8D",
      "hint": "The word means something you wear.",
      "difficulty": 2,
      "practice": "衣服 — clothes",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 衣服 means “clothes.”",
        "feedback_ar": "صحيح: 衣服 تعني «ملابس»."
      }
    },
    {
      "id": "hsk1-u11-draft-e05",
      "lesson_id": "hsk1-u11-l2",
      "type": "listening",
      "question": "Listen and choose the meaning.",
      "options": ["can (learned skill)", "can; be able to", "want to", "to love"],
      "correct_answer": "can (learned skill)",
      "audio_url": "https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=%E4%BC%9A",
      "hint": "This word contrasts with 能 in the unit grammar note.",
      "difficulty": 2,
      "practice": "会 — can (learned skill)",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 会 means “can” for a learned skill.",
        "feedback_ar": "صحيح: 会 تعني «يستطيع» عند الحديث عن مهارة متعلَّمة."
      }
    },
    {
      "id": "hsk1-u11-draft-e06",
      "lesson_id": "hsk1-u11-l2",
      "type": "listening",
      "question": "Listen and choose the meaning.",
      "options": ["can; be able to", "can (learned skill)", "to like", "how is it?"],
      "correct_answer": "can; be able to",
      "audio_url": "https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=%E8%83%BD",
      "hint": "This word is used for ability or being able to do something.",
      "difficulty": 2,
      "practice": "能 — can; be able to",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 能 means “can; be able to.”",
        "feedback_ar": "صحيح: 能 تعني «يستطيع / يكون قادرًا على»."
      }
    },
    {
      "id": "hsk1-u11-draft-e07",
      "lesson_id": "hsk1-u11-l1",
      "type": "speak",
      "question": "Say “I like drinking tea” in Chinese.",
      "options": null,
      "correct_answer": "我喜欢喝茶",
      "hint": "Pinyin: wǒ xǐhuan hē chá",
      "difficulty": 3,
      "practice": "喜欢 + 喝 + 茶; subject–verb–object order",
      "level": "HSK1",
      "metadata": {
        "pinyin": "wǒ xǐhuan hē chá",
        "lang": "zh-CN",
        "feedback_en": "Correct: 我喜欢喝茶.",
        "feedback_ar": "صحيح: 我喜欢喝茶 تعني «أحب شرب الشاي»."
      }
    },
    {
      "id": "hsk1-u11-draft-e08",
      "lesson_id": "hsk1-u11-draft-l2",
      "type": "speak",
      "question": "Say “I can write characters” in Chinese.",
      "options": null,
      "correct_answer": "我会写字",
      "hint": "Pinyin: wǒ huì xiě zì",
      "difficulty": 3,
      "practice": "会 + verb; learned ability",
      "level": "HSK1",
      "metadata": {
        "pinyin": "wǒ huì xiě zì",
        "lang": "zh-CN",
        "feedback_en": "Correct: 我会写字.",
        "feedback_ar": "صحيح: 我会写字 تعني «أستطيع كتابة الحروف»."
      }
    },
    {
      "id": "hsk1-u11-draft-e09",
      "lesson_id": "hsk1-u11-l2",
      "type": "speak",
      "question": "Say “What do you want to buy?” in Chinese.",
      "options": null,
      "correct_answer": "你想买什么",
      "hint": "Pinyin: nǐ xiǎng mǎi shénme",
      "difficulty": 3,
      "practice": "想 + verb + 什么; question word in object position",
      "level": "HSK1",
      "metadata": {
        "pinyin": "nǐ xiǎng mǎi shénme",
        "lang": "zh-CN",
        "feedback_en": "Correct: 你想买什么?",
        "feedback_ar": "صحيح: 你想买什么؟ تعني «ماذا تريد أن تشتري؟»."
      }
    },
    {
      "id": "hsk1-u11-draft-e10",
      "lesson_id": "hsk1-u11-l1",
      "type": "multiple-choice",
      "question": "Which Chinese sentence means “I like drinking tea”?",
      "options": ["我喜欢喝茶", "我想买衣服", "我会写字", "天气怎么样"],
      "correct_answer": "我喜欢喝茶",
      "hint": "Look for 喜欢 followed by 喝茶.",
      "difficulty": 2,
      "practice": "喜欢 + verb phrase",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 我喜欢喝茶 means “I like drinking tea.”",
        "feedback_ar": "صحيح: 我喜欢喝茶 تعني «أحب شرب الشاي»."
      }
    },
    {
      "id": "hsk1-u11-draft-e11",
      "lesson_id": "hsk1-u11-l2",
      "type": "multiple-choice",
      "question": "Which Chinese sentence means “How is the weather?”",
      "options": ["天气怎么样", "明天会下雨", "我吃了米饭", "你想买什么"],
      "correct_answer": "天气怎么样",
      "hint": "怎么样 asks “how is it?”",
      "difficulty": 2,
      "practice": "怎么样 — how is it?",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 天气怎么样 means “How is the weather?”",
        "feedback_ar": "صحيح: 天气怎么样 تعني «كيف هو الطقس؟»."
      }
    },
    {
      "id": "hsk1-u11-draft-e12",
      "lesson_id": "hsk1-u11-l2",
      "type": "multiple-choice",
      "question": "Which sentence uses 了 for a completed action?",
      "options": ["我吃了米饭", "我喜欢喝茶", "我会写字", "天气怎么样"],
      "correct_answer": "我吃了米饭",
      "hint": "Look for the completed-action particle 了.",
      "difficulty": 3,
      "practice": "了 — completed action",
      "level": "HSK1",
      "metadata": {
        "feedback_en": "Correct: 我吃了米饭 uses 了 to mark the completed action.",
        "feedback_ar": "صحيح: تستخدم 我吃了米饭 كلمة 了 للدلالة على اكتمال الفعل."
      }
    }
  ]
}
```
