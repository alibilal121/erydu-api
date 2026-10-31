const fs=require('fs'),cp=require('child_process');
const w=__dirname;
function edit(slug,fn){const p=w+'/'+slug+'-units03-12-banks.json',d=JSON.parse(fs.readFileSync(p));fn(d);fs.writeFileSync(p,JSON.stringify(d,null,2));}
edit('german',d=>{d.find(u=>u.n===3).rows[9]=['Sie musste früh aufstehen, weil der Kurs um acht angefangen hat.','She had to get up early because the course started at eight.','كان عليها النهوض مبكرًا لأن الدورة بدأت في الثامنة.'];});
edit('turkish',d=>{d.find(u=>u.n===7).rows[14]=['Bugün gelemem. Haber vermeliyim.','I cannot come today. I should let them know.','لا أستطيع الحضور اليوم. ينبغي أن أخبرهم.'];});
edit('arabic',d=>{d.find(u=>u.n===6).cloze[2][0]='نَحْنُ لَنْ ___ عَنِ الْمَوْعِدِ.';});
edit('japanese',d=>{
d.find(u=>u.n===5).cloze[3]=['まだ一人で料理が___。助けてください。','できません',['できません','読めません','買えません']];
const u=d.find(u=>u.n===12);
u.rows[2]=['今日、駅で買ったほうがいいと思います。','I think you should buy them at the station today.','أعتقد أنه ينبغي أن تشتريها من المحطة اليوم.'];
u.readings[2]='きょう、えきで かった ほうが いいと おもいます。';
u.rows[5]=['はい、二人分の席を予約したいです。','Yes, I would like to book seats for two.','نعم، أود حجز مقعدين لشخصين.'];
u.readings[5]='はい、ふたりぶんの せきを よやくしたいです。';
});
console.log('Source draft refinements saved. No published content changed.');
