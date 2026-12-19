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
`);

function getSetting(key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (!row) return fallback;
  try { return JSON.parse(row.value); } catch { return row.value; }
}

function setSetting(key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(key, JSON.stringify(value));
}

function seedDatabaseIfNeeded() {
  if (!getSetting('sessionSecret', null)) {
    setSetting('sessionSecret', crypto.randomBytes(32).toString('hex'));
  }
  if (!getSetting('adminPin', null)) setSetting('adminPin', '3579');
  if (!getSetting('config', null)) setSetting('config', DEFAULT_CONFIG);
  if (!getSetting('questionCount', null)) setSetting('questionCount', DEFAULT_QUESTION_COUNT);
  if (!getSetting('activeCategories', null)) setSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES);

  const classCount = db.prepare('SELECT COUNT(*) AS c FROM classes').get().c;
  if (classCount === 0) {
    const insClass = db.prepare('INSERT INTO classes (grade, section, active) VALUES (?, ?, 1)');
    db.exec('BEGIN');
    try {
      for (let g = 1; g <= 4; g++) {
        for (let j = 0; j < 8; j++) {
          insClass.run(g, String.fromCharCode(65 + j));
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const seeded = getSetting('questionsSeeded', false);
  const qCount = db.prepare('SELECT COUNT(*) AS c FROM questions').get().c;
  if (!seeded && qCount === 0) {
    const insQ = db.prepare(`
      INSERT INTO questions (grade, topic, visual, text, options_json, correct, fact, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    db.exec('BEGIN');
    try {
      for (const g of [1, 2, 3, 4]) {
        for (const q of (SEED.byGrade[g] || [])) {
          insQ.run(q.grade, q.topic || 'ekran', q.visual || '❓', q.text, JSON.stringify(q.options), q.correct, q.fact || '', now);
        }
      }
      db.exec('COMMIT');
      setSetting('questionsSeeded', true);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

seedDatabaseIfNeeded();
const SESSION_SECRET = getSetting('sessionSecret', '');

// Token signing & verification (persists across server restarts)
function createToken(adminName) {
  const payload = Buffer.from(JSON.stringify({
    adminName,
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
    if (!data.adminName || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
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
  return db.prepare('SELECT grade, section, active FROM classes ORDER BY grade, section')
    .all()
    .map(c => ({ grade: c.grade, section: c.section, active: !!c.active }));
}

function getQuestionsByGrade() {
  const grouped = { 1: [], 2: [], 3: [], 4: [] };
  const rows = db.prepare('SELECT * FROM questions ORDER BY grade, id').all();
  for (const r of rows) {
    if (grouped[r.grade]) grouped[r.grade].push(mapQuestion(r));
  }
  return grouped;
}

function getActiveCountsByGrade() {
  const activeCats = getSetting('activeCategories', DEFAULT_ACTIVE_CATEGORIES);
  const byGrade = getQuestionsByGrade();
  const counts = {};
  for (const g of [1, 2, 3, 4]) {
    const list = byGrade[g] || [];
    const active = list.filter(q => activeCats[q.topic || 'ekran'] !== false);
    counts[g] = active.length || list.length;
  }
  return counts;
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

function getAdminDashboardPayload(adminName) {
  const results = db.prepare('SELECT * FROM results ORDER BY completed_at ASC').all().map(mapResult);
  const logs = db.prepare('SELECT id, admin_name AS adminName, action, detail, created_at AS createdAt FROM logs ORDER BY created_at ASC').all();
  const qCount = getSetting('questionCount', DEFAULT_QUESTION_COUNT);
  return {
    adminName,
    results,
    logs,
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
  db.prepare('INSERT INTO logs (id, admin_name, action, detail, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, adminName, action, detail, new Date().toISOString());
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

function serveStatic(reqPath, res) {
  const rel = reqPath === '/' ? '/index.html' : reqPath;
  const safePath = path.normalize(path.join(ROOT_DIR, rel));
  if (!safePath.startsWith(ROOT_DIR) || safePath.startsWith(DATA_DIR) || path.basename(safePath) === 'server.js') {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(safePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(safePath)] || 'application/octet-stream' });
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
      const allGrade = db.prepare('SELECT * FROM questions WHERE grade = ? ORDER BY id').all(grade).map(mapQuestion);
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

      const getQ = db.prepare('SELECT * FROM questions WHERE id = ?');
      const details = [];
      let correctCount = 0;

      for (const item of answers) {
        const row = item.questionId ? getQ.get(Number(item.questionId)) : null;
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

      db.prepare(`
        INSERT INTO results (id, name, grade, section, score, max, correct, wrong, code, details_json, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, grade, section, score, max, correctCount, details.length - correctCount, code, JSON.stringify(details), completedAt);

      const rankRows = db.prepare('SELECT id FROM results WHERE grade = ? ORDER BY score DESC, completed_at ASC').all(grade);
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
      if (pin !== String(getSetting('adminPin', '3579'))) {
        return sendJson(res, 401, { error: 'PIN hatalı, tekrar dene.' });
      }
      const token = createToken(adminName);
      return sendJson(res, 200, { token, adminName });
    }

    // Protected admin endpoints
    if (pathname.startsWith('/api/admin/')) {
      const session = verifyToken(req);
      if (!session) return sendJson(res, 401, { error: 'Yönetici oturumu geçersiz veya süresi dolmuş.' });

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

        db.prepare(`
          INSERT INTO questions (grade, topic, visual, text, options_json, correct, fact, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(grade, topic, visual, text, JSON.stringify(options), correct, fact, new Date().toISOString());

        return sendJson(res, 201, getAdminDashboardPayload(session.adminName));
      }

      const qDelMatch = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
      if (method === 'DELETE' && qDelMatch) {
        const qId = Number(qDelMatch[1]);
        db.prepare('DELETE FROM questions WHERE id = ?').run(qId);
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
        const row = db.prepare('SELECT active FROM classes WHERE grade = ? AND section = ?').get(grade, section);
        if (!row) return sendJson(res, 404, { error: 'Şube bulunamadı.' });
        db.prepare('UPDATE classes SET active = ? WHERE grade = ? AND section = ?').run(row.active ? 0 : 1, grade, section);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      const resDelMatch = pathname.match(/^\/api\/admin\/results\/([^/]+)$/);
      if (method === 'DELETE' && resDelMatch) {
        const resultId = decodeURIComponent(resDelMatch[1]);
        const row = db.prepare('SELECT * FROM results WHERE id = ?').get(resultId);
        if (!row) return sendJson(res, 404, { error: 'Katılımcı kaydı bulunamadı.' });
        db.exec('BEGIN');
        try {
          db.prepare('DELETE FROM results WHERE id = ?').run(resultId);
          insertLog(
            session.adminName,
            'tekil_silme',
            `${row.name} (${row.grade}/${row.section}, Kod: ${row.code || '-'}, Puan: ${row.score}/${row.max}) anket sonucu silindi.`
          );
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
      }

      if (method === 'POST' && pathname === '/api/admin/results/reset') {
        const count = db.prepare('SELECT COUNT(*) AS c FROM results').get().c;
        db.exec('BEGIN');
        try {
          db.prepare('DELETE FROM results').run();
          insertLog(session.adminName, 'toplu_silme', `Tüm test sonuçları silindi (${count} katılımcı kaydı).`);
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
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
        if (body.newPin !== undefined && body.newPin !== '') {
          const p = String(body.newPin);
          if (!/^\d{4}$/.test(p)) {
            return sendJson(res, 400, { error: 'PIN 4 rakamdan oluşmalı.' });
          }
          setSetting('adminPin', p);
        }
        setSetting('config', nextConfig);
        return sendJson(res, 200, getAdminDashboardPayload(session.adminName));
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
