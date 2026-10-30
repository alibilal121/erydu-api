const fs=require('fs');const path=require('path');const esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
const renderer=process.argv[2];
if(!renderer)throw new Error('Pass the daybook-web src/components/lesson-renderer directory.');
esbuild.buildSync({entryPoints:[path.join(__dirname,'preview.jsx')],bundle:true,minify:true,jsx:"automatic",
 define:{'process.env.NODE_ENV':'"production"'},outfile:path.join(root,'preview/app.js'),
 alias:{'@erydu/layout-renderer':path.resolve(renderer,'LessonLayoutRenderer.jsx'),'@erydu/richtext':path.resolve(renderer,'richtext.jsx')},
 nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),loader:{'.js':'jsx'}});
const lesson=JSON.parse(fs.readFileSync(path.join(root,'lesson-g12-bio-1-1-12.json'),'utf8'));
fs.writeFileSync(path.join(root,'preview/lesson-g12-bio-1-1-12.html'),`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الفجوات | الأحياء</title><link rel="stylesheet" href="app.css"></head><body><div class="preview-bar">معاينة درس الفجوات · شرح بصري وفيلمان بالعربية</div><div id="app"></div><script>window.OFFLINE_PREVIEW=true;window.LESSON=${JSON.stringify(lesson).replaceAll('</','<\\/')};</script><script src="app.js"></script></body></html>`);
