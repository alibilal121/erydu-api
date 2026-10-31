const db = require('../../config/database');
const crypto = require('crypto');
const grader = require('./writtenExamGrader');
const parse = v => typeof v === 'string' ? JSON.parse(v) : v;
const error = (message, status = 400) => Object.assign(new Error(message), {status});
async function get(id) {
  const [rows] = await db.query('SELECT * FROM school_assessment_papers WHERE assessment_id = ?', [id]);
  return rows[0] ? {...rows[0], paper: parse(rows[0].paper_json)} : null;
}
function publicPaper(paper) {
  const {groups = []} = paper;
  return {title:paper.title, source_image:paper.source_image, source_images:Array.isArray(paper.source_images)?paper.source_images:undefined, source_url:paper.source_url, instructions:paper.instructions, max_score:paper.max_score, groups: groups.map(g => ({id:g.id,title:g.title,answer_count:g.answer_count,
    questions:g.questions.map(q => ({id:q.id,text:q.text,points:q.points ?? null}))}))};
}
function cleanResponses(paper, answers) {
  const out = {};
  const ids = new Set(paper.groups.flatMap(g => g.questions.map(q => q.id)));
  for (const [id, value] of Object.entries(answers || {})) if (ids.has(id) && typeof value === 'string') out[id] = value.slice(0,12000);
  for (const g of paper.groups) if (g.questions.filter(q => out[q.id]?.trim()).length > g.answer_count) throw error(`اختر ${g.answer_count} فقط في ${g.title}`,422);
  return out;
}
function validatePaper(paper, aiEnabled) {
  if (!paper || !Array.isArray(paper.groups) || !paper.groups.length || paper.groups.length > 30) throw error('Paper groups are required');
  if (paper.max_score !== 100) throw error('Official paper total must be 100');
  const seen = new Set();
  let maximum = 0;
  for (const g of paper.groups) {
    if (!Array.isArray(g.questions) || !g.questions.length || !Number.isInteger(g.answer_count) || g.answer_count < 1 || g.answer_count > g.questions.length) throw error('Invalid answer choice count');
    for (const q of g.questions) {
      if (!/^[a-zA-Z0-9_-]{1,60}$/.test(q.id) || seen.has(q.id) || typeof q.text !== 'string' || !q.text.trim()) throw error('Invalid or duplicate question');
      seen.add(q.id);
      if (aiEnabled && q.text.startsWith('اكتب إجابة السؤال')) throw error('Replace the answer-entry instructions with the original question text before enabling AI');
      if (aiEnabled && (!paper.verified || typeof q.reference !== 'string' || !q.reference.trim() || !Number.isFinite(q.points) || q.points <= 0 || q.points > 100)) throw error('Verify original questions, marks and reference answers before enabling AI');
    }
    if (aiEnabled) {
      if (g.answer_count === g.questions.length) maximum += g.questions.reduce((sum,q) => sum + q.points, 0);
      else {
        if (!g.questions.every(q => q.points === g.questions[0].points)) throw error('Choice alternatives must have equal marks');
        maximum += g.answer_count * g.questions[0].points;
      }
    }
  }
  if (aiEnabled && maximum !== paper.max_score) throw error('Question marks must total 100 after applying choice rules');
  return paper;
}
async function save(id, data) {
  const [existing] = await db.query('SELECT id FROM school_assessments WHERE id = ?', [id]);
  if (!existing.length) throw error('Assessment not found',404);
  if (!data.ai_enabled && !data.human_required) throw error('Enable human review when AI is off');
  const paper = validatePaper(data.paper, !!data.ai_enabled);
  // Sources are links, never executable HTML; the UI only renders plain text and images.
  if (paper.source_images !== undefined && (!Array.isArray(paper.source_images) || !paper.source_images.length || paper.source_images.length > 16)) throw error('One to sixteen original paper pages are required');
  for (const url of [paper.source_image, paper.source_url, ...(paper.source_images || [])]) if (url && (typeof url !== 'string' || !/^https:\/\//.test(url))) throw error('Sources must be HTTPS URLs');
  if (data.marketplace_book_id) {
    const [b] = await db.query("SELECT id FROM marketplace_books WHERE id = ? AND status = 'published'", [data.marketplace_book_id]);
    if (!b.length) throw error('Published book not found');
  }
  await db.query(`INSERT INTO school_assessment_papers (assessment_id, marketplace_book_id, year, round_code, source_url, ai_enabled, human_required, paper_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE marketplace_book_id=VALUES(marketplace_book_id), year=VALUES(year), round_code=VALUES(round_code), source_url=VALUES(source_url), ai_enabled=VALUES(ai_enabled), human_required=VALUES(human_required), paper_json=VALUES(paper_json)`,
    [id,data.marketplace_book_id||null,data.year||null,data.round_code||null,paper.source_url||null,data.ai_enabled?1:0,data.human_required?1:0,JSON.stringify(paper)]);
  return get(id);
}
async function submit(attempt, answers, userId) {
  const config = await get(attempt.assessment_id);
  if (!config) throw error('Written paper not found',404);
  const stored = parse(attempt.answers_json || '{}');
  const paper = stored.paper_snapshot || config.paper;
  const responses = cleanResponses(paper, (answers || []).find(a => a.item_id === `paper:${attempt.assessment_id}`)?.answer_json?.responses);
  const report = {written:true,status:'awaiting_review',ai_status:config.ai_enabled?'pending':'not_requested',human_required:!!config.human_required,paper:publicPaper(paper),responses,per_item:[],skills:{}};
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [claimed] = await connection.query(`UPDATE school_assessment_attempts SET submitted_at=NOW(), score=NULL, max_score=?, answers_json=?, report_json=? WHERE id=? AND user_id=? AND submitted_at IS NULL`,
      [paper.max_score,JSON.stringify({item_ids:[`paper:${attempt.assessment_id}`],answers:[{item_id:`paper:${attempt.assessment_id}`,answer_json:{responses}}]}),JSON.stringify(report),attempt.id,userId]);
    if (!claimed.affectedRows) throw error('Attempt already submitted',409);
    await connection.query(`INSERT INTO school_assessment_written_reviews (attempt_id, assessment_id, paper_json, responses_json, ai_status) VALUES (?, ?, ?, ?, ?)`,[attempt.id,attempt.assessment_id,JSON.stringify(paper),JSON.stringify(responses),config.ai_enabled?'pending':'not_requested']);
    await connection.commit();
  } catch(e) {await connection.rollback();throw e;} finally {connection.release();}
  if (config.ai_enabled) runAI(attempt.id).catch(e => console.error('[written exam] AI job failed:',e.message));
  return {attempt_id:attempt.id,score:null,max_score:paper.max_score,percent:null,report};
}
async function runAI(attemptId) {
  const [rows] = await db.query('SELECT * FROM school_assessment_written_reviews WHERE attempt_id=?',[attemptId]);
  const row=rows[0];if(!row)throw error('Review not found',404);
  const config=await get(row.assessment_id);
  if(!config?.ai_enabled)throw error('AI feedback is switched off',409);
  const paper=parse(row.paper_json);validatePaper(paper,true);
  const [claim]=await db.query(`UPDATE school_assessment_written_reviews SET ai_status='running', ai_started_at=NOW() WHERE attempt_id=? AND (ai_status <> 'running' OR ai_started_at < DATE_SUB(NOW(), INTERVAL 5 MINUTE))`,[attemptId]);
  if(!claim.affectedRows)throw error('AI feedback is already running',409);
  let feedback;
  try {feedback=await grader.grade(paper,parse(row.responses_json));}
  catch(e){await db.query("UPDATE school_assessment_written_reviews SET ai_status='failed' WHERE attempt_id=?",[attemptId]);await syncReport(attemptId);throw e;}
  await db.query("UPDATE school_assessment_written_reviews SET ai_status='done', ai_json=? WHERE attempt_id=?",[JSON.stringify(feedback),attemptId]);
  await syncReport(attemptId);return feedback;
}
async function syncReport(attemptId) {
  const connection=await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows]=await connection.query('SELECT * FROM school_assessment_written_reviews WHERE attempt_id=? FOR UPDATE',[attemptId]);
    const row=rows[0];const config=await get(row.assessment_id);
    const paper=parse(row.paper_json);const ai=row.ai_json?parse(row.ai_json):null;const human=row.human_json?parse(row.human_json):null;
    const final=human||(!config.human_required?ai:null);
    const report={written:true,status:human?'reviewed':final?'ai_estimated':'awaiting_review',ai_status:row.ai_status,human_required:!!config.human_required,paper:publicPaper(paper),responses:parse(row.responses_json),ai,human,per_item:[],skills:{}};
    await connection.query('UPDATE school_assessment_attempts SET score=?, max_score=?, report_json=? WHERE id=?',[final?.score??null,paper.max_score,JSON.stringify(report),attemptId]);
    await connection.commit();
  }catch(e){await connection.rollback();throw e;}finally{connection.release();}
}
async function reviews(id) {
  const [rows]=await db.query(`SELECT r.*, a.user_id, a.started_at, a.submitted_at FROM school_assessment_written_reviews r JOIN school_assessment_attempts a ON a.id=r.attempt_id WHERE r.assessment_id=? ORDER BY r.created_at DESC LIMIT 100`,[id]);
  return rows.map(r=>({...r,paper:parse(r.paper_json),responses:parse(r.responses_json),ai:r.ai_json?parse(r.ai_json):null,human:r.human_json?parse(r.human_json):null,paper_json:undefined,responses_json:undefined,ai_json:undefined,human_json:undefined}));
}
async function humanReview(attemptId, reviewerId, data) {
  const score=Number(data.score);if(data.score === '' || data.score == null || !Number.isFinite(score)||score<0||score>100||typeof data.feedback!=='string'||!data.feedback.trim())throw error('Provide a score from 0 to 100 and review feedback');
  const connection=await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows]=await connection.query('SELECT * FROM school_assessment_written_reviews WHERE attempt_id=? FOR UPDATE',[attemptId]);
    const row=rows[0];if(!row)throw error('Review not found',404);
    if(Number(data.version)!==row.version)throw error('Another reviewer changed this answer. Reload before saving.',409);
    const human={score,feedback:data.feedback.slice(0,12000),reviewer_id:reviewerId,reviewed_at:new Date().toISOString(),estimated:false};
    await connection.query('INSERT INTO school_assessment_review_audit (id,attempt_id,reviewer_id,previous_json,revised_json) VALUES (?, ?, ?, ?, ?)',[crypto.randomUUID(),attemptId,reviewerId,row.human_json,JSON.stringify(human)]);
    await connection.query("UPDATE school_assessment_written_reviews SET human_json=?, status='reviewed', reviewer_id=?, reviewed_at=NOW(), version=version+1 WHERE attempt_id=?",[JSON.stringify(human),reviewerId,attemptId]);
    await connection.commit();
  }catch(e){await connection.rollback();throw e;}finally{connection.release();}
  await syncReport(attemptId);return {ok:true};
}
module.exports={get,save,publicPaper,cleanResponses,validatePaper,submit,reviews,humanReview,runAI};
