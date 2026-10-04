const packages=['EN-A1','ZH-H1'].map(code=>({code,d:require('../docs/agents/reports/school-lesson-author/WP-'+code+'-GB/guidebooks-draft.json'),source:require('../docs/agents/reports/school-lesson-author/WP-'+code+'-GB/source-units.json')}));
const ar=/[\u0600-\u06ff]/;
test.each(packages)('$code maps all guides to actual units and lessons',({code,d,source})=>{
 expect(d.guidebooks).toHaveLength(code==='EN-A1'?10:11);expect(d.guidebooks.map(g=>g.unit_id)).toEqual(source.map(u=>u.id));
 expect(new Set(d.guidebooks.map(g=>g.id)).size).toBe(d.guidebooks.length);
 d.guidebooks.forEach((g,i)=>{expect(g.title).toContain(source[i].title);expect(g.title_ar).toContain(source[i].title_ar);expect(d.source_manifest[i].source_lesson_ids).toEqual(source[i].lessons.map(l=>l.id));});
});
test.each(packages)('$code aligns bilingual rules and target examples',({d})=>{
 d.guidebooks.forEach(g=>{expect(g.grammar_notes.length).toBeGreaterThanOrEqual(3);expect(g.grammar_notes.length).toBeLessThanOrEqual(5);expect(g.grammar_notes_ar).toHaveLength(g.grammar_notes.length);
 g.grammar_notes.forEach((n,i)=>{const a=g.grammar_notes_ar[i];expect(n.examples).toHaveLength(2);expect(a.examples).toHaveLength(2);expect(a.examples.map(x=>x.target)).toEqual(n.examples.map(x=>x.target));
 expect(n.rule).toBeTruthy();expect(n.common_mistake).toBeTruthy();expect(ar.test(n.rule)).toBe(false);expect(ar.test(a.rule)).toBe(true);expect(ar.test(a.common_mistake)).toBe(true);
 a.examples.forEach(x=>expect(ar.test(x.translation)).toBe(true));n.examples.forEach(x=>{expect(x.audio_url).toBeNull();expect(ar.test(x.translation)).toBe(false);});});});
});
test.each(packages)('$code aligns 8–12 phrases and four bilingual tips without recordings',({d})=>{
 d.guidebooks.forEach(g=>{expect(g.key_phrases.length).toBeGreaterThanOrEqual(8);expect(g.key_phrases.length).toBeLessThanOrEqual(12);expect(new Set(g.key_phrases.map(p=>p.phrase)).size).toBe(g.key_phrases.length);expect(g.key_phrases_ar.map(p=>p.phrase)).toEqual(g.key_phrases.map(p=>p.phrase));expect(g.tips).toHaveLength(4);expect(g.tips_ar).toHaveLength(4);g.key_phrases_ar.forEach(p=>{expect(ar.test(p.translation)).toBe(true);expect(p.audio_url).toBeNull();});});
});
test.each(packages)('$code keeps Arabic prose and provenance out of English presentation',({d})=>{
 d.guidebooks.forEach(g=>{expect(ar.test(JSON.stringify({grammar:g.grammar_notes,phrases:g.key_phrases,tips:g.tips}))).toBe(false);expect(ar.test(JSON.stringify(g.grammar_notes_ar))).toBe(true);for(const field of ['grammar_notes','grammar_notes_ar','key_phrases','key_phrases_ar'])expect(JSON.stringify(g[field])).not.toMatch(/source_lesson_ids|unit_id|source_manifest|NOT_REVIEWED/);});
});
test.each(packages)('$code stays an unapproved draft and changes no exercises',({d})=>{
 expect(d.review).toBe('NOT_REVIEWED');expect(d.imported).toBe(false);expect(d).not.toHaveProperty('exercises');expect(d).not.toHaveProperty('is_published');d.source_manifest.forEach(s=>expect(s.review).toBe('NOT_REVIEWED'));
});
