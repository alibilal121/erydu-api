const path = require('path');
function createDevelopmentLearning({config,tokenGuard,jwt,secret}) {
  const ids=new Set(config.ids),units=new Set(config.units);
  const audioSecret=require('crypto').createHmac('sha256',secret).update('erydu-development-learning-audio-v1').digest('hex');
  const isStaff=user=>!!user&&['admin','developer'].includes(user.role);
  const publicRelease=config.staff_only === false;
  const base='https://realtime.erydu.com/api/learning/development-audio/';
  function hidden(row){return row&&typeof row==='object'&&['id','unit_id','unitId','lesson_id','lessonId','story_id','storyId'].some(k=>ids.has(row[k]));}
  function mentions(value){if(typeof value==='string')return ids.has(value);if(Array.isArray(value))return value.some(mentions);return value&&typeof value==='object'?Object.values(value).some(mentions):false;}
  function transform(value,{staff,token}) {
    if(Array.isArray(value))return value.filter(row=>staff||!hidden(row)).map(row=>transform(row,{staff,token}));
    if(value&&typeof value==='object'){
      const row=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,transform(v,{staff,token})]));
      const originalAudio=value.audio_url||value.audioUrl;if(originalAudio&&config.slow_by_normal?.[originalAudio])row[value.audio_url?'audio_slow_url':'audioSlowUrl']=transform(config.slow_by_normal[originalAudio],{staff,token});
      if(staff&&config.course_unit_counts[row.id]&&typeof row.description==='string'){const en='Practise everyday communication across 12 units, with lessons, stories and illustrated guidebooks.',ar='تدرّب على التواصل اليومي عبر اثنتي عشرة وحدة، مع دروس وقصص وأدلّة مصوّرة.';row.description=/[\u0600-\u06ff]/.test(row.description)?ar:en;if('description_ar' in row)row.description_ar=ar;}
      if(!staff&&config.course_unit_counts[row.id])for(const key of ['units_count','unit_count','unitCount','unitsCount'])if(Number.isFinite(Number(row[key])))row[key]=Math.min(Number(row[key]),config.public_course_unit_counts[row.id]);
      return row;
    }
    if(typeof value==='string'&&value.startsWith(base))return publicRelease?value:staff?value+'?token='+encodeURIComponent(token()):null;
    // Some legacy endpoints return JSON columns as strings.
    if(typeof value==='string'&&/^\s*[\[{]/.test(value)&&value.includes(base)){try{return JSON.stringify(transform(JSON.parse(value),{staff,token}));}catch{}}
    return value;
  }
  async function middleware(req,res,next){
    if(req.path.startsWith('/development-audio/'))return next();
    try{
      const viewer=await tokenGuard.optionalUser(req),staff=publicRelease||isStaff(viewer);
      const segments=req.path.split('/').map(s=>{try{return decodeURIComponent(s);}catch{return s;}});
      if(!staff&&(segments.some(s=>ids.has(s))||mentions(req.body)||mentions(req.query)))return res.status(404).json({error:'Not found'});
      let accessToken;
      const token=()=>accessToken||(accessToken=jwt.sign({userId:viewer.userId,scope:'learning-development-audio'},audioSecret,{audience:'learning-development-audio',expiresIn:'2h'}));
      const json=res.json.bind(res);
      res.json=value=>json(transform(value,{staff,token}));
      req.developmentLearningViewer=viewer;
      return next();
    }catch(error){return next(error);}
  }
  async function audio(req,res){
    res.set('Cache-Control','private, no-store');
    try{
      if(!['normal','slow'].includes(req.params.variant)||!/^[a-f0-9]{64}$/.test(req.params.key))return res.status(404).end();
      let viewer=await tokenGuard.optionalUser(req);
      if(!viewer&&typeof req.query.token==='string'){
        const decoded=jwt.verify(req.query.token,audioSecret,{audience:'learning-development-audio'});
        if(decoded.scope!=='learning-development-audio'||!decoded.userId)return res.status(401).end();
        viewer=await tokenGuard.check({...decoded,id:decoded.userId});
      }
      if(!publicRelease&&!isStaff(viewer))return res.status(403).end();
      const file=config.audio[req.params.variant]?.[req.params.key];
      if(!file)return res.status(404).end();
      res.type('audio/mpeg');
      return res.sendFile(path.resolve(file),{headers:{'Cache-Control':'private, no-store'}},error=>{if(error&&!res.headersSent)res.status(error.status||500).end();});
    }catch(error){return res.status(error.status===503?503:401).end();}
  }
  return {middleware,audio,transform,isStaff,units};
}
module.exports={createDevelopmentLearning};
