'use strict';
// Presentation only: message content, actions and delivery settings remain owned by their templates.
function renderEmail(html) {
  const original = String(html || '');
  if (original.includes('data-erydu-email="v1"')) return original;
  const head = (original.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i) || [,''])[1]
    .replace(/<meta\b[^>]*>/gi, '').replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '');
  let content = (original.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i) || [,original])[1]
    .replace(/<!doctype[^>]*>/gi, '').replace(/<\/?html\b[^>]*>/gi, '');
  const rules = {
    card:'max-width:100%;margin:0;background:transparent;border-radius:0;box-shadow:none;overflow:visible;',
    header:'background:#edf3ed;color:#243b32;padding:24px;border-radius:16px;text-align:center;',
    body:'padding:24px 4px;color:#243b32;font-size:16px;line-height:1.9;',
    footer:'padding:20px 8px;border-top:1px solid #e2e7dd;background:transparent;color:#738078;font-size:12px;text-align:center;',
    btn:'display:inline-block;background:#4d7258;color:#ffffff!important;text-decoration:none;padding:14px 28px;border-radius:12px;font-size:16px;font-weight:700;line-height:1.5;text-align:center;'
  };
  function appendStyle(tag, style) {
    return /\sstyle\s*=\s*["']/i.test(tag)
      ? tag.replace(/(\sstyle\s*=\s*)(["'])([\s\S]*?)\2/i, (_,a,q,v)=>a+q+v+';'+style+q)
      : tag.replace(/>$/, ' style="'+style+'">');
  }
  content = content.replace(/<[a-z][^>]*>/gi, tag => {
    const classes = (tag.match(/\sclass\s*=\s*["']([^"']*)["']/i)||[,''])[1].split(/\s+/);
    let style = classes.map(c=>rules[c]||'').join('');
    if (/^<h[12]\b/i.test(tag)) style += 'font-size:24px;line-height:1.6;margin:0 0 16px;color:#243b32;';
    if (/^<a\b/i.test(tag)) {
      style += 'overflow-wrap:anywhere;word-break:break-word;';
      if (!classes.includes('btn') && /background\s*:/i.test(tag)) style += rules.btn;
    }
    if (/^<img\b/i.test(tag)) style += 'max-width:100%;height:auto;';
    return style ? appendStyle(tag, style) : tag;
  });
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+head+
    '<style>body{margin:0!important;padding:0!important}a:focus-visible{outline:3px solid #b18b38;outline-offset:4px}@media(max-width:480px){.erydu-shell{padding:16px 8px!important}.erydu-content{padding:22px 16px!important}.header{padding:20px 12px!important}h1,h2{font-size:22px!important}}</style></head>'+
    '<body style="margin:0;background:#f3f6f2;font-family:Tahoma,Arial,sans-serif;color:#243b32;line-height:1.8">'+
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f3f6f2" data-erydu-email="v1"><tr><td align="center" class="erydu-shell" style="padding:36px 16px">'+
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px"><tr><td align="center" style="padding:0 0 22px"><span style="font-size:28px;font-weight:700;letter-spacing:1px;color:#4d7258">erydu</span><span dir="rtl" style="font-size:20px;color:#4d7258"> · اريدو</span></td></tr>'+
    '<tr><td class="erydu-content" bgcolor="#ffffff" style="padding:32px;border:1px solid #e2e7dd;border-top:4px solid #4d7258;border-radius:20px;overflow-wrap:anywhere;word-break:break-word">'+content+
    '</td></tr><tr><td align="center" style="padding:20px;color:#738078;font-size:12px">erydu.com · اريدو</td></tr></table></td></tr></table></body></html>';
}
module.exports = { renderEmail };
