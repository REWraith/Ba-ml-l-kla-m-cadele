/* Ekrandan Hayata — Tek Merkezî Veritabanı Sunucusu (Node.js + node:sqlite)
   Çalıştırma: node server.js (varsayılan port: 3000) */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const os = require('node:os');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'ekrandan-hayata.db');

const MAX_QUIZ_SCORE = 100;
const QUIZ_PRESETS = [4, 5, 10];
const DEFAULT_QUESTION_COUNT = 4;
const ADMIN_LOGIN_PIN = process.env.ADMIN_PIN || '0920';
const DEFAULT_ACTIVE_CATEGORIES = { ekran: true, sigara: true, teknoloji: false, guvenlik: false, yapayzeka: false };
const DEFAULT_CONFIG = {
  project: 'Bağımlılıkla Mücadele Farkındalık Projesi',
  university: 'Zonguldak Bülent Ecevit Üniversitesi',
  period: '2026',
  prefix: 'BEUN'
};

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Load seed questions from questions.js once for initial DB seeding
function loadSeedQuestions() {
  const ctx = {};
  const src = fs.readFileSync(path.join(ROOT_DIR, 'questions.js'), 'utf8');
  vm.runInNewContext(`${src}\nthis.QUESTION_CATEGORIES=QUESTION_CATEGORIES;\nthis.seedQuestionsByGrade=seedQuestionsByGrade;`, ctx);
  return { categories: ctx.QUESTION_CATEGORIES, byGrade: ctx.seedQuestionsByGrade };
}
const SEED = loadSeedQuestions();
const VALID_TOPICS = new Set(SEED.categories.map(c => c.id));

// Initialize SQLite database
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS classes (
    grade INTEGER NOT NULL,
    section TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (grade, section)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grade INTEGER NOT NULL,
    topic TEXT NOT NULL,
    visual TEXT NOT NULL,
    text TEXT NOT NULL,
    options_json TEXT NOT NULL,
    correct INTEGER NOT NULL,
    fact TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS results (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    grade INTEGER NOT NULL,
    section TEXT NOT NULL,
    score INTEGER NOT NULL,
    max INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    wrong INTEGER NOT NULL,
    code TEXT NOT NULL,
    details_json TEXT NOT NULL,
    completed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS logs (
    id TEXT PRIMARY KEY,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL UNIQUE,
    pin_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_questions_grade ON questions(grade);
  CREATE INDEX IF NOT EXISTS idx_results_grade_score ON results(grade, score DESC, completed_at ASC);
  CREATE INDEX IF NOT EXISTS idx_logs_created ON logs(created_at ASC);
`);

function runTx(fn) {
  db.exec('BEGIN');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

const stmt = {
  getSetting: db.prepare('SELECT value FROM settings WHERE key = ?'),
  setSetting: db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
  classCount: db.prepare('SELECT COUNT(*) AS c FROM classes'),
  insertClass: db.prepare('INSERT INTO classes (grade, section, active) VALUES (?, ?, 1)'),
  getClasses: db.prepare('SELECT grade, section, active FROM classes ORDER BY grade, section'),
  getClassRow: db.prepare('SELECT active FROM classes WHERE grade = ? AND section = ?'),
  updateClass: db.prepare('UPDATE classes SET active = ? WHERE grade = ? AND section = ?'),
  questionCount: db.prepare('SELECT COUNT(*) AS c FROM questions'),
  getQuestionsAll: db.prepare('SELECT id, grade, topic, visual, text, options_json, correct, fact FROM questions ORDER BY grade, id'),
  getQuestionsByGrade: db.prepare('SELECT id, grade, topic, visual, text, options_json, correct, fact FROM questions WHERE grade = ?'),
  getQuestionById: db.prepare('SELECT id, grade, topic, visual, text, options_json, correct, fact FROM questions WHERE id = ?'),
  getQuestionMetaById: db.prepare('SELECT grade, topic, text FROM questions WHERE id = ?'),
  getQuestionCountsByTopic: db.prepare('SELECT grade, topic, COUNT(*) AS cnt FROM questions GROUP BY grade, topic'),
  insertQuestion: db.prepare('INSERT INTO questions (grade, topic, visual, text, options_json, correct, fact, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'),
  deleteQuestion: db.prepare('DELETE FROM questions WHERE id = ?'),
  getTeachers: db.prepare('SELECT id, name, created_at AS createdAt FROM teachers ORDER BY created_at DESC'),
  getTeacherByKey: db.prepare('SELECT id, name, pin_hash FROM teachers WHERE name_key = ?'),
  getTeacherById: db.prepare('SELECT id, pin_hash FROM teachers WHERE id = ?'),
  insertTeacher: db.prepare('INSERT INTO teachers (id, name, name_key, pin_hash, created_at) VALUES (?, ?, ?, ?, ?)'),
  deleteTeacher: db.prepare('DELETE FROM teachers WHERE id = ?'),
  updateTeacherPin: db.prepare('UPDATE teachers SET pin_hash = ? WHERE id = ?'),
  getResultsAll: db.prepare('SELECT id, name, grade, section, score, max, correct, wrong, code, details_json, completed_at FROM results ORDER BY completed_at ASC'),
  getResultById: db.prepare('SELECT id, name, grade, section, score, max, code FROM results WHERE id = ?'),
  getGradeRanks: db.prepare('SELECT id FROM results WHERE grade = ? ORDER BY score DESC, completed_at ASC'),
  resultCount: db.prepare('SELECT COUNT(*) AS c FROM results'),
  insertResult: db.prepare('INSERT INTO results (id, name, grade, section, score, max, correct, wrong, code, details_json, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'),
  deleteResult: db.prepare('DELETE FROM results WHERE id = ?'),
  deleteAllResults: db.prepare('DELETE FROM results'),
  getLogs: db.prepare('SELECT id, admin_name AS adminName, action, detail, created_at AS createdAt FROM logs ORDER BY created_at ASC'),
  insertLog: db.prepare('INSERT INTO logs (id, admin_name, action, detail, created_at) VALUES (?, ?, ?, ?, ?)')
};

function getSetting(key, fallback) {
  const row = stmt.getSetting.get(key);
  if (!row) return fallback;
  try { return JSON.parse(row.value); } catch { return row.value; }
}

function setSetting(key, value) {
  stmt.setSetting.run(key, JSON.stringify(value));
}

function seedDatabaseIfNeeded() {
  if (!getSetting('sessionSecret', null)) {
    setSetting('sessionSecret', crypto.randomBytes(32).toString('hex'));
  }
  if (!getSetting('config', null)) setSetting('config', DEFAULT_CONFIG);
  if (!getSetting('questionCount', null)) setSetting('questionCount', DEFAULT_QUESTION_COUNT);
  if (!getSetting('activeCategories', null)) setSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES);

  if (stmt.classCount.get().c === 0) {
    runTx(() => {
      for (let g = 1; g <= 4; g++) {
        for (let j = 0; j < 8; j++) stmt.insertClass.run(g, String.fromCharCode(65 + j));
      }
    });
  }

  if (!getSetting('questionsSeeded', false) && stmt.questionCount.get().c === 0) {
    const now = new Date().toISOString();
    runTx(() => {
      for (const g of [1, 2, 3, 4]) {
        for (const q of (SEED.byGrade[g] || [])) {
          stmt.insertQuestion.run(q.grade, q.topic || 'ekran', q.visual || '❓', q.text, JSON.stringify(q.options), q.correct, q.fact || '', now);
        }
      }
      setSetting('questionsSeeded', true);
    });
  }
}

seedDatabaseIfNeeded();
const SESSION_SECRET = getSetting('sessionSecret', '');

// PIN hashing & Token signing
function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPin(pin, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(pin), salt, 32);
  const keyBuf = Buffer.from(keyHex, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

function createToken(adminName, role, teacherId = null) {
  const payload = Buffer.from(JSON.stringify({
    adminName,
    role,
    teacherId,
    exp: Date.now() + 1000 * 60 * 60 * 12 // 12 hours
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot < 1) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.adminName || !data.role || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function getAllTeachers() {
  return stmt.getTeachers.all();
}

function mapQuestion(row) {
  return {
    id: row.id,
    grade: row.grade,
    topic: row.topic,
    visual: row.visual,
    text: row.text,
    options: JSON.parse(row.options_json),
    correct: row.correct,
    fact: row.fact
  };
}

function mapResult(row) {
  let details = [];
  try { details = JSON.parse(row.details_json); } catch {}
  return {
    id: row.id,
    name: row.name,
    grade: row.grade,
    section: row.section,
    score: row.score,
    max: row.max,
    correct: row.correct,
    wrong: row.wrong,
    code: row.code,
    details,
    completedAt: row.completed_at
  };
}

function getAllClasses() {
  return stmt.getClasses.all().map(c => ({ grade: c.grade, section: c.section, active: !!c.active }));
}

function getQuestionsByGrade() {
  const grouped = { 1: [], 2: [], 3: [], 4: [] };
  for (const r of stmt.getQuestionsAll.all()) {
    if (grouped[r.grade]) grouped[r.grade].push(mapQuestion(r));
  }
  return grouped;
}

function getActiveCountsByGrade() {
  const activeCats = getSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES);
  const totals = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const actives = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const row of stmt.getQuestionCountsByTopic.all()) {
    if (!(row.grade in totals)) continue;
    totals[row.grade] += row.cnt;
    if (activeCats[row.topic || 'ekran'] !== false) actives[row.grade] += row.cnt;
  }
  return {
    1: actives[1] || totals[1],
    2: actives[2] || totals[2],
    3: actives[3] || totals[3],
    4: actives[4] || totals[4]
  };
}

function getPublicPayload() {
  const qCount = getSetting('questionCount', DEFAULT_QUESTION_COUNT);
  return {
    classes: getAllClasses(),
    config: getSetting('config', DEFAULT_CONFIG),
    questionCount: QUIZ_PRESETS.includes(qCount) ? qCount : DEFAULT_QUESTION_COUNT,
    activeCategories: getSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES),
    activeCountsByGrade: getActiveCountsByGrade()
  };
}

function getAdminPanelPayload(adminName) {
  return {
    adminName,
    teachers: getAllTeachers(),
    logs: stmt.getLogs.all()
  };
}

function getAdminDashboardPayload(adminName) {
  const qCount = getSetting('questionCount', DEFAULT_QUESTION_COUNT);
  return {
    adminName,
    results: stmt.getResultsAll.all().map(mapResult),
    classes: getAllClasses(),
    questionsByGrade: getQuestionsByGrade(),
    activeCategories: getSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES),
    questionCount: QUIZ_PRESETS.includes(qCount) ? qCount : DEFAULT_QUESTION_COUNT,
    config: getSetting('config', DEFAULT_CONFIG)
  };
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function insertLog(adminName, action, detail) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  stmt.insertLog.run(id, adminName, action, detail, new Date().toISOString());
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('İstek boyutu çok büyük.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { reject(new Error('Geçersiz JSON verisi.')); }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const PUBLIC_FILES = new Set(['index.html', 'app.js', 'style.css']);

function serveStatic(reqPath, res) {
  const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const safePath = path.normalize(path.join(ROOT_DIR, rel));
  const relNorm = path.relative(ROOT_DIR, safePath).replaceAll('\\', '/');
  const allowed = PUBLIC_FILES.has(relNorm) || relNorm.startsWith('assets/');
  if (!allowed || relNorm.startsWith('..')) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(safePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(safePath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': relNorm.startsWith('assets/') ? 'public, max-age=86400' : 'no-cache'
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method;

  try {
    // Public endpoints
    if (method === 'GET' && pathname === '/api/public') {
      return sendJson(res, 200, getPublicPayload());
    }

    if (method === 'POST' && pathname === '/api/quiz/start') {
      const body = await readJsonBody(req);
      const grade = Number(body.grade);
      if (![1, 2, 3, 4].includes(grade)) return sendJson(res, 400, { error: 'Geçersiz sınıf seviyesi.' });

      const activeCats = getSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES);
      const allGrade = stmt.getQuestionsByGrade.all(grade).map(mapQuestion);
      let pool = allGrade.filter(q => activeCats[q.topic || 'ekran'] !== false);
      if (!pool.length) pool = allGrade;

      const qCountSetting = getSetting('questionCount', DEFAULT_QUESTION_COUNT);
      const targetCount = QUIZ_PRESETS.includes(qCountSetting) ? qCountSetting : DEFAULT_QUESTION_COUNT;
      const pointsPerQuestion = MAX_QUIZ_SCORE / targetCount;
      const count = Math.min(targetCount, pool.length);
      const maxScore = count === targetCount ? MAX_QUIZ_SCORE : count * pointsPerQuestion;
      const quiz = shuffleArray(pool).slice(0, count);

      return sendJson(res, 200, { pointsPerQuestion, maxScore, questions: quiz });
    }

    if (method === 'POST' && pathname === '/api/results') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const grade = Number(body.grade);
      const section = String(body.section || '').trim();
      const answers = Array.isArray(body.answers) ? body.answers : [];
      if (name.length < 2 || name.length > 20 || ![1, 2, 3, 4].includes(grade) || !section || !answers.length) {
        return sendJson(res, 400, { error: 'Eksik veya geçersiz katılımcı verisi.' });
      }

      const qCountSetting = getSetting('questionCount', DEFAULT_QUESTION_COUNT);
      const targetCount = QUIZ_PRESETS.includes(qCountSetting) ? qCountSetting : DEFAULT_QUESTION_COUNT;
      const pts = MAX_QUIZ_SCORE / targetCount;

      const details = [];
      let correctCount = 0;

      for (const item of answers) {
        const row = item.questionId ? stmt.getQuestionById.get(Number(item.questionId)) : null;
        const q = row ? mapQuestion(row) : (item.fallback || null);
        if (!q) continue;
        const selected = Number.isInteger(item.selected) ? item.selected : -1;
        const isCorrect = selected === q.correct;
        if (isCorrect) correctCount++;
        details.push({
          visual: q.visual || '❓',
          text: q.text,
          options: q.options,
          correct: q.correct,
          selected,
          isCorrect,
          fact: q.fact || ''
        });
      }

      if (!details.length) return sendJson(res, 400, { error: 'Sorular doğrulanamadı.' });

      const max = Math.min(MAX_QUIZ_SCORE, details.length * pts);
      const score = Math.min(MAX_QUIZ_SCORE, correctCount * pts);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const code = Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      const completedAt = new Date().toISOString();

      stmt.insertResult.run(id, name, grade, section, score, max, correctCount, details.length - correctCount, code, JSON.stringify(details), completedAt);

      const rankRows = stmt.getGradeRanks.all(grade);
      const rank = rankRows.findIndex(r => r.id === id) + 1;

      const result = {
        id, name, grade, section, score, max,
        correct: correctCount,
        wrong: details.length - correctCount,
        code, details, completedAt
      };

      return sendJson(res, 201, { result, rank });
    }

    if (method === 'POST' && pathname === '/api/admin/login') {
      const body = await readJsonBody(req);
      const adminName = String(body.adminName || '').trim();
      const pin = String(body.pin || '');
      if (adminName.length < 2) {
        return sendJson(res, 400, { error: 'Lütfen yönetici adını yaz (en az 2 karakter).' });
      }
      if (adminName.toLowerCase() === 'admin') {
        if (pin !== ADMIN_LOGIN_PIN) {
          return sendJson(res, 401, { error: 'PIN hatalı, tekrar dene.' });
        }
        const token = createToken('Admin', 'admin', null);
        return sendJson(res, 200, { token, adminName: 'Admin', role: 'admin' });
      }
      const teacher = stmt.getTeacherByKey.get(adminName.toLowerCase());
      if (!teacher || !verifyPin(pin, teacher.pin_hash)) {
        return sendJson(res, 401, { error: 'Öğretmen adı veya PIN hatalı.' });
      }
      const token = createToken(teacher.name, 'teacher', teacher.id);
      return sendJson(res, 200, { token, adminName: teacher.name, role: 'teacher' });
    }

    // Protected Admin Panel endpoints (only Admin / 0920 — manages teachers only)
    if (pathname.startsWith('/api/admin-panel/')) {
      const session = verifyToken(req);
      if (!session) return sendJson(res, 401, { error: 'Oturum geçersiz veya süresi dolmuş.' });
      if (session.role !== 'admin') return sendJson(res, 403, { error: 'Bu alana yalnızca Admin erişebilir.' });

      if (method === 'GET' && (pathname === '/api/admin-panel/teachers' || pathname === '/api/admin-panel/dashboard')) {
        return sendJson(res, 200, getAdminPanelPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin-panel/teachers') {
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const pin = String(body.pin || '').trim();
        if (name.length < 2 || name.length > 40) {
          return sendJson(res, 400, { error: 'Öğretmen adı 2-40 karakter olmalıdır.' });
        }
        if (name.toLowerCase() === 'admin') {
          return sendJson(res, 400, { error: '"Admin" adı sistem yöneticisine ayrılmıştır.' });
        }
        if (!/^\d{4}$/.test(pin)) {
          return sendJson(res, 400, { error: 'PIN 4 rakamdan oluşmalıdır.' });
        }
        if (stmt.getTeacherByKey.get(name.toLowerCase())) {
          return sendJson(res, 409, { error: 'Bu isimde bir öğretmen zaten kayıtlı.' });
        }
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        stmt.insertTeacher.run(id, name, name.toLowerCase(), hashPin(pin), new Date().toISOString());
        return sendJson(res, 201, getAdminPanelPayload(session.adminName));
      }

      const tDelMatch = pathname.match(/^\/api\/admin-panel\/teachers\/([^/]+)$/);
      if (method === 'DELETE' && tDelMatch) {
        const teacherId = decodeURIComponent(tDelMatch[1]);
        if (!stmt.getTeacherById.get(teacherId)) return sendJson(res, 404, { error: 'Öğretmen bulunamadı.' });
        stmt.deleteTeacher.run(teacherId);
        return sendJson(res, 200, getAdminPanelPayload(session.adminName));
      }

      return sendJson(res, 404, { error: 'Bilinmeyen admin paneli uç noktası.' });
    }

    // Protected Öğretmen Paneli endpoints
    if (pathname.startsWith('/api/admin/')) {
      const session = verifyToken(req);
      if (!session) return sendJson(res, 401, { error: 'Yönetici oturumu geçersiz veya süresi dolmuş.' });
      if (session.role !== 'teacher') return sendJson(res, 403, { error: 'Bu işlemler yalnızca Öğretmen Paneli içindir.' });

      if (method === 'GET' && pathname === '/api/admin/dashboard') {
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/questions') {
        const body = await readJsonBody(req);
        const grade = Number(body.grade);
        const topic = VALID_TOPICS.has(body.topic) ? body.topic : 'ekran';
        const visual = String(body.visual || '').trim() || '❓';
        const text = String(body.text || '').trim();
        const options = Array.isArray(body.options) ? body.options.map(o => String(o || '').trim()) : [];
        const correct = Number(body.correct);
        const fact = String(body.fact || '').trim();

        if (![1, 2, 3, 4].includes(grade)) return sendJson(res, 400, { error: 'Geçersiz sınıf.' });
        if (!text) return sendJson(res, 400, { error: 'Lütfen soru metnini yaz.' });
        if (options.length !== 4 || options.some(o => !o)) {
          return sendJson(res, 400, { error: 'Lütfen 4 şıkkın tamamını (A, B, C, D) doldur.' });
        }
        if (![0, 1, 2, 3].includes(correct)) return sendJson(res, 400, { error: 'Lütfen doğru şıkkı seç.' });

        const topicLabel = SEED.categories.find(c => c.id === topic)?.label || topic;
        runTx(() => {
          stmt.insertQuestion.run(grade, topic, visual, text, JSON.stringify(options), correct, fact, new Date().toISOString());
          insertLog(session.adminName, 'soru_ekleme', `${grade}. sınıf · ${topicLabel} kategorisine soru eklendi: "${text}"`);
        });

        return sendJson(res, 201, getAdminDashboardPayload(session.adminName));
      }

      const qDelMatch = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
      if (method === 'DELETE' && qDelMatch) {
        const qId = Number(qDelMatch[1]);
        const qRow = stmt.getQuestionMetaById.get(qId);
        if (!qRow) return sendJson(res, 404, { error: 'Soru bulunamadı.' });
        const topicLabel = SEED.categories.find(c => c.id === qRow.topic)?.label || qRow.topic;
        runTx(() => {
          stmt.deleteQuestion.run(qId);
          insertLog(session.adminName, 'soru_silme', `${qRow.grade}. sınıf · ${topicLabel} kategorisinden soru silindi: "${qRow.text}"`);
        });
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/categories/toggle') {
        const body = await readJsonBody(req);
        const catId = String(body.catId || '');
        if (!VALID_TOPICS.has(catId)) return sendJson(res, 400, { error: 'Geçersiz kategori.' });
        const cats = getSetting('activeCategories', { ...DEFAULT_ACTIVE_CATEGORIES });
        const currentOn = cats[catId] !== false;
        const activeCount = SEED.categories.filter(c => cats[c.id] !== false).length;
        if (currentOn && activeCount <= 1) {
          return sendJson(res, 400, { error: 'En az bir kategori açık kalmalıdır.' });
        }
        cats[catId] = !currentOn;
        setSetting('activeCategories', cats);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/question-count') {
        const body = await readJsonBody(req);
        const count = Number(body.count);
        if (!QUIZ_PRESETS.includes(count)) return sendJson(res, 400, { error: 'Geçersiz soru sayısı.' });
        setSetting('questionCount', count);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/classes/toggle') {
        const body = await readJsonBody(req);
        const grade = Number(body.grade);
        const section = String(body.section || '').trim();
        const row = stmt.getClassRow.get(grade, section);
        if (!row) return sendJson(res, 404, { error: 'Şube bulunamadı.' });
        stmt.updateClass.run(row.active ? 0 : 1, grade, section);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      const resDelMatch = pathname.match(/^\/api\/admin\/results\/([^/]+)$/);
      if (method === 'DELETE' && resDelMatch) {
        const resultId = decodeURIComponent(resDelMatch[1]);
        const row = stmt.getResultById.get(resultId);
        if (!row) return sendJson(res, 404, { error: 'Katılımcı kaydı bulunamadı.' });
        runTx(() => {
          stmt.deleteResult.run(resultId);
          insertLog(
            session.adminName,
            'tekil_silme',
            `${row.name} (${row.grade}/${row.section}, Kod: ${row.code || '-'}, Puan: ${row.score}/${row.max}) anket sonucu silindi.`
          );
        });
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/results/reset') {
        const count = stmt.resultCount.get().c;
        runTx(() => {
          stmt.deleteAllResults.run();
          insertLog(session.adminName, 'toplu_silme', `Tüm test sonuçları silindi (${count} katılımcı kaydı).`);
        });
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await readJsonBody(req);
        const curConfig = getSetting('config', DEFAULT_CONFIG);
        const nextConfig = {
          project: String(body.project ?? curConfig.project).trim(),
          university: String(body.university ?? curConfig.university).trim(),
          period: String(body.period ?? curConfig.period).trim(),
          prefix: curConfig.prefix || 'BEUN'
        };
        setSetting('config', nextConfig);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/reset-pin') {
        const body = await readJsonBody(req);
        const currentPin = String(body.currentPin || '');
        const newPin = String(body.newPin || '');
        const confirmPin = String(body.confirmPin || '');
        if (!/^\d{4}$/.test(currentPin)) {
          return sendJson(res, 400, { error: 'Mevcut PIN 4 rakamdan oluşmalıdır.' });
        }
        if (!/^\d{4}$/.test(newPin)) {
          return sendJson(res, 400, { error: 'Yeni PIN 4 rakamdan oluşmalıdır.' });
        }
        if (newPin !== confirmPin) {
          return sendJson(res, 400, { error: 'Yeni PIN ve tekrarı eşleşmiyor.' });
        }
        const teacher = session.teacherId ? stmt.getTeacherById.get(session.teacherId) : null;
        if (!teacher || !verifyPin(currentPin, teacher.pin_hash)) {
          return sendJson(res, 400, { error: 'Mevcut PIN hatalı.' });
        }
        stmt.updateTeacherPin.run(hashPin(newPin), teacher.id);
        return sendJson(res, 200, { ok: true, message: 'PIN kodun başarıyla güncellendi.' });
      }

      return sendJson(res, 404, { error: 'Bilinmeyen yönetici uç noktası.' });
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API ucu bulunamadı.' });
    }

    if (method === 'GET' || method === 'HEAD') {
      return serveStatic(pathname, res);
    }

    res.writeHead(405);
    res.end('Method not allowed');
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: err.message || 'Sunucu hatası.' });
  }
});

function getLanUrls(port) {
  const urls = [];
  const ifaces = os.networkInterfaces();
  for (const [name, list] of Object.entries(ifaces)) {
    for (const info of (list || [])) {
      if (info.family === 'IPv4' && !info.internal && !info.address.startsWith('169.254.')) {
        urls.push({ name, url: `http://${info.address}:${port}` });
      }
    }
  }
  return urls;
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Ekrandan Hayata sunucusu çalışıyor:`);
  console.log(`  - Bu bilgisayar : http://localhost:${PORT}`);
  for (const entry of getLanUrls(PORT)) {
    console.log(`  - Ağ (${entry.name}) : ${entry.url}`);
  }
  console.log(`SQLite veritabanı : ${DB_PATH}`);
});
