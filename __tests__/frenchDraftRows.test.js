const fs=require('fs'),path=require('path');
const {prepare}=require('../scripts/prepare-french-a1-rows');
const source=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agents/reports/school-lesson-author/FRENCH-A1-CONTENT/french-a1-content.json'),'utf8'));
test('French rows preserve locale, target titles, empty audio and bilingual guidebook support',()=>{
 const rows=prepare(source).rows;
 expect(rows.lessons).toHaveLength(48);expect(rows.exercises).toHaveLength(504);
 expect(rows.vocabulary).toHaveLength(187);expect(rows.guidebooks).toHaveLength(12);
 for(const ex of rows.exercises){expect(ex.audio_url).toBeNull();expect(JSON.parse(ex.metadata).lang).toBe('fr-FR');}
 const guide=rows.guidebooks[0];
 expect(JSON.parse(guide.key_phrases_ar)[0]).toEqual({phrase:source.units[0].guidebook.key_phrases[0].target,translation:source.units[0].guidebook.key_phrases[0].translation_ar,audio_url:null});
 expect(guide.grammar_notes_ar).not.toContain(source.units[0].guidebook.grammar_notes[0].rule);
 expect(rows.units[0].title_target).toBe('Bonjour, enchanté');
});
test('French preparation cannot import another course or duplicate IDs',()=>{
 const d=JSON.parse(JSON.stringify(source));d.course.id='turkish-journey';expect(()=>prepare(d)).toThrow('Unexpected course');
 d.course.id='french-a1';d.units[1].id=d.units[0].id;expect(()=>prepare(d)).toThrow('Duplicate ID');
});
