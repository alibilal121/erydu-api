jest.mock('../config/database', () => ({query:jest.fn()}));
jest.mock('../middleware/auth', () => (req,res,next) => {req.user={userId:1};next();});
jest.mock('../middleware/admin', () => (req,res,next) => next());
const express=require('express'), request=require('supertest'), db=require('../config/database');
const app=express();app.use(express.json());app.use('/media',require('../routes/learningMediaRoutes'));
app.use('/admin-vocabulary',require('../routes/vocabularyRoutes'));
beforeEach(()=>jest.clearAllMocks());
test('Arabic vocabulary examples localize support while preserving Turkish words',async()=>{
 db.query.mockResolvedValue([[{id:'v1',word:'merhaba',translation:'hello',translation_ar:'مرحبًا',
 example_sentence:'Merhaba, Elif.',example_translation:'Hello, Elif.',example_translation_ar:'مرحبًا يا إليف.'}]]);
 const ar=await request(app).get('/media/courses/turkish-journey/vocabulary?lang=ar');
 expect(ar.status).toBe(200);expect(ar.body[0]).toMatchObject({word:'merhaba',translation:'مرحبًا',exampleSentence:'Merhaba, Elif.',exampleTranslation:'مرحبًا يا إليف.'});
 const en=await request(app).get('/media/courses/turkish-journey/vocabulary?lang=en');
 expect(en.body[0].exampleTranslation).toBe('Hello, Elif.');
});
test('Arabic example falls back when existing rows have no translation',async()=>{
 db.query.mockResolvedValue([[{id:'v1',word:'hello',translation:'hello',example_translation:'Hello.'}]]);
 const r=await request(app).get('/media/courses/english-adventure/vocabulary?lang=ar');
 expect(r.body[0].exampleTranslation).toBe('Hello.');
});
test('admin writes keep both Arabic fields with parameterized SQL',async()=>{
 db.query.mockResolvedValue([{affectedRows:1}]);
 await request(app).put('/admin-vocabulary/v1').send({translation_ar:'مرحبًا',example_translation_ar:'مرحبًا يا إليف.'});
 const [sql,values]=db.query.mock.calls[0];
 expect(sql).toContain('translation_ar = ?');expect(sql).toContain('example_translation_ar = ?');
 expect(values).toEqual(['مرحبًا','مرحبًا يا إليف.','v1']);
});
