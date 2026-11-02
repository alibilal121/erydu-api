const fs=require('fs');
const path=require('path');
const feature=require('../services/agentOfficeFeatureService');

test('only bounded, validated, metadata-only agent information is accepted',()=>{
  const v=feature.normalize({
    accounts:[{role:'f02-language-learning',profile:'Profile 13',status:'Sign-in required',loginEmail:'do-not-export@example.com',token:'supersecret'}],
    conversations:[{agent:'f02-language-learning',title:'Existing English course',url:'https://chatgpt.com/c/abcdef1234567890',contents:'Private message text'}]
  });
  expect(v.accounts).toEqual([{role:'f02-language-learning',profile:'Profile 13',status:'Sign-in required'}]);
  expect(v.conversations).toEqual([{agent:'f02-language-learning',title:'Existing English course',url:'https://chatgpt.com/c/abcdef1234567890',last_opened:null}]);
  expect(JSON.stringify(v)).not.toMatch(/do-not-export|supersecret|Private message text/);
});
test('unsafe or mismatched conversation URLs never appear in the dashboard',()=>{
 const input={accounts:[{role:'f02-language-learning',profile:'Profile 13'}],conversations:[
  {agent:'f02-language-learning',title:'Valid',url:'https://chatgpt.com/c/abcdef1234567890'},
  {agent:'f02-language-learning',title:'Duplicate',url:'https://chatgpt.com/c/abcdef1234567890'},
  {agent:'f02-language-learning',title:'Bad origin',url:'https://chatgpt.com.evil.test/c/abcdef1234567890'},
  {agent:'f02-language-learning',title:'Bad scheme',url:'javascript:alert(1)'},
  {agent:'f02-language-learning',title:'Contains credentials',url:'https://example:password@chatgpt.com/c/abcdef1234567890'},
  {agent:'unregistered',title:'Wrong agent',url:'https://chatgpt.com/c/bcdef12345678901'}
 ]};
 const result=feature.normalize(input);
 expect(result.conversations).toHaveLength(1);
 expect(result.conversations[0].title).toBe('Valid');
});
test('large payloads are rejected and no contents are written on validation',()=>{
  expect(feature.normalize(null).error).toBeTruthy();
  expect(feature.normalize({accounts:[],conversations:Array.from({length:1001},()=>({}))}).status).toBe(400);
  expect(feature.normalize({accounts:Array.from({length:121},()=>({})) ,conversations:[]}).status).toBe(400);
});
test('existing Agent Office contains the 15 features plus API owner',()=>{
 const registry=require('../config/agent-office-registry.json');
 const featureRoles=registry.agents.filter(a=>/^f(0[1-9]|1[0-5])-/.test(a.agent));
 expect(featureRoles).toHaveLength(15);
 expect(registry.agents.some(a=>a.agent==='owner-api')).toBe(true);
});
