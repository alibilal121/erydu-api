'use strict';
// Bounded arithmetic parser: never evaluates JavaScript or accepts identifiers.
function parseComplexAnswer(raw){
 try{
  if(typeof raw!=='string'||!raw.trim()||raw.length>160)return null;
  const s=raw.trim().toLowerCase().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/٫/g,'.').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^('+[...m].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(c)?String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)):'-').join('')+')').replace(/\s+/g,'');
  const tokens=s.match(/sqrt|√|(?:\d+(?:\.\d*)?|\.\d+)|[i()+*/^\-]/g)||[];
  if(tokens.join('')!==s||tokens.length>100)return null;
  let pos=0,depth=0;
  const safe=z=>{if(!z.every(Number.isFinite)||Math.max(...z.map(Math.abs))>1e14)throw Error('range');return z};
  const mul=(a,b)=>safe([a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]]);
  const div=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];if(!d)throw Error('zero');return safe([(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d])};
  function primary(){if(++depth>20)throw Error('depth');let value;const t=tokens[pos++];if(t==='('){value=sum();if(tokens[pos++]!==')')throw Error('close')}else if(t==='i')value=[0,1];else if(t==='sqrt'||t==='√'){const z=primary(),r=Math.hypot(...z);value=[Math.sqrt(Math.max(0,(r+z[0])/2)),(z[1]<0?-1:1)*Math.sqrt(Math.max(0,(r-z[0])/2))]}else if(t&&/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))value=[Number(t),0];else throw Error('token');depth--;return safe(value)}
  function power(){let v=primary();if(tokens[pos]==='^'){pos++;const e=unary();if(e[1]!==0||!Number.isInteger(e[0])||Math.abs(e[0])>4096)throw Error('exponent');let n=Math.abs(e[0]),a=v,r=[1,0];while(n){if(n%2)r=mul(r,a);n=Math.floor(n/2);if(n)a=mul(a,a)}v=e[0]<0?div([1,0],r):r}return v}
  function unary(){if(tokens[pos]==='+'){pos++;return unary()}if(tokens[pos]==='-'){pos++;const a=unary();return [-a[0],-a[1]]}return power()}
  const starts=t=>t==='('||t==='i'||t==='sqrt'||t==='√'||!!t&&/^(?:\d|\.)/.test(t);
  function product(){let v=unary();while(pos<tokens.length){const t=tokens[pos];if(t==='*'||t==='/'){pos++;const w=unary();v=t==='*'?mul(v,w):div(v,w)}else if(starts(t))v=mul(v,unary());else break}return v}
  function sum(){let v=product();while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++],w=product();v=safe([v[0]+(op==='+'?w[0]:-w[0]),v[1]+(op==='+'?w[1]:-w[1])])}return v}
  const result=sum();return pos===tokens.length?safe(result):null;
 }catch{return null}
}
function sameComplex(actual,expected){return Array.isArray(actual)&&Array.isArray(expected)&&expected.length===2&&expected.every(Number.isFinite)&&actual.every((v,i)=>Math.abs(v-expected[i])<=1e-9*Math.max(1,Math.abs(expected[i])))}
module.exports={parseComplexAnswer,sameComplex};
