'use strict';
/**
 * Private Mac -> admin-only feature session index.
 * Chat contents, account emails, cookies and login data NEVER enter this index.
 */
const fs=require('fs');
const path=require('path');
const HOME=process.env.HOME||'/path/to/local/workspace';
const file=path.join(HOME,'status','agent-feature-sessions.json');
const validRole=/^[a-z0-9][a-z0-9-]{0,63}$/;
const validProfile=/^Profile \d{1,3}$/;
function clean(s,max=160){return String(s==null?'':s).replace(/[\u0000-\u001F\u007F]/g,' ').trim().slice(0,max);}
function cleanChatURL(v){
 if(typeof v!=='string'||v.length>360)return null;
 try{
  const u=new URL(v);
  if(u.protocol!=='https:'||u.hostname!=='chatgpt.com'||u.username||u.password||u.port||u.search||u.hash)return null;
  if(!/^\/c\/[a-zA-Z0-9-]{8,100}$/.test(u.pathname))return null;
  return u.href;
 }catch(_){return null;}
}
function normalize(payload){
 if(!payload||!Array.isArray(payload.accounts)||!Array.isArray(payload.conversations))return {error:'Expected account and conversation arrays',status:400};
 if(payload.accounts.length>120||payload.conversations.length>1000)return {error:'Index too large',status:400};
 const accounts=[],roles=new Set();
 for(const raw of payload.accounts){
  if(!raw||typeof raw.role!=='string'||!validRole.test(raw.role))continue;
  const role=raw.role.toLowerCase();
  if(roles.has(role))continue;
  roles.add(role);
  accounts.push({
    role,
    profile:typeof raw.profile==='string'&&validProfile.test(raw.profile)?raw.profile:null,
    status:clean(raw.status,44)||'Unverified',
  });
 }
 const conversations=[],seen=new Set();
 for(const raw of payload.conversations){
  if(!raw||typeof raw.agent!=='string'||!validRole.test(raw.agent))continue;
  const agent=raw.agent.toLowerCase(),url=cleanChatURL(raw.url);
  if(!url||!roles.has(agent)||seen.has(agent+'|'+url))continue;
  seen.add(agent+'|'+url);
  conversations.push({agent,url,title:clean(raw.title,120)||'Saved conversation',last_opened:typeof raw.last_opened==='number'&&Number.isFinite(raw.last_opened)?raw.last_opened:null});
 }
 return {version:1,source:'erydu-mac-manager',synced_at:new Date().toISOString(),accounts,conversations};
}
function save(payload){
 const result=normalize(payload);
 if(result.error)return result;
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const tmp=file+'.tmp.'+process.pid;
 fs.writeFileSync(tmp,JSON.stringify(result),{flag:'wx',mode:0o600});
 fs.renameSync(tmp,file);
 return {ok:true,accounts:result.accounts.length,conversations:result.conversations.length,synced_at:result.synced_at};
}
function read(){
 try{
  const raw=JSON.parse(fs.readFileSync(file,'utf8'));
  if(raw.version!==1||!Array.isArray(raw.accounts)||!Array.isArray(raw.conversations))throw Error('Invalid schema');
  return raw;
 }catch(e){
  if(e.code!=='ENOENT')console.error('[agent-features] index unavailable:',e.message);
  return {version:1,source:'not-paired',synced_at:null,accounts:[],conversations:[]};
 }
}
module.exports={normalize,save,read};
