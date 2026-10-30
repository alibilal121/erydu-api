'use strict';
const db=require('../../config/database');
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
async function selection(userId){
 const [curriculum]=await db.query('SELECT grade_id FROM school_student_curriculum WHERE user_id=? LIMIT 1',[userId]);
 const grade_id=curriculum[0]?.grade_id||null;
 if(!grade_id)return {grade_id:null,book_ids:[]};
 const [rows]=await db.query('SELECT book_id FROM school_library_imports WHERE user_id=? AND grade_id=?',[userId,grade_id]);
 return {grade_id,book_ids:rows.map(r=>r.book_id)};
}
async function setImported(userId,bookId,imported){
 if(typeof imported!=='boolean'||typeof bookId!=='string'||!bookId||bookId.length>36)throw fail('Invalid book selection');
 const state=await selection(userId);
 if(!state.grade_id)throw fail('اختر صفك الدراسي أولاً',409);
 if(imported){
  const visible=await require('../marketplaceService').listPurchasedForUser(userId);
  if(!visible.some(b=>b.id===bookId))throw fail('الكتاب غير متاح في مكتبتك',403);
  await db.query('INSERT INTO school_library_imports (user_id,grade_id,book_id) VALUES (?,?,?) ON DUPLICATE KEY UPDATE updated_at=NOW()',[userId,state.grade_id,bookId]);
 }else await db.query('DELETE FROM school_library_imports WHERE user_id=? AND grade_id=? AND book_id=?',[userId,state.grade_id,bookId]);
 return selection(userId);
}
async function books(userId,gradeId,withCounts=false){
 const state=await selection(userId);
 if(!state.grade_id||state.grade_id!==gradeId||!state.book_ids.length)return [];
 const selected=new Set(state.book_ids);
 const visible=await require('../marketplaceService').listPurchasedForUser(userId);
 const result=visible.filter(b=>selected.has(b.id));
 if(withCounts&&result.length){
  const [counts]=await db.query("SELECT b.id,(SELECT COUNT(*) FROM marketplace_book_lessons l WHERE l.book_id=b.id AND l.status='published') AS lesson_count,(SELECT COUNT(*) FROM marketplace_book_units u WHERE u.book_id=b.id) AS unit_count FROM marketplace_books b WHERE b.id IN (?)",[result.map(b=>b.id)]);
  const byId=new Map(counts.map(r=>[r.id,r]));return result.map(b=>({...b,...byId.get(b.id)}));
 }
 return result;
}
async function officialBooks(userId){
 const [curriculum]=await db.query('SELECT c.grade_id,c.branch_id,br.code AS branch_code FROM school_student_curriculum c LEFT JOIN school_branches br ON br.id=c.branch_id WHERE c.user_id=? LIMIT 1',[userId]);
 const student=curriculum[0];
 if(!student?.grade_id)return {grade_id:null,branch:null,books:[],imported_ids:[]};
 const [rows]=await db.query("SELECT b.id,b.grade_id,b.subject_id,b.title_ar,b.title_en,b.cover_url,b.is_free FROM marketplace_books b WHERE b.grade_id=? AND b.status='published' AND b.is_free=1 AND b.id LIKE 'mb_iraq2526_%' ORDER BY b.subject_id,b.title_ar",[student.grade_id]);
 const grade=Number(student.grade_id.split('-')[1]);
 const branch=student.branch_code||null;
 const eligible=rows.filter(b=>{
  const isDist=b.id.startsWith('mb_iraq2526_04_');
  if(isDist)return false; // Distinguished schools need explicit school-track verification, not automatic assignment.
  const isSci=b.id.endsWith('_Sci'),isLit=b.id.endsWith('_Lit');
  if(isSci||isLit){
    if(grade<10)return false;
    if(branch!=='scientific'&&branch!=='literary')return false;
    return (isSci&&branch==='scientific')||(isLit&&branch==='literary');
  }
  return true;
 });
 const [mine]=await db.query("SELECT book_id FROM school_library_imports WHERE user_id=? AND grade_id=?",[userId,student.grade_id]);
 return {grade_id:student.grade_id,branch,books:eligible,imported_ids:mine.map(x=>x.book_id)};
}
async function importOfficialBooks(userId,bookIds){
 const current=await officialBooks(userId);
 if(!current.grade_id)throw fail('اختر صفك الدراسي أولاً',409);
 if(bookIds!==undefined&&(!Array.isArray(bookIds)||bookIds.length>100||bookIds.some(id=>typeof id!=='string'||id.length>36)))throw fail('Invalid book IDs');
 const allowed=new Set(current.books.map(b=>b.id));
 const chosen=bookIds===undefined?current.books.map(b=>b.id):[...new Set(bookIds)];
 if(chosen.some(id=>!allowed.has(id)))throw fail('Book does not match your grade and branch',403);
 if(!chosen.length)return {...current,added:0};
 const connection=await db.getConnection();let added=0;
 try{
  await connection.beginTransaction();
  for(const bookId of chosen){
   const id='mp_'+require('crypto').randomBytes(12).toString('hex');
   const [purchase]=await connection.query("INSERT IGNORE INTO marketplace_purchases (id,user_id,book_id,order_id,amount,currency) VALUES (?,?,?,NULL,0,'IQD')",[id,userId,bookId]);
   added+=purchase.affectedRows;
   await connection.query('INSERT INTO school_library_imports (user_id,grade_id,book_id) VALUES (?,?,?) ON DUPLICATE KEY UPDATE updated_at=NOW()',[userId,current.grade_id,bookId]);
  }
  await connection.commit();
 }catch(e){await connection.rollback();throw e}finally{connection.release()}
 return {...await officialBooks(userId),added};
}
module.exports={selection,setImported,books,officialBooks,importOfficialBooks};