// services/aiChat.js — one small chat call through whichever AI provider the owner set up in the admin
// (same keys and fallback order as the rest of the app). messages: [{ role: 'system'|'user'|'assistant', content }]
const AIConfig = require('./aiConfig');

async function chat(messages, { maxTokens = 400, temperature = 0.4 } = {}) {
  const cfg = await AIConfig.getFirstWorkingProvider();
  if (!cfg) throw new Error('No AI provider configured');
  const { provider, model, key } = cfg;

  if (provider === 'deepseek') {
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: model && model !== 'default' ? model : 'deepseek-chat', messages, temperature, max_tokens: maxTokens }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error((data.error && data.error.message) || 'DeepSeek error');
    return (data.choices?.[0]?.message?.content || '').trim();
  }
  if (provider === 'gemini') {
    const m = model && model !== 'default' ? model : 'gemini-2.0-flash';
    const sys = messages.find((x) => x.role === 'system');
    const body = {
      contents: messages.filter((x) => x.role !== 'system').map((x) => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })),
      generationConfig: { temperature, maxOutputTokens: maxTokens },
    };
    if (sys) body.systemInstruction = { parts: [{ text: sys.content }] };
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error((data.error && data.error.message) || 'Gemini error');
    return (data.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
  }
  if (provider === 'claude') {
    const system = messages.filter((x) => x.role === 'system').map((x) => x.content).join('\n');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: model && model !== 'default' ? model : 'claude-sonnet-4-5', max_tokens: maxTokens, temperature, system: system || undefined, messages: messages.filter((x) => x.role !== 'system') }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error((data.error && data.error.message) || 'Claude error');
    return (data.content?.[0]?.text || '').trim();
  }
  throw new Error('Unknown AI provider');
}

module.exports = { chat };
