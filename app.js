/* Ekrandan Hayata — Merkezî SQLite Veritabanı İstemcisi */
const $ = s => document.querySelector(s);
const ADMIN_TOKEN_KEY = 'ekrandan-hayata-admin-token';
const SOUND_KEY = 'eh_sound';
const MAX_QUIZ_SCORE = 100;
const QUIZ_PRESETS = [4, 5, 10];
const DEFAULT_QUESTION_COUNT = 4;
const QUESTION_CATEGORIES = [
  { id: 'ekran', icon: '📱', label: 'Ekran Bağımlılığı' },
  { id: 'sigara', icon: '🚭', label: 'Sigara ve Zararlı Maddeler' },
  { id: 'teknoloji', icon: '🧠', label: 'Bilinçli Teknoloji' },
  { id: 'guvenlik', icon: '🛡️', label: 'Güvenli Seçimler' },
  { id: 'yapayzeka', icon: '🤖', label: 'Bilinçli Yapay Zekâ' }
];

let db = {
  results: [],
  logs: [],
  teachers: [],
  classes: [],
  questionsByGrade: { 1: [], 2: [], 3: [], 4: [] },
  activeCategories: { ekran: true, sigara: true, teknoloji: false, guvenlik: false, yapayzeka: false },
  activeCountsByGrade: { 1: 0, 2: 0, 3: 0, 4: 0 },
  questionCount: DEFAULT_QUESTION_COUNT,
  analytics: { categoryStats: [], topWrongQuestions: [], sectionStats: [] },
  lanUrls: [],
  config: {
    project: 'Bağımlılıkla Mücadele Farkındalık Projesi',
    university: 'Zonguldak Bülent Ecevit Üniversitesi',
    period: '2026',
    prefix: 'BEUN'
  }
};

let state = {
  loading: true,
  bootError: '',
  soundEnabled: (() => { try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch { return true; } })(),
  screen: 'welcome',
  name: '',
  grade: 1,
  section: 'A',
  qrPresetClass: false,
  quiz: [],
  quizPoints: 25,
  idx: 0,
  answers: [],
  selected: null,
  feedback: null,
  result: null,
  resultRank: 1,
  lookupResult: null,
  lookupRank: 1,
  lookupCode: '',
  lookupError: '',
  adminTab: 'overview',
  adminPanelTab: 'users',
  admin: false,
  adminRole: '',
  adminName: '',
  allowedGrades: [1, 2, 3, 4],
  showAddQuestion: false,
  showImportQuestions: false,
  editingQuestionId: null,
  adminQuestionGrade: 1,
  adminQuestionTopic: 'all',
  partSearch: '',
  partGrade: 'all',
  partSection: 'all',
  rankGrade: 1,
  rankSection: 'all',
  selectedRankId: null,
  qrOrigin: '',
  qrGrade: 1,
  qrSection: 'A',
  logTeacherFilter: 'all',
  logActionFilter: 'all',
  logSearch: '',
  pinResetTeacherId: null,
  editGradesTeacherId: null
};

const root = $('#app');

function getSession(key) {
  try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
}
function setSession(key, val) {
  try {
    if (val) sessionStorage.setItem(key, val);
    else sessionStorage.removeItem(key);
  } catch {}
}
function clearAdminSession() {
  setSession(ADMIN_TOKEN_KEY, '');
  setSession('eh_admin_open', '');
  setSession('eh_admin_role', '');
  state.admin = false;
  state.adminRole = '';
  state.allowedGrades = [1, 2, 3, 4];
}

let audioCtx = null;
function playSound(kind) {
  if (!state.soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = kind === 'correct'
      ? [[523.25, 0, 0.09], [659.25, 0.08, 0.14]]
      : kind === 'finish'
        ? [[523.25, 0, 0.09], [659.25, 0.09, 0.09], [783.99, 0.18, 0.2]]
        : [[330, 0, 0.1], [261.63, 0.09, 0.15]];
    const now = audioCtx.currentTime;
    for (const [freq, delay, dur] of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.11, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    }
  } catch {}
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  try { localStorage.setItem(SOUND_KEY, state.soundEnabled ? '1' : '0'); } catch {}
  if (state.soundEnabled) playSound('correct');
  render();
}

async function api(url, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  const token = getSession(ADMIN_TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...opts, headers });
  let data = {};
  try { data = await res.json(); } catch {}
  if (res.status === 401 && (url.startsWith('/api/admin/') || url.startsWith('/api/admin-panel/')) && url !== '/api/admin/login') {
    clearAdminSession();
    state.screen = 'admin-login';
    render();
    throw new Error(data.error || 'Yönetici oturumu sona erdi.');
  }
  if (!res.ok) throw new Error(data.error || 'Sunucu hatası oluştu.');
  return data;
}

function applyPublicPayload(p) {
  if (Array.isArray(p.classes)) db.classes = p.classes;
  if (p.config) db.config = p.config;
  if (QUIZ_PRESETS.includes(p.questionCount)) db.questionCount = p.questionCount;
  if (p.activeCategories) db.activeCategories = p.activeCategories;
  if (p.activeCountsByGrade) db.activeCountsByGrade = p.activeCountsByGrade;
}

function applyAdminPayload(p) {
  if (p.adminName) state.adminName = p.adminName;
  if (Array.isArray(p.allowedGrades) && p.allowedGrades.length) {
    state.allowedGrades = p.allowedGrades;
    if (!state.allowedGrades.includes(state.adminQuestionGrade)) state.adminQuestionGrade = state.allowedGrades[0];
    if (!state.allowedGrades.includes(state.rankGrade)) state.rankGrade = state.allowedGrades[0];
    if (!state.allowedGrades.includes(state.qrGrade)) state.qrGrade = state.allowedGrades[0];
  }
  if (Array.isArray(p.results)) db.results = p.results;
  if (Array.isArray(p.classes)) db.classes = p.classes;
  if (p.questionsByGrade) db.questionsByGrade = p.questionsByGrade;
  if (p.activeCategories) db.activeCategories = p.activeCategories;
  if (QUIZ_PRESETS.includes(p.questionCount)) db.questionCount = p.questionCount;
  if (p.config) db.config = p.config;
  if (p.analytics) db.analytics = p.analytics;
  if (Array.isArray(p.lanUrls)) {
    db.lanUrls = p.lanUrls;
    if (!state.qrOrigin) state.qrOrigin = p.lanUrls[0]?.url || location.origin;
  }
  const counts = {};
  [1, 2, 3, 4].forEach(g => {
    const list = db.questionsByGrade[g] || [];
    const active = list.filter(q => isCategoryActive(q.topic || 'ekran'));
    counts[g] = active.length || list.length;
  });
  db.activeCountsByGrade = counts;
}

async function boot() {
  if (location.protocol === 'file:') {
    state.loading = false;
    state.bootError = 'Merkezî veritabanına bağlanmak için uygulamayı "node server.js" komutuyla başlatıp http://localhost:3000 adresinden açmalısın.';
    return render();
  }
  render();
  try {
    const pub = await api('/api/public');
    applyPublicPayload(pub);

    // QR Code / URL preset (?grade=1&section=A)
    const params = new URLSearchParams(location.search);
    const qg = Number(params.get('grade'));
    const qs = String(params.get('section') || '').trim().toUpperCase();
    if ([1, 2, 3, 4].includes(qg)) {
      const match = db.classes.find(c => c.grade === qg && c.section === qs && c.active)
        || db.classes.find(c => c.grade === qg && c.active);
      if (match) {
        state.grade = match.grade;
        state.section = match.section;
        state.qrPresetClass = true;
        state.screen = 'name';
      }
    }

    if (getSession(ADMIN_TOKEN_KEY)) {
      const savedRole = getSession('eh_admin_role');
      const keepOpen = getSession('eh_admin_open') === '1';
      try {
        if (savedRole === 'admin') {
          const ap = await api('/api/admin-panel/teachers');
          db.teachers = ap.teachers || [];
          db.logs = ap.logs || [];
          state.admin = true;
          state.adminRole = 'admin';
          state.adminName = ap.adminName || 'Admin';
          if (keepOpen) state.screen = 'admin-panel';
        } else {
          const dash = await api('/api/admin/dashboard');
          applyAdminPayload(dash);
          state.admin = true;
          state.adminRole = 'teacher';
          if (keepOpen) state.screen = 'admin';
        }
      } catch {
        clearAdminSession();
      }
    }
  } catch (err) {
    state.bootError = err.message || 'Sunucuya bağlanılamadı.';
  }
  state.loading = false;
  render();
}

function getQuestionCount() {
  return QUIZ_PRESETS.includes(db.questionCount) ? db.questionCount : DEFAULT_QUESTION_COUNT;
}
function getQuizConfig(poolLength) {
  const targetCount = getQuestionCount();
  const pointsPerQuestion = MAX_QUIZ_SCORE / targetCount;
  const count = poolLength !== undefined ? Math.min(targetCount, poolLength) : targetCount;
  const maxScore = count === targetCount ? MAX_QUIZ_SCORE : count * pointsPerQuestion;
  return { targetCount, count, pointsPerQuestion, maxScore };
}
function isCategoryActive(catId) { return db.activeCategories[catId] !== false; }
function getGradeQuestions(grade) { return db.questionsByGrade[grade] || []; }
function getActiveGradeQuestions(grade) { return getGradeQuestions(grade).filter(q => isCategoryActive(q.topic || 'ekran')); }
function getTitleForPct(pct) {
  return pct === 100 ? ['🦁', 'Altın Aslan'] : pct >= 90 ? ['🦅', 'Keskin Kartal'] : pct >= 70 ? ['🦊', 'Akıllı Tilki'] : pct >= 50 ? ['🐬', 'Denge Yunusu'] : pct >= 30 ? ['🐢', 'Sağlam Kaplumbağa'] : ['🐣', 'Cesur Yavru'];
}

function topbar(back = false) {
  const soundBtn = `<button type="button" class="sound-btn" onclick="toggleSound()" title="Ses efektlerini aç/kapat">${state.soundEnabled ? '🔊 Ses' : '🔇 Sessiz'}</button>`;
  return `<header class="topbar"><div class="brand"><span class="brand-mark">🌟</span><span>Ekrandan Hayata</span></div><div style="display:flex;align-items:center;gap:8px">${soundBtn}${back ? '<button class="btn secondary" style="width:auto;min-height:40px;padding:8px 13px" onclick="goBack()">← Geri</button>' : '<span class="pill">✨ Öğren · Keşfet · Güçlen</span>'}</div></header>`;
}
function shell(content, back = false) {
  root.innerHTML = topbar(back) + `<section class="screen">${content}</section><div class="footer-note">Ekrandan Hayata · Farkındalıkla daha güçlüyüz 💜<div class="footer-uni">${esc(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi')}</div></div>`;
}
function goBack() {
  if (state.screen === 'grade') state.screen = 'name';
  else if (state.screen === 'start') state.screen = 'grade';
  else if (state.screen === 'question') return confirm('Testten çıkmak istiyor musun? İlerlemen kaybolur.') && (state.screen = 'welcome', render());
  else state.screen = 'welcome';
  render();
}

function render() {
  if (state.loading) {
    return shell(`<div class="card center"><div class="hero-emoji">⏳</div><h2>Bağlanıyor...</h2><p class="muted">Veritabanı verileri yükleniyor.</p></div>`);
  }
  if (state.bootError) {
    return shell(`<div class="card center"><div class="hero-emoji">⚠️</div><h2>Sunucu Bağlantısı Gerekli</h2><p class="muted">${esc(state.bootError)}</p><button class="btn" style="margin-top:14px" onclick="location.reload()">TEKRAR DENE</button></div>`);
  }
  switch (state.screen) {
    case 'welcome': return welcome();
    case 'lookup': return lookupScreen();
    case 'name': return nameScreen();
    case 'grade': return gradeScreen();
    case 'start': return startScreen();
    case 'question': return questionScreen();
    case 'result': return resultScreen();
    case 'admin-login': return adminLogin();
    case 'admin-panel': return adminPanelScreen();
    case 'admin': return adminScreen();
    default: welcome();
  }
}

function welcome() {
  const panelBtn = state.admin
    ? (state.adminRole === 'admin' ? "state.screen='admin-panel';render()" : "state.screen='admin';render()")
    : "state.screen='admin-login';render()";
  const panelLabel = state.admin
    ? (state.adminRole === 'admin' ? '⚙️ Admin paneli' : '⚙️ Öğretmen paneli')
    : '⚙️ Yönetici girişi';
  shell(`<div class="hero"><div class="hero-emoji">🌈</div><span class="eyebrow">Küçük adımlar, güçlü seçimler</span><h1>Bilgiyle güçlen,<br>ekrandan hayata katıl!</h1><p class="muted">Eğlenceli sorularla sağlıklı ve güvenli seçimleri keşfetmeye hazır mısın?</p></div><div class="card center"><div class="stats"><div class="stat"><strong>🎯</strong><span>Eğlenceli mini test</span></div><div class="stat"><strong>🏆</strong><span>Sana özel unvan</span></div></div><div class="actions"><button class="btn" onclick="state.qrPresetClass=false;state.screen='name';render()">HAYDİ BAŞLAYALIM →</button><button class="btn secondary" onclick="state.lookupError='';state.screen='lookup';render()">🔎 Kodla sonucunu gör</button><button class="btn ghost" onclick="${panelBtn}">${panelLabel}</button></div></div>`);
}

function lookupScreen() {
  const r = state.lookupResult;
  const resultHtml = r ? (() => {
    const pct = Math.round(r.score / (r.max || 1) * 100);
    const title = getTitleForPct(pct);
    return `<div class="card"><div class="center"><div style="font-size:44px">${title[0]}</div><h3>${esc(r.name)} · ${r.grade}/${r.section}</h3><span class="pill">🎖️ ${title[1]}</span><div style="font:800 42px 'Baloo 2';color:var(--primary);margin-top:8px">${r.score} <span style="font-size:18px;color:var(--soft)">/ ${r.max}</span></div><p class="tiny">Sınıf sıralaması: <b>#${state.lookupRank}</b> · ✅ ${r.correct} doğru · ❌ ${r.wrong} yanlış</p><div style="margin:10px 0 16px"><button type="button" class="btn secondary" style="width:auto;min-height:42px;padding:8px 16px" onclick="downloadCertificate('lookup')">📜 Sertifika İndir (PNG)</button></div></div>${renderRankDetailCard(r, false)}</div>`;
  })() : '';

  shell(`<div class="hero"><div class="hero-emoji">🔎</div><h1>Sonuç Sorgula</h1><p class="muted">Test sonunda aldığın katılımcı kodunu gir.</p></div><div class="card"><form onsubmit="event.preventDefault();lookupByCode()"><div class="field"><label for="lookupCodeInput">Katılımcı kodun</label><input id="lookupCodeInput" maxlength="16" placeholder="Örn: ABCD-1234" value="${esc(state.lookupCode)}" style="text-transform:uppercase"></div><div id="lookupError" class="error" style="margin-bottom:10px">${esc(state.lookupError)}</div><button id="lookupBtn" class="btn">SONUCUMU GÖSTER</button></form></div>${resultHtml}`, true);
}

async function lookupByCode() {
  const code = ($('#lookupCodeInput')?.value || '').trim().toUpperCase();
  state.lookupCode = code;
  if (code.length < 4) {
    state.lookupError = 'Lütfen geçerli bir katılımcı kodu gir.';
    return render();
  }
  const btn = $('#lookupBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'ARANIYOR...'; }
  try {
    const data = await api('/api/results/lookup', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
    state.lookupResult = data.result;
    state.lookupRank = data.rank || 1;
    state.lookupError = '';
    render();
  } catch (err) {
    state.lookupResult = null;
    state.lookupError = err.message || 'Sonuç bulunamadı.';
    render();
  }
}

function nameScreen() {
  const presetBadge = state.qrPresetClass ? `<div class="center" style="margin-bottom:12px"><span class="pill">📍 ${state.grade}/${state.section} sınıfı hazır seçildi</span></div>` : '';
  shell(`<div class="hero"><div class="hero-emoji">👋</div><h1>Merhaba!</h1><p class="muted">Adın veya lakabın ne?</p></div><div class="card">${presetBadge}<div class="field"><label for="name">Adın veya lakabın</label><input id="name" maxlength="20" placeholder="Örn: Efe" value="${esc(state.name)}" autocomplete="given-name"><span class="hint">Bu ad sonuç ekranında ve sıralamada görünecek.</span><div id="nameError" class="error"></div></div><button class="btn" onclick="continueName()">DEVAM ET →</button><p class="tiny center" style="margin:14px 0 0">Yöneticiysen ad alanına <b>admin</b> yazabilirsin.</p></div>`, true);
  $('#name').focus();
}

function continueName() {
  const n = $('#name').value.trim();
  if (n.toLowerCase() === 'admin') { state.screen = 'admin-login'; render(); return; }
  if (n.length < 2) { $('#nameError').textContent = 'Lütfen adını yaz (2-20 karakter).'; return; }
  state.name = n;
  state.screen = state.qrPresetClass ? 'start' : 'grade';
  render();
}

function gradeScreen() {
  shell(`<div class="hero"><div class="hero-emoji">🏫</div><h1>Hangi sınıftasın?</h1><p class="muted">Önce sınıfını, sonra şubeni seç.</p></div><div class="card"><div class="field"><label for="grade">Sınıf</label><select id="grade" onchange="state.grade=+this.value;updateSections()">${[1, 2, 3, 4].map(g => `<option value="${g}" ${state.grade === g ? 'selected' : ''}>${g}. Sınıf</option>`).join('')}</select></div><div class="field"><label for="section">Şube</label><select id="section">${sectionOptions()}</select></div><button class="btn" onclick="pickClass()">DEVAM ET →</button></div>`, true);
}

function sectionOptions() {
  return db.classes.filter(c => c.grade === state.grade && c.active).map(c => `<option value="${c.section}" ${c.section === state.section ? 'selected' : ''}>${state.grade}/${c.section}</option>`).join('') || '<option value="">Aktif şube yok</option>';
}
function updateSections() { state.grade = +$('#grade').value; $('#section').innerHTML = sectionOptions(); }
function pickClass() {
  state.grade = +$('#grade').value;
  state.section = $('#section').value;
  if (!state.section) return;
  state.screen = 'start';
  render();
}

function startScreen() {
  const poolCount = db.activeCountsByGrade?.[state.grade] ?? getActiveGradeQuestions(state.grade).length;
  const cfg = getQuizConfig(poolCount);
  shell(`<div class="hero"><div class="hero-emoji">🎯</div><h1>Hazır mısın?</h1><p class="muted">${esc(state.name)} · ${state.grade}/${state.section} · ${['', 'Kolay', 'Kolay-Orta', 'Orta', 'Orta-Zor'][state.grade]}</p></div><div class="card"><div class="stats"><div class="stat"><strong>📝 ${cfg.count}</strong><span>Soru</span></div><div class="stat"><strong>⭐ ${cfg.maxScore}</strong><span>Maksimum puan</span></div></div><p class="muted center" style="margin:18px 0 0">Sınıf havuzundan rastgele seçilen ${cfg.count} soruyu dikkatlice oku (her soru ${cfg.pointsPerQuestion} puan, toplam ${cfg.maxScore} puan).</p><div class="actions"><button id="startQuizBtn" class="btn" onclick="beginQuiz()">BAŞLA 🚀</button></div></div>`, true);
}

async function beginQuiz() {
  const btn = $('#startQuizBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'HAZIRLANIYOR...'; }
  try {
    const data = await api('/api/quiz/start', {
      method: 'POST',
      body: JSON.stringify({ grade: state.grade })
    });
    state.quiz = data.questions || [];
    state.quizPoints = data.pointsPerQuestion || getQuizConfig().pointsPerQuestion;
    state.idx = 0;
    state.answers = [];
    state.selected = null;
    state.feedback = null;
    state.screen = 'question';
    render();
  } catch (err) {
    alert(err.message || 'Test başlatılamadı.');
    if (btn) { btn.disabled = false; btn.textContent = 'BAŞLA 🚀'; }
  }
}

function questionScreen() {
  const q = state.quiz[state.idx];
  if (!q) { state.screen = 'result'; return render(); }
  const answered = state.selected !== null;
  const correct = state.feedback === 'correct';
  const pts = state.quizPoints || getQuizConfig().pointsPerQuestion;
  const earned = Math.min(MAX_QUIZ_SCORE, state.answers.filter(a => a.correct).length * pts);
  const maxQuiz = Math.min(MAX_QUIZ_SCORE, state.quiz.length * pts);
  shell(`<div class="topline"><span class="pill">⭐ ${earned} / ${maxQuiz} puan</span><b>${state.idx + 1} / ${state.quiz.length}</b></div><div class="progress-line"><span style="width:${(state.idx / state.quiz.length) * 100}%"></span></div><div class="card"><div class="question-visual">${esc(q.visual)}</div><h2 class="center">${esc(q.text)}</h2><p class="muted center">En doğru seçeneği seç! (+${pts} puan)</p><div>${q.options.map((op, i) => `<button class="option ${answered ? (i === q.correct ? 'correct' : i === state.selected ? 'wrong' : '') : ''}" ${answered ? 'disabled' : ''} onclick="answer(${i})"><span class="letter">${'ABCD'[i]}</span><span>${esc(op)}</span></button>`).join('')}</div>${answered ? `<div class="feedback ${correct ? '' : 'bad'}">${correct ? `🎉 Harika! Doğru cevap (+${pts} puan).` : '💛 Güzel deneme! Doğru cevap: ' + esc(q.options[q.correct])}<div class="tiny" style="margin-top:5px;color:inherit">${esc(q.fact)}</div></div><button id="nextQuestionBtn" class="btn" onclick="nextQuestion()">${state.idx === state.quiz.length - 1 ? 'SONUCU GÖR 🏆' : 'SONRAKİ SORU →'}</button>` : ''}</div>`, false);
}

function answer(i) {
  if (state.selected !== null) return;
  const q = state.quiz[state.idx];
  state.selected = i;
  const ok = i === q.correct;
  state.feedback = ok ? 'correct' : 'wrong';
  state.answers.push({ selected: i, correct: ok });
  playSound(ok ? 'correct' : 'wrong');
  render();
}

async function nextQuestion() {
  if (state.idx === state.quiz.length - 1) {
    const btn = $('#nextQuestionBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'KAYDEDİLİYOR...'; }
    try {
      const payload = {
        name: state.name,
        grade: state.grade,
        section: state.section,
        answers: state.quiz.map((q, i) => ({
          questionId: q.id,
          selected: state.answers[i]?.selected ?? -1,
          fallback: q
        }))
      };
      const data = await api('/api/results', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      state.result = data.result;
      state.resultRank = data.rank || 1;
      state.screen = 'result';
      playSound('finish');
      render();
    } catch (err) {
      alert(err.message || 'Sonuç kaydedilemedi.');
      if (btn) { btn.disabled = false; btn.textContent = 'SONUCU GÖR 🏆'; }
    }
    return;
  }
  state.idx++;
  state.selected = null;
  state.feedback = null;
  render();
}

function resultScreen() {
  const r = state.result;
  if (!r) return welcome();
  const pct = Math.round(r.score / (r.max || 1) * 100);
  const title = getTitleForPct(pct);
  const rank = state.resultRank || 1;
  shell(`<div class="hero"><div class="hero-emoji">${title[0]}</div><h1>🎉 Test tamamlandı!</h1><p class="muted">${esc(r.name)} · ${r.grade}/${r.section}</p><span class="pill">🎖️ ${title[1]}</span></div><div class="card"><div class="center"><div class="eyebrow">TOPLAM PUAN</div><div style="font:800 54px 'Baloo 2';color:var(--primary)">${r.score}<span style="font-size:22px;color:var(--soft)"> / ${r.max}</span></div><div class="progress-line"><span style="width:${pct}%"></span></div><b>Başarı %${pct}</b></div><div class="stats" style="margin-top:20px"><div class="stat"><strong>✅ ${r.correct}</strong><span>Doğru</span></div><div class="stat"><strong>❌ ${r.wrong}</strong><span>Yanlış</span></div></div><div class="stat" style="margin-top:12px"><strong>🏅 #${rank}</strong><span>${r.grade}. sınıf sıralamasındaki yerin</span></div><p class="tiny center" style="margin-top:14px">Katılımcı kodun: <b>${esc(r.code)}</b></p><div class="actions"><button type="button" class="btn secondary" onclick="downloadCertificate('result')">📜 Kahraman Sertifikası İndir (PNG)</button><button class="btn" onclick="state.name='';state.qrPresetClass=false;state.screen='welcome';render()">YENİ KATILIMCI →</button></div></div>`);
}

function downloadCertificate(source) {
  const r = source === 'lookup' ? state.lookupResult : state.result;
  if (!r) return;
  const pct = Math.round(r.score / (r.max || 1) * 100);
  const title = getTitleForPct(pct);
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 850;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1200, 850);
  grad.addColorStop(0, '#f4f7ff');
  grad.addColorStop(0.55, '#f6f1ff');
  grad.addColorStop(1, '#eaf8ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 850);

  ctx.strokeStyle = '#5b6bf5';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1128, 778);
  ctx.strokeStyle = '#d4d8fa';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 1092, 742);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5b6b8f';
  ctx.font = '800 22px Nunito, sans-serif';
  ctx.fillText('EKRANDAN HAYATA · FARKINDALIK PROJESİ', 600, 130);

  ctx.fillStyle = '#5b6bf5';
  ctx.font = '800 56px "Baloo 2", Nunito, sans-serif';
  ctx.fillText('BAŞARI SERTİFİKASI', 600, 205);

  ctx.font = '72px sans-serif';
  ctx.fillText(title[0], 600, 300);

  ctx.fillStyle = '#17233f';
  ctx.font = '800 48px "Baloo 2", Nunito, sans-serif';
  ctx.fillText(r.name, 600, 385);

  ctx.fillStyle = '#5b6b8f';
  ctx.font = '700 26px Nunito, sans-serif';
  ctx.fillText(`${r.grade}/${r.section} Sınıfı · Unvan: ${title[1]}`, 600, 435);

  ctx.fillStyle = '#eeedff';
  ctx.fillRect(360, 480, 480, 110);
  ctx.fillStyle = '#514be0';
  ctx.font = '800 42px "Baloo 2", Nunito, sans-serif';
  ctx.fillText(`${r.score} / ${r.max} PUAN (%${pct})`, 600, 548);

  ctx.fillStyle = '#5b6b8f';
  ctx.font = '700 22px Nunito, sans-serif';
  ctx.fillText(`Doğru: ${r.correct}   ·   Yanlış: ${r.wrong}   ·   Katılımcı Kodu: ${r.code}`, 600, 648);

  ctx.fillStyle = '#17233f';
  ctx.font = '800 24px Nunito, sans-serif';
  ctx.fillText(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi', 600, 720);

  ctx.fillStyle = '#8c99b5';
  ctx.font = '700 18px Nunito, sans-serif';
  ctx.fillText(new Date(r.completedAt).toLocaleDateString('tr-TR'), 600, 758);

  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `ekrandan-hayata-sertifika-${r.code || 'belge'}.png`;
  a.click();
}

function adminLogin() {
  shell(`<div class="hero"><div class="hero-emoji">🔐</div><h1>Yönetici girişi</h1><p class="muted">Panele erişmek için adını ve 4 haneli PIN kodunu gir.</p></div><div class="card"><form onsubmit="event.preventDefault();loginAdmin()"><div class="field"><label for="adminNameInput">Yönetici adın</label><input id="adminNameInput" maxlength="40" placeholder="Adını yaz..." value="${esc(state.adminName)}" autocomplete="name"></div><div class="field"><label for="pin">4 haneli PIN</label><input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="current-password"></div><div id="pinError" class="error" style="margin-bottom:10px"></div><button id="adminLoginBtn" class="btn">GİRİŞ YAP</button></form></div>`, true);
  ($('#adminNameInput').value ? $('#pin') : $('#adminNameInput')).focus();
}

async function loginAdmin() {
  const adminName = ($('#adminNameInput')?.value || '').trim();
  const pin = $('#pin')?.value || '';
  if (adminName.length < 2) {
    $('#pinError').textContent = 'Lütfen adını yaz (en az 2 karakter).';
    $('#adminNameInput')?.focus();
    return;
  }
  const btn = $('#adminLoginBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'KONTROL EDİLİYOR...'; }
  try {
    const auth = await api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ adminName, pin })
    });
    setSession(ADMIN_TOKEN_KEY, auth.token);
    setSession('eh_admin_open', '1');
    setSession('eh_admin_role', auth.role);
    state.admin = true;
    state.adminRole = auth.role;
    state.adminName = auth.adminName;
    state.allowedGrades = auth.allowedGrades || [1, 2, 3, 4];
    state.selectedRankId = null;

    if (auth.role === 'admin') {
      const ap = await api('/api/admin-panel/teachers');
      db.teachers = ap.teachers || [];
      db.logs = ap.logs || [];
      state.screen = 'admin-panel';
      state.adminPanelTab = 'users';
      render();
      return;
    }

    const dash = await api('/api/admin/dashboard');
    applyAdminPayload(dash);
    state.screen = 'admin';
    state.adminTab = 'overview';
    render();
  } catch (err) {
    $('#pinError').textContent = err.message || 'Giriş başarısız.';
    if (btn) { btn.disabled = false; btn.textContent = 'GİRİŞ YAP'; }
  }
}

function logoutAdmin() {
  clearAdminSession();
  state.selectedRankId = null;
  state.pinResetTeacherId = null;
  state.editGradesTeacherId = null;
  state.screen = 'welcome';
  render();
}

function logActionBadge(action) {
  const map = {
    tekil_silme: ['single', 'Tekil Silme'],
    toplu_silme: ['bulk', 'Toplu Silme'],
    soru_ekleme: ['qadd', 'Soru Ekleme'],
    soru_guncelleme: ['qedit', 'Soru Güncelleme'],
    soru_silme: ['qdel', 'Soru Silme'],
    pin_sifirlama: ['pin', 'PIN Sıfırlama']
  };
  const [cls, label] = map[action] || ['single', action || 'İşlem'];
  return `<span class="log-badge ${cls}">${esc(label)}</span>`;
}

function adminPanelScreen() {
  if (!state.admin || state.adminRole !== 'admin') {
    state.screen = 'admin-login';
    return render();
  }
  const apTabs = [['users', '👥 Kullanıcılar'], ['logs', '📜 Loglar']];
  let content = '';

  if (state.adminPanelTab === 'logs') {
    const allLogs = (db.logs || []).slice().reverse();
    const actors = [...new Set(allLogs.map(l => l.adminName).filter(Boolean))];
    const q = state.logSearch.trim().toLowerCase();
    const filtered = allLogs.filter(l => {
      if (state.logTeacherFilter !== 'all' && l.adminName !== state.logTeacherFilter) return false;
      if (state.logActionFilter !== 'all' && l.action !== state.logActionFilter) return false;
      if (q && !`${l.adminName} ${l.detail}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const filterBar = `<div class="filter-bar"><input placeholder="Loglarda ara..." value="${esc(state.logSearch)}" oninput="state.logSearch=this.value;renderLogRows()"><select onchange="state.logTeacherFilter=this.value;renderLogRows()"><option value="all">Tüm kişiler</option>${actors.map(a => `<option value="${esc(a)}" ${state.logTeacherFilter === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select><select onchange="state.logActionFilter=this.value;renderLogRows()"><option value="all">Tüm işlemler</option><option value="soru_ekleme" ${state.logActionFilter === 'soru_ekleme' ? 'selected' : ''}>Soru Ekleme</option><option value="soru_guncelleme" ${state.logActionFilter === 'soru_guncelleme' ? 'selected' : ''}>Soru Güncelleme</option><option value="soru_silme" ${state.logActionFilter === 'soru_silme' ? 'selected' : ''}>Soru Silme</option><option value="tekil_silme" ${state.logActionFilter === 'tekil_silme' ? 'selected' : ''}>Tekil Silme</option><option value="toplu_silme" ${state.logActionFilter === 'toplu_silme' ? 'selected' : ''}>Toplu Silme</option><option value="pin_sifirlama" ${state.logActionFilter === 'pin_sifirlama' ? 'selected' : ''}>PIN Sıfırlama</option></select></div>`;
    content = `<div class="card"><div class="topline"><h2>İşlem Logları</h2><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span id="logCountPill" class="pill">${filtered.length} / ${allLogs.length} kayıt</span><button type="button" class="btn secondary" style="width:auto;min-height:36px;padding:6px 12px;font-size:12px" onclick="downloadBackup()">💾 DB Yedeği İndir</button></div></div><p class="muted">Öğretmenlerin soru ekleme, güncelleme, silme ve veri silme işlemleri burada kaydedilir.</p>${filterBar}<div id="logTableWrap" class="table-wrap">${buildLogTableHtml(filtered)}</div></div>`;
  } else {
    const teachers = db.teachers || [];
    const listHtml = teachers.length
      ? `<div class="table-wrap"><table><thead><tr><th>Öğretmen</th><th>Yetkili Sınıflar</th><th>Eklenme</th><th>İşlemler</th></tr></thead><tbody>${teachers.map(t => {
        const gradesLabel = (t.allowedGrades || [1, 2, 3, 4]).map(g => `${g}.`).join(', ') + ' Sınıf';
        const pinBox = state.pinResetTeacherId === t.id ? `<div style="display:flex;gap:6px;margin-top:8px;align-items:center"><input id="apPin_${esc(t.id)}" type="password" inputmode="numeric" maxlength="4" placeholder="Yeni 4 hane" style="width:110px;padding:6px 8px;border:1px solid #dfe5f3;border-radius:9px"><button type="button" class="btn" style="width:auto;min-height:32px;padding:5px 10px;font-size:12px" onclick="adminResetTeacherPin('${esc(t.id)}')">Kaydet</button><button type="button" class="btn secondary" style="width:auto;min-height:32px;padding:5px 10px;font-size:12px" onclick="state.pinResetTeacherId=null;render()">İptal</button></div>` : '';
        const gradeBox = state.editGradesTeacherId === t.id ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center">${[1, 2, 3, 4].map(g => `<label class="grade-check"><input type="checkbox" name="eg_${esc(t.id)}" value="${g}" ${(t.allowedGrades || [1, 2, 3, 4]).includes(g) ? 'checked' : ''}>${g}. Sınıf</label>`).join('')}<button type="button" class="btn" style="width:auto;min-height:32px;padding:5px 10px;font-size:12px" onclick="saveTeacherGrades('${esc(t.id)}')">Kaydet</button><button type="button" class="btn secondary" style="width:auto;min-height:32px;padding:5px 10px;font-size:12px" onclick="state.editGradesTeacherId=null;render()">İptal</button></div>` : '';
        return `<tr><td style="white-space:normal"><b>${esc(t.name)}</b>${pinBox}${gradeBox}</td><td><span class="pill">${gradesLabel}</span></td><td>${new Date(t.createdAt).toLocaleDateString('tr-TR')}</td><td><div class="q-item-actions"><button type="button" class="btn-edit" onclick="state.editGradesTeacherId=state.editGradesTeacherId==='${esc(t.id)}'?null:'${esc(t.id)}';state.pinResetTeacherId=null;render()">🎓 Yetki</button><button type="button" class="btn-edit" onclick="state.pinResetTeacherId=state.pinResetTeacherId==='${esc(t.id)}'?null:'${esc(t.id)}';state.editGradesTeacherId=null;render()">🔑 PIN</button><button type="button" class="btn-del" onclick="deleteTeacher('${esc(t.id)}')">🗑️ Sil</button></div></td></tr>`;
      }).join('')}</tbody></table></div>`
      : '<div class="empty">Henüz kayıtlı öğretmen yok. Yukarıdan yeni öğretmen ekleyebilirsin.</div>';
    content = `<div class="card"><div class="topline"><h2>Kullanıcılar (Öğretmenler)</h2><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="pill">${teachers.length} öğretmen</span><button type="button" class="btn secondary" style="width:auto;min-height:36px;padding:6px 12px;font-size:12px" onclick="downloadBackup()">💾 DB Yedeği İndir</button></div></div><p class="muted">Öğretmen Paneli kullanıcılarını ekleyebilir, sınıf yetkilerini düzenleyebilir veya PIN sıfırlayabilirsin.</p><form class="q-form" onsubmit="event.preventDefault();addTeacher()"><h3>Yeni Öğretmen Ekle</h3><div class="q-form-row"><div class="field"><label for="teacherName">Öğretmen adı</label><input id="teacherName" maxlength="40" placeholder="Örn: Selin Hoca"></div><div class="field"><label for="teacherPin">4 haneli PIN</label><input id="teacherPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div></div><div class="field"><label>Yetkili olduğu sınıflar</label><div class="chip-row">${[1, 2, 3, 4].map(g => `<label class="grade-check"><input type="checkbox" name="teacherGrades" value="${g}" checked>${g}. Sınıf</label>`).join('')}</div></div><div id="teacherFormError" class="error" style="margin-bottom:10px"></div><button id="addTeacherBtn" type="submit" class="btn">ÖĞRETMEN EKLE</button></form>${listHtml}</div>`;
  }

  root.innerHTML = topbar() + `<div class="topline"><div><div class="eyebrow">YÖNETİM · ${esc(state.adminName || 'Admin')}</div><h2>Admin Paneli</h2></div><button class="btn secondary" style="width:auto;min-height:40px;padding:8px 12px" onclick="logoutAdmin()">Çıkış</button></div><div class="admin-layout"><nav class="side-nav">${apTabs.map(t => `<button class="nav-btn ${state.adminPanelTab === t[0] ? 'active' : ''}" onclick="selectAdminPanelTab('${t[0]}')">${t[1]}</button>`).join('')}</nav><section>${content}</section></div><div class="footer-note">Admin görünümü · Veriler merkezî SQLite veritabanında saklanır<div class="footer-uni">${esc(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi')}</div></div>`;
}

function buildLogTableHtml(rows) {
  return `<table><thead><tr><th>Öğretmen</th><th>İşlem</th><th>Detay</th><th>Tarih / Saat</th></tr></thead><tbody>${rows.map(l => `<tr><td><b>${esc(l.adminName || 'Öğretmen')}</b></td><td>${logActionBadge(l.action)}</td><td style="white-space:normal;min-width:220px">${esc(l.detail)}</td><td>${new Date(l.createdAt).toLocaleString('tr-TR')}</td></tr>`).join('')}</tbody></table>${rows.length ? '' : '<div class="empty">Eşleşen işlem logu bulunmuyor.</div>'}`;
}

function renderLogRows() {
  const allLogs = (db.logs || []).slice().reverse();
  const q = state.logSearch.trim().toLowerCase();
  const filtered = allLogs.filter(l => {
    if (state.logTeacherFilter !== 'all' && l.adminName !== state.logTeacherFilter) return false;
    if (state.logActionFilter !== 'all' && l.action !== state.logActionFilter) return false;
    if (q && !`${l.adminName} ${l.detail}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const wrap = $('#logTableWrap');
  const pill = $('#logCountPill');
  if (wrap) wrap.innerHTML = buildLogTableHtml(filtered);
  if (pill) pill.textContent = `${filtered.length} / ${allLogs.length} kayıt`;
}

async function downloadBackup() {
  try {
    const res = await fetch('/api/admin-panel/backup', {
      headers: { Authorization: `Bearer ${getSession(ADMIN_TOKEN_KEY)}` }
    });
    if (!res.ok) throw new Error('Yedek indirilemedi.');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ekrandan-hayata-yedek-${new Date().toISOString().slice(0, 10)}.db`;
    a.click();
    URL.revokeObjectURL(a.href);
  } catch (err) { alert(err.message); }
}

async function selectAdminPanelTab(tab) {
  state.adminPanelTab = tab;
  render();
  try {
    const ap = await api('/api/admin-panel/teachers');
    db.teachers = ap.teachers || [];
    db.logs = ap.logs || [];
    render();
  } catch {}
}

async function addTeacher() {
  const name = ($('#teacherName')?.value || '').trim();
  const pin = ($('#teacherPin')?.value || '').trim();
  const allowedGrades = [...document.querySelectorAll('input[name="teacherGrades"]:checked')].map(el => +el.value);
  const err = $('#teacherFormError');
  if (name.length < 2) { err.textContent = 'Lütfen öğretmen adını yaz (en az 2 karakter).'; $('#teacherName')?.focus(); return; }
  if (name.toLowerCase() === 'admin') { err.textContent = '"Admin" adı kullanılamaz.'; $('#teacherName')?.focus(); return; }
  if (!/^\d{4}$/.test(pin)) { err.textContent = 'Lütfen 4 rakamdan oluşan bir PIN gir.'; $('#teacherPin')?.focus(); return; }
  if (!allowedGrades.length) { err.textContent = 'En az bir sınıf yetkisi seçmelisin.'; return; }
  const btn = $('#addTeacherBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'EKLENİYOR...'; }
  try {
    const res = await api('/api/admin-panel/teachers', {
      method: 'POST',
      body: JSON.stringify({ name, pin, allowedGrades })
    });
    db.teachers = res.teachers || [];
    db.logs = res.logs || db.logs;
    render();
  } catch (e) {
    err.textContent = e.message || 'Öğretmen eklenemedi.';
    if (btn) { btn.disabled = false; btn.textContent = 'ÖĞRETMEN EKLE'; }
  }
}

async function adminResetTeacherPin(id) {
  const newPin = ($(`#apPin_${id}`)?.value || '').trim();
  if (!/^\d{4}$/.test(newPin)) { alert('Yeni PIN 4 rakamdan oluşmalıdır.'); return; }
  try {
    const res = await api(`/api/admin-panel/teachers/${encodeURIComponent(id)}/reset-pin`, {
      method: 'POST',
      body: JSON.stringify({ newPin })
    });
    db.teachers = res.teachers || [];
    db.logs = res.logs || db.logs;
    state.pinResetTeacherId = null;
    alert('Öğretmenin PIN kodu sıfırlandı.');
    render();
  } catch (err) { alert(err.message); }
}

async function saveTeacherGrades(id) {
  const allowedGrades = [...document.querySelectorAll(`input[name="eg_${id}"]:checked`)].map(el => +el.value);
  if (!allowedGrades.length) { alert('En az 1 sınıf yetkisi seçilmelidir.'); return; }
  try {
    const res = await api(`/api/admin-panel/teachers/${encodeURIComponent(id)}/grades`, {
      method: 'PUT',
      body: JSON.stringify({ allowedGrades })
    });
    db.teachers = res.teachers || [];
    state.editGradesTeacherId = null;
    render();
  } catch (err) { alert(err.message); }
}

async function deleteTeacher(id) {
  const t = (db.teachers || []).find(x => x.id === id);
  if (!t) return;
  if (!confirm(`"${t.name}" adlı öğretmen silinsin mi?`)) return;
  try {
    const res = await api(`/api/admin-panel/teachers/${encodeURIComponent(id)}`, { method: 'DELETE' });
    db.teachers = res.teachers || [];
    db.logs = res.logs || db.logs;
    render();
  } catch (err) { alert(err.message); }
}

function adminScreen() {
  if (!state.admin || state.adminRole !== 'teacher') { state.screen = 'admin-login'; return render(); }
  const allowed = state.allowedGrades || [1, 2, 3, 4];
  const tabs = [['overview', '📊 Genel Bakış'], ['participants', '👥 Katılımcılar'], ['ranking', '🏆 Sıralamalar'], ['classes', '🏫 Sınıflar'], ['questions', '📝 Sorular'], ['settings', '⚙️ Ayarlar']];
  const total = db.results.length;
  const avg = total ? Math.round(db.results.reduce((s, r) => s + r.score, 0) / total) : 0;
  let content = '';

  if (state.adminTab === 'overview') {
    const ana = db.analytics || { categoryStats: [], topWrongQuestions: [] };
    const catHtml = (ana.categoryStats || []).some(c => c.attempts > 0)
      ? ana.categoryStats.filter(c => c.attempts > 0).map(c => `<div class="bar-row" style="grid-template-columns:155px 1fr 44px"><span>${c.icon} ${c.label.split(' ')[0]}</span><div class="bar"><span style="width:${c.rate}%"></span></div><span>%${c.rate}</span></div>`).join('')
      : '<div class="empty" style="padding:12px">Kategori başarısı için en az 1 test sonucu gereklidir.</div>';
    const wrongHtml = (ana.topWrongQuestions || []).length
      ? `<div class="ana-list">${ana.topWrongQuestions.map(q => `<div class="ana-row"><span>${esc(q.visual)} <b>${esc(q.text)}</b> <span class="tiny">(${q.grade}. sınıf)</span></span><span class="pill off">${q.wrong}/${q.attempts} yanlış (%${q.wrongRate})</span></div>`).join('')}</div>`
      : '<div class="empty" style="padding:12px">Henüz yanlış yanıtlanan soru kaydı yok.</div>';

    const qrBaseOptions = [...new Set([...(db.lanUrls || []).map(u => u.url), location.origin])];
    if (!qrBaseOptions.includes(state.qrOrigin)) state.qrOrigin = qrBaseOptions[0] || location.origin;
    const qrSecs = db.classes.filter(c => c.grade === state.qrGrade && c.active);
    if (!qrSecs.some(c => c.section === state.qrSection) && qrSecs.length) state.qrSection = qrSecs[0].section;
    const qrTargetUrl = `${state.qrOrigin}/?grade=${state.qrGrade}&section=${encodeURIComponent(state.qrSection || 'A')}`;
    let qrSvg = '';
    try { qrSvg = window.QRCodeSvg ? QRCodeSvg.toSvg(qrTargetUrl, 176) : ''; } catch {}

    content = `<div class="stats"><div class="stat"><strong>${total}</strong><span>Toplam katılımcı</span></div><div class="stat"><strong>${db.results.filter(r => new Date(r.completedAt).toDateString() === new Date().toDateString()).length}</strong><span>Bugünkü katılım</span></div><div class="stat"><strong>${avg}</strong><span>Ortalama puan</span></div><div class="stat"><strong>${db.results.reduce((m, r) => Math.max(m, r.score), 0)}</strong><span>En yüksek puan</span></div></div><div class="card" style="margin-top:16px"><h3>Sınıf seviyesine göre katılım</h3>${allowed.map(g => { const n = db.results.filter(r => r.grade === g).length; return `<div class="bar-row"><span>${g}. sınıf</span><div class="bar"><span style="width:${total ? n / total * 100 : 0}%"></span></div><span>${n}</span></div>`; }).join('')}</div><div class="card"><h3>📈 Konu Bazlı Başarı Oranı</h3>${catHtml}<h3 style="margin-top:18px">⚠️ En Çok Yanlış Yapılan Sorular</h3>${wrongHtml}</div><div class="card"><h3>📱 Tahta İçin QR Kod ile Sınıf Girişi</h3><p class="tiny">Öğrenciler bu QR kodu okuttuğunda sınıf ve şube seçili olarak doğrudan teste başlar.</p><div class="filter-bar"><select onchange="state.qrOrigin=this.value;render()">${qrBaseOptions.map(u => `<option value="${esc(u)}" ${state.qrOrigin === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select><select onchange="state.qrGrade=+this.value;render()">${allowed.map(g => `<option value="${g}" ${state.qrGrade === g ? 'selected' : ''}>${g}. Sınıf</option>`).join('')}</select><select onchange="state.qrSection=this.value;render()">${qrSecs.map(c => `<option value="${c.section}" ${state.qrSection === c.section ? 'selected' : ''}>${state.qrGrade}/${c.section}</option>`).join('') || '<option value="A">Şube yok</option>'}</select></div><div class="qr-wrap"><div class="qr-svg-box">${qrSvg}</div><div><div class="eyebrow">Seçili Sınıf Bağlantısı</div><p style="word-break:break-all;font:800 13px ui-monospace,Consolas,monospace;margin:6px 0 10px">${esc(qrTargetUrl)}</p><button type="button" class="btn secondary" style="width:auto;min-height:38px;padding:7px 14px;font-size:13px" onclick="copyQrUrl('${esc(qrTargetUrl)}')">📋 Bağlantıyı Kopyala</button></div></div></div>`;
  }

  if (state.adminTab === 'participants') {
    const sections = [...new Set(db.classes.map(c => c.section))].sort();
    const rows = getFilteredParticipants();
    content = `<div class="card"><div class="topline"><h2>Katılımcılar</h2><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span id="partCountPill" class="pill">${rows.length} / ${db.results.length}</span><button class="btn secondary" style="width:auto" onclick="exportData()">CSV dışa aktar</button></div></div><div class="filter-bar"><input placeholder="Ad veya kod ara..." value="${esc(state.partSearch)}" oninput="state.partSearch=this.value;refreshParticipantsTable()"><select onchange="state.partGrade=this.value;refreshParticipantsTable()"><option value="all">Tüm sınıflar</option>${allowed.map(g => `<option value="${g}" ${String(state.partGrade) === String(g) ? 'selected' : ''}>${g}. Sınıf</option>`).join('')}</select><select onchange="state.partSection=this.value;refreshParticipantsTable()"><option value="all">Tüm şubeler</option>${sections.map(s => `<option value="${s}" ${state.partSection === s ? 'selected' : ''}>${s} şubesi</option>`).join('')}</select></div><div id="partTableWrap" class="table-wrap">${buildParticipantsTableHtml(rows)}</div></div>`;
  }

  if (state.adminTab === 'ranking') {
    const sections = [...new Set(db.classes.filter(c => c.grade === (state.rankGrade || allowed[0])).map(c => c.section))].sort();
    content = `<div class="card"><h2>Sıralamalar</h2><p class="tiny" style="margin-bottom:10px">Öğrencinin yanlış yaptığı soruları, verdiği cevapları, şıkları ve doğru cevapları görmek için öğrencinin üzerine tıkla.</p><div class="filter-bar"><select id="rankGrade" onchange="state.rankGrade=+this.value;state.rankSection='all';state.selectedRankId=null;render()">${allowed.map(g => `<option value="${g}" ${(state.rankGrade || allowed[0]) === g ? 'selected' : ''}>${g}. Sınıf</option>`).join('')}</select><select id="rankSection" onchange="state.rankSection=this.value;state.selectedRankId=null;renderRanking()">${`<option value="all">Tüm şubeler</option>${sections.map(s => `<option value="${s}" ${state.rankSection === s ? 'selected' : ''}>${s} şubesi</option>`).join('')}`}</select></div><div id="rankTable"></div></div>`;
  }

  if (state.adminTab === 'classes') {
    content = `<div class="card"><h2>Sınıf ve şubeler</h2><p class="muted">Şubeleri etkinleştirip kapatabilirsin.</p>${allowed.map(g => `<h3>${g}. Sınıf</h3><div class="chip-row">${db.classes.filter(c => c.grade === g).map(c => `<button class="chip ${c.active ? 'active' : ''}" onclick="toggleClass(${g},'${c.section}')">${c.section} ${c.active ? '✓' : '×'}</button>`).join('')}</div><br>`).join('')}</div>`;
  }

  if (state.adminTab === 'questions') {
    const g = allowed.includes(state.adminQuestionGrade) ? state.adminQuestionGrade : allowed[0];
    state.adminQuestionGrade = g;
    const gradeList = getGradeQuestions(g);
    const activeGradeCount = getActiveGradeQuestions(g).length;
    const totalAll = allowed.reduce((s, gr) => s + getGradeQuestions(gr).length, 0);
    const cfg = getQuizConfig();
    const editingQ = state.editingQuestionId ? allowed.flatMap(gr => getGradeQuestions(gr)).find(x => x.id === state.editingQuestionId) : null;
    const formOpen = state.showAddQuestion || !!editingQ;
    const fGrade = editingQ ? editingQ.grade : g;
    const fTopic = editingQ ? editingQ.topic : (state.adminQuestionTopic === 'all' ? 'ekran' : state.adminQuestionTopic);
    const fVisual = editingQ ? editingQ.visual : '❓';
    const fText = editingQ ? editingQ.text : '';
    const fOpts = editingQ ? editingQ.options : ['', '', '', ''];
    const fCor = editingQ ? editingQ.correct : 0;
    const fFact = editingQ ? editingQ.fact : '';

    const catToggles = `<div class="q-cat-toggles"><div class="q-cat-toggle-title">Testte Sorulacak Kategoriler (Aç / Kapat)</div><div class="chip-row">${QUESTION_CATEGORIES.map(c => { const on = isCategoryActive(c.id); return `<button type="button" class="chip ${on ? 'active' : ''}" onclick="toggleCategory('${c.id}')">${c.icon} ${c.label} ${on ? '✓ Açık' : '× Kapalı'}</button>`; }).join('')}</div></div>`;

    const addForm = formOpen ? `<form class="q-form" onsubmit="event.preventDefault();saveQuestionForm()"><h3>${editingQ ? '✏️ Soruyu Düzenle' : 'Yeni soru ekle'}</h3><div class="q-form-row"><div class="field"><label for="qGrade">Sınıf</label><select id="qGrade">${allowed.map(gr => `<option value="${gr}" ${gr === fGrade ? 'selected' : ''}>${gr}. Sınıf</option>`).join('')}</select></div><div class="field"><label for="qVisual">Simge</label><input id="qVisual" maxlength="8" value="${esc(fVisual)}" placeholder="Örn: 📱"></div></div><div class="field"><label for="qTopic">Kategori</label><select id="qTopic">${QUESTION_CATEGORIES.map(c => `<option value="${c.id}" ${c.id === fTopic ? 'selected' : ''}>${c.icon} ${c.label}</option>`).join('')}</select></div><div class="field"><label for="qText">Soru metni</label><input id="qText" maxlength="220" value="${esc(fText)}" placeholder="Soruyu yaz..."></div><div class="field"><label>Şıklar (4 şık zorunlu) ve doğru cevap</label><div class="q-options-grid">${['A', 'B', 'C', 'D'].map((l, idx) => `<div class="q-opt-row"><span class="q-badge">${l}</span><input id="qOpt${idx}" maxlength="160" value="${esc(fOpts[idx] || '')}" placeholder="${l} şıkkını yaz..."><label class="q-radio" title="Doğru cevap"><input type="radio" name="qCorrect" value="${idx}" ${idx === fCor ? 'checked' : ''}><span>Doğru</span></label></div>`).join('')}</div></div><div class="field"><label for="qFact">Açıklama / Bilgi notu (isteğe bağlı)</label><input id="qFact" maxlength="240" value="${esc(fFact)}" placeholder="Cevap sonrası gösterilecek kısa bilgi..."></div><div id="qFormError" class="error" style="margin-bottom:10px"></div><div style="display:flex;gap:8px"><button type="submit" class="btn">${editingQ ? 'DEĞİŞİKLİKLERİ KAYDET' : 'SORUYU EKLE'}</button>${editingQ ? '<button type="button" class="btn secondary" style="width:auto" onclick="cancelQuestionForm()">Vazgeç</button>' : ''}</div></form>` : '';

    const importBox = state.showImportQuestions ? `<div class="q-form"><h3>📥 Toplu Soru Yükle (CSV veya JSON)</h3><p class="tiny">CSV formatı (noktalı virgül <code>;</code> ile): <code>sinif;kategori;simge;soru;sikA;sikB;sikC;sikD;dogru(A-D);aciklama</code></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button type="button" class="btn secondary" style="width:auto;min-height:34px;padding:6px 12px;font-size:12px" onclick="downloadSampleCsv()">📄 Örnek CSV İndir</button><label class="btn secondary" style="width:auto;min-height:34px;padding:6px 12px;font-size:12px;display:inline-flex;align-items:center;cursor:pointer">📂 Dosyadan Seç<input type="file" accept=".csv,.json,.txt" style="display:none" onchange="loadImportFile(this)"></label></div><textarea id="importText" class="import-area" placeholder="1;ekran;📱;Soru metni?;Şık A;Şık B;Şık C;Şık D;B;Kısa bilgi notu"></textarea><div id="importError" class="error" style="margin:8px 0"></div><button type="button" class="btn" onclick="submitBulkImport()">TOPLU SORULARI YÜKLE</button></div>` : '';

    const gradeTabs = `<div class="q-grade-tabs">${allowed.map(gr => `<button type="button" class="q-grade-tab ${gr === g ? 'active' : ''}" onclick="selectQuestionGrade(${gr})"><span>${gr}. Sınıf</span><small>${getGradeQuestions(gr).length} soru (${getActiveGradeQuestions(gr).length} aktif)</small></button>`).join('')}</div>`;
    const topicChips = `<div class="chip-row" style="margin-bottom:6px"><button type="button" class="chip ${state.adminQuestionTopic === 'all' ? 'active' : ''}" onclick="selectQuestionTopic('all')">Tümü (${gradeList.length})</button>${QUESTION_CATEGORIES.map(c => { const cnt = gradeList.filter(q => (q.topic || 'ekran') === c.id).length; return `<button type="button" class="chip ${state.adminQuestionTopic === c.id ? 'active' : ''}" onclick="selectQuestionTopic('${c.id}')">${c.icon} ${c.label} (${cnt})</button>`; }).join('')}</div>`;
    const renderQItem = (q) => `<div class="q-item"><details class="q-details"><summary>${esc(q.visual || '❓')} ${esc(q.text)}</summary><div class="q-details-body"><p class="tiny">${q.options.map((o, j) => `${j === q.correct ? '✅' : '▫️'} <b>${'ABCD'[j]})</b> ${esc(o)}`).join('<br>')}</p>${q.fact ? `<p class="tiny" style="margin-bottom:0">💡 ${esc(q.fact)}</p>` : ''}</div></details><div class="q-item-actions"><button type="button" class="btn-edit" onclick="startEditQuestion(${q.id})">✏️ Düzenle</button><button type="button" class="btn-del" onclick="deleteQuestion(${q.id})">🗑️ Sil</button></div></div>`;
    const activeCats = state.adminQuestionTopic === 'all' ? QUESTION_CATEGORIES : QUESTION_CATEGORIES.filter(c => c.id === state.adminQuestionTopic);
    const grouped = gradeList.length ? activeCats.map(c => {
      const items = gradeList.filter(q => (q.topic || 'ekran') === c.id);
      if (!items.length && state.adminQuestionTopic === 'all') return '';
      const on = isCategoryActive(c.id);
      return `<div class="q-cat-group"><div class="q-cat-head"><span>${c.icon} ${c.label}</span><div style="display:flex;align-items:center;gap:6px"><span class="pill ${on ? '' : 'off'}">${on ? 'Açık' : 'Kapalı'}</span><span class="pill">${items.length} soru</span></div></div>${items.length ? items.map(q => renderQItem(q)).join('') : '<div class="empty" style="padding:14px">Bu kategoride henüz soru yok.</div>'}</div>`;
    }).join('') : '<div class="empty">Bu sınıfta henüz soru yok. Yeni soru ekle butonunu kullanarak soru ekleyebilirsin.</div>';
    content = `<div class="card"><div class="topline"><h2>Soru bankası</h2><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="pill">${totalAll} toplam · ${g}. sınıf aktif: ${activeGradeCount}</span><button type="button" class="btn secondary" style="width:auto;min-height:38px;padding:7px 12px;font-size:12px" onclick="exportQuestionsJson()">📤 Dışa Aktar</button><button type="button" class="btn secondary" style="width:auto;min-height:38px;padding:7px 12px;font-size:12px" onclick="state.showImportQuestions=!state.showImportQuestions;render()">${state.showImportQuestions ? '✕ Kapat' : '📥 Toplu Yükle'}</button><button type="button" class="btn" style="width:auto;min-height:38px;padding:7px 14px;font-size:13px" onclick="toggleAddQuestion()">${formOpen ? '✕ Vazgeç' : '＋ Yeni soru ekle'}</button></div></div><p class="muted">Her sınıfın soruları ayrı tutulur. Açık kategorilerden rastgele ${cfg.count} soru sorulur (her soru ${cfg.pointsPerQuestion} puan, maksimum ${MAX_QUIZ_SCORE} puan).</p>${quizPresetControl()}${catToggles}${gradeTabs}${topicChips}${addForm}${importBox}${grouped}</div>`;
  }

  if (state.adminTab === 'settings') {
    content = `<div class="card"><h2>Uygulama ayarları</h2>${quizPresetControl()}<div class="field"><label for="project">Proje adı</label><input id="project" value="${esc(db.config.project)}"></div><div class="field"><label for="university">Kurum</label><input id="university" value="${esc(db.config.university)}"></div><div class="field"><label for="period">Dönem</label><input id="period" value="${esc(db.config.period)}"></div><button class="btn" onclick="saveSettings()">AYARLARI KAYDET</button><form class="q-form" style="margin-top:22px" onsubmit="event.preventDefault();resetMyPin()"><h3>🔐 Şifremi (PIN) Sıfırla</h3><div class="field"><label for="currentPin">Mevcut PIN</label><input id="currentPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="current-password"></div><div class="q-form-row" style="grid-template-columns:1fr 1fr"><div class="field"><label for="resetNewPin">Yeni PIN (4 rakam)</label><input id="resetNewPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></div><div class="field"><label for="resetNewPinConfirm">Yeni PIN Tekrar</label><input id="resetNewPinConfirm" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></div></div><div id="pinResetMsg" class="error" style="margin-bottom:10px"></div><button id="resetPinBtn" type="submit" class="btn">ŞİFREMİ SIFIRLA</button></form><hr style="border:0;border-top:1px solid #e9edf7;margin:22px 0"><button class="btn secondary" onclick="resetData()">Tüm test sonuçlarını sil</button></div>`;
  }

  root.innerHTML = topbar() + `<div class="topline"><div><div class="eyebrow">ÖĞRETMEN · ${esc(state.adminName || 'Öğretmen')}</div><h2>Öğretmen Paneli</h2></div><button class="btn secondary" style="width:auto;min-height:40px;padding:8px 12px" onclick="logoutAdmin()">Çıkış</button></div><div class="admin-layout"><nav class="side-nav">${tabs.map(t => `<button class="nav-btn ${state.adminTab === t[0] ? 'active' : ''}" onclick="selectAdminTab('${t[0]}')">${t[1]}</button>`).join('')}</nav><section>${content}</section></div><div class="footer-note">Öğretmen görünümü · Veriler merkezî SQLite veritabanında saklanır<div class="footer-uni">${esc(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi')}</div></div>`;
  if (state.adminTab === 'ranking') renderRanking();
}

function getFilteredParticipants() {
  const q = state.partSearch.trim().toLowerCase();
  return db.results.slice().reverse().filter(r => {
    if (state.partGrade !== 'all' && String(r.grade) !== String(state.partGrade)) return false;
    if (state.partSection !== 'all' && r.section !== state.partSection) return false;
    if (q && !`${r.name} ${r.code || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

function buildParticipantsTableHtml(rows) {
  return `<table><thead><tr><th>Ad</th><th>Kod</th><th>Sınıf</th><th>Puan</th><th>Doğru</th><th>Tarih</th><th>İşlem</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.name)}</td><td><span class="code-pill">${esc(r.code || '-')}</span></td><td>${r.grade}/${r.section}</td><td><b>${r.score}</b> / ${r.max}</td><td>${r.correct}</td><td>${new Date(r.completedAt).toLocaleDateString('tr-TR')}</td><td><button type="button" class="btn-del" onclick="deleteResult('${esc(r.id)}')">🗑️ Sil</button></td></tr>`).join('')}</tbody></table>${rows.length ? '' : '<div class="empty">Eşleşen katılımcı sonucu yok.</div>'}`;
}

function refreshParticipantsTable() {
  const rows = getFilteredParticipants();
  const wrap = $('#partTableWrap');
  const pill = $('#partCountPill');
  if (wrap) wrap.innerHTML = buildParticipantsTableHtml(rows);
  if (pill) pill.textContent = `${rows.length} / ${db.results.length}`;
}

function copyQrUrl(url) {
  navigator.clipboard?.writeText(url).then(() => alert('Bağlantı panoya kopyalandı: ' + url)).catch(() => prompt('Bağlantıyı kopyala:', url));
}

async function selectAdminTab(tab) {
  state.adminTab = tab;
  render();
  try {
    const dash = await api('/api/admin/dashboard');
    applyAdminPayload(dash);
    render();
  } catch {}
}

function quizPresetControl() {
  const cur = getQuestionCount();
  return `<div class="q-cat-toggles"><div class="q-cat-toggle-title">Test Soru Sayısı ve Otomatik Puanlama (Maks. ${MAX_QUIZ_SCORE} puan)</div><div class="chip-row">${QUIZ_PRESETS.map(n => { const pts = MAX_QUIZ_SCORE / n; return `<button type="button" class="chip ${cur === n ? 'active' : ''}" onclick="setQuestionCount(${n})">${n} soru · her biri ${pts} puan</button>`; }).join('')}</div></div>`;
}

async function setQuestionCount(n) {
  if (!QUIZ_PRESETS.includes(n)) return;
  try {
    const dash = await api('/api/admin/question-count', { method: 'POST', body: JSON.stringify({ count: n }) });
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

function toggleRankDetail(id) {
  state.selectedRankId = state.selectedRankId === id ? null : id;
  renderRanking();
}

function renderRanking() {
  const allowed = state.allowedGrades || [1, 2, 3, 4];
  const g = +($('#rankGrade')?.value || state.rankGrade || allowed[0]);
  const sec = $('#rankSection')?.value || state.rankSection || 'all';
  state.rankGrade = g;
  state.rankSection = sec;
  const rows = db.results.filter(r => r.grade === g && (sec === 'all' || r.section === sec)).sort((a, b) => b.score - a.score);
  const target = $('#rankTable');
  if (!target) return;
  const sel = rows.find(r => r.id === state.selectedRankId);
  const detailHtml = sel ? renderRankDetailCard(sel, true) : '';

  const secStats = (db.analytics?.sectionStats || []).filter(s => s.grade === g);
  const secCompareHtml = secStats.length
    ? `<div style="margin-top:16px;padding-top:12px;border-top:1px solid #edf0f7"><h3>Şube Ortalama Başarısı (${g}. Sınıf)</h3>${secStats.map(s => `<div class="bar-row" style="grid-template-columns:80px 1fr 78px"><span>${s.grade}/${s.section} (${s.count})</span><div class="bar"><span style="width:${s.avgPct}%"></span></div><span>%${s.avgPct}</span></div>`).join('')}</div>`
    : '';

  target.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Sıra</th><th>Ad</th><th>Şube</th><th>Kod</th><th>Puan</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="rank-row-clickable ${state.selectedRankId === r.id ? 'active' : ''}" onclick="toggleRankDetail('${esc(r.id)}')"><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td><b>${esc(r.name)}</b></td><td>${r.section}</td><td><span class="code-pill">${esc(r.code || '-')}</span></td><td><b>${r.score}</b>/${r.max}</td></tr>`).join('')}</tbody></table>${rows.length ? '' : '<div class="empty">Bu filtrede henüz sonuç yok.</div>'}</div>${detailHtml}${secCompareHtml}`;
}

function renderRankDetailCard(r, showClose = true) {
  const hasDetails = Array.isArray(r.details) && r.details.length > 0;
  const body = hasDetails ? r.details.map((d, idx) => {
    const optsHtml = (d.options || []).map((o, j) => {
      const isCor = j === d.correct;
      const isWrongPick = j === d.selected && j !== d.correct;
      const isRightPick = j === d.selected && j === d.correct;
      const cls = isCor ? 'is-correct' : isWrongPick ? 'is-wrong-pick' : '';
      const tag = isRightPick ? '✅ Öğrencinin cevabı (Doğru)' : isCor ? '✅ Doğru cevap' : isWrongPick ? '❌ Öğrencinin cevabı' : '';
      return `<div class="rd-opt ${cls}"><span><b>${'ABCD'[j]})</b> ${esc(o)}</span><span>${tag}</span></div>`;
    }).join('');
    const pickedText = d.selected >= 0 && d.options?.[d.selected] ? `${'ABCD'[d.selected]}) ${esc(d.options[d.selected])}` : 'Cevap verilmedi';
    const correctText = d.options?.[d.correct] ? `${'ABCD'[d.correct]}) ${esc(d.options[d.correct])}` : '-';
    return `<div class="rd-q ${d.isCorrect ? 'correct' : 'wrong'}"><div class="rd-q-title"><span>${idx + 1}. ${esc(d.visual || '❓')} ${esc(d.text)}</span><span class="pill ${d.isCorrect ? '' : 'off'}">${d.isCorrect ? '✅ Doğru' : '❌ Yanlış'}</span></div><div class="rd-opts">${optsHtml}</div><p class="tiny" style="margin:8px 0 0">Verilen cevap: <b>${pickedText}</b> · Doğru cevap: <b>${correctText}</b></p></div>`;
  }).join('') : '<div class="empty" style="padding:14px">Bu kayıt önceki sürümden olduğu için soru bazlı cevap detayı bulunmuyor.</div>';
  const closeBtn = showClose ? `<button type="button" class="btn secondary" style="width:auto;min-height:34px;padding:6px 12px;font-size:12px" onclick="toggleRankDetail('${esc(r.id)}')">✕ Kapat</button>` : '';
  return `<div class="rank-detail-card"><div class="rd-head"><div><b>${esc(r.name)}</b> <span class="tiny">(${r.grade}/${r.section} · Kod: ${esc(r.code || '-')})</span><div class="tiny" style="margin-top:3px">Puan: <b>${r.score}/${r.max}</b> · ✅ ${r.correct} doğru · ❌ ${r.wrong} yanlış</div></div>${closeBtn}</div>${body}</div>`;
}

async function toggleClass(g, s) {
  try {
    const dash = await api('/api/admin/classes/toggle', { method: 'POST', body: JSON.stringify({ grade: g, section: s }) });
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

async function toggleCategory(catId) {
  try {
    const dash = await api('/api/admin/categories/toggle', { method: 'POST', body: JSON.stringify({ catId }) });
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

function toggleAddQuestion() {
  if (state.editingQuestionId) {
    state.editingQuestionId = null;
    state.showAddQuestion = false;
  } else {
    state.showAddQuestion = !state.showAddQuestion;
  }
  render();
}
function startEditQuestion(id) {
  state.editingQuestionId = id;
  state.showAddQuestion = false;
  render();
  $('#qText')?.focus();
}
function cancelQuestionForm() {
  state.editingQuestionId = null;
  state.showAddQuestion = false;
  render();
}
function selectQuestionGrade(g) { state.adminQuestionGrade = g; state.adminQuestionTopic = 'all'; state.editingQuestionId = null; render(); }
function selectQuestionTopic(t) { state.adminQuestionTopic = t; render(); }

async function saveQuestionForm() {
  const grade = +($('#qGrade').value || 1);
  const topic = $('#qTopic')?.value || 'ekran';
  const visual = ($('#qVisual').value || '').trim() || '❓';
  const text = ($('#qText').value || '').trim();
  const options = [0, 1, 2, 3].map(i => ($('#qOpt' + i).value || '').trim());
  const correctEl = document.querySelector('input[name="qCorrect"]:checked');
  const correct = correctEl ? +correctEl.value : -1;
  const err = $('#qFormError');
  if (!text) { err.textContent = 'Lütfen soru metnini yaz.'; $('#qText').focus(); return; }
  if (options.some(o => !o)) { err.textContent = 'Lütfen 4 şıkkın tamamını (A, B, C, D) doldur.'; return; }
  if (correct < 0 || correct > 3) { err.textContent = 'Lütfen doğru şıkkı seç.'; return; }
  const fact = ($('#qFact').value || '').trim();
  const isEdit = !!state.editingQuestionId;
  try {
    const dash = await api(isEdit ? `/api/admin/questions/${state.editingQuestionId}` : '/api/admin/questions', {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify({ grade, topic, visual, text, options, correct, fact })
    });
    applyAdminPayload(dash);
    state.adminQuestionGrade = grade;
    state.showAddQuestion = false;
    state.editingQuestionId = null;
    render();
  } catch (e) {
    err.textContent = e.message || 'Soru kaydedilemedi.';
  }
}

function downloadSampleCsv() {
  const csv = '\ufeffsinif;kategori;simge;soru;sikA;sikB;sikC;sikD;dogru;aciklama\n1;ekran;📱;Uzun süre ekrana baktıktan sonra ne yapmalıyız?;Daha çok oynarım;Mola verip gözlerimi dinlendiririm;Işığı kapatırım;Sesi açarım;B;Mola verince gözlerimiz dinlenir.\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = 'ekrandan-hayata-ornek-sorular.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function loadImportFile(input) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { if ($('#importText')) $('#importText').value = String(reader.result || ''); };
  reader.readAsText(file, 'utf-8');
}

function parseImportRows(raw) {
  const txt = raw.trim();
  if (!txt) throw new Error('Lütfen CSV veya JSON formatında soru verisi gir.');
  if (txt.startsWith('[') || txt.startsWith('{')) {
    const parsed = JSON.parse(txt);
    const arr = Array.isArray(parsed) ? parsed : (parsed.questions || []);
    if (!Array.isArray(arr) || !arr.length) throw new Error('JSON dizisi boş.');
    return arr;
  }
  const lines = txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const items = [];
  for (let i = 0; i < lines.length; i++) {
    const sep = lines[i].includes(';') ? ';' : ',';
    const cols = lines[i].split(sep).map(s => s.trim().replace(/^"|"$/g, ''));
    if (i === 0 && /sinif|grade|soru/i.test(cols[0] + cols[3])) continue;
    if (cols.length < 9) throw new Error(`Satır ${i + 1}: En az 9 sütun gerekli (sinif;kategori;simge;soru;sikA;sikB;sikC;sikD;dogru;aciklama).`);
    const corRaw = (cols[8] || '').toUpperCase();
    const corMap = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
    const correct = corRaw in corMap ? corMap[corRaw] : Number(corRaw);
    items.push({
      grade: Number(cols[0]),
      topic: cols[1] || 'ekran',
      visual: cols[2] || '❓',
      text: cols[3],
      options: [cols[4], cols[5], cols[6], cols[7]],
      correct,
      fact: cols[9] || ''
    });
  }
  if (!items.length) throw new Error('İçe aktarılacak satır bulunamadı.');
  return items;
}

async function submitBulkImport() {
  const err = $('#importError');
  try {
    const questions = parseImportRows($('#importText')?.value || '');
    const dash = await api('/api/admin/questions/import', {
      method: 'POST',
      body: JSON.stringify({ questions })
    });
    applyAdminPayload(dash);
    state.showImportQuestions = false;
    alert(`${questions.length} soru başarıyla yüklendi!`);
    render();
  } catch (e) {
    if (err) err.textContent = e.message || 'Toplu yükleme başarısız.';
  }
}

function exportQuestionsJson() {
  const allowed = state.allowedGrades || [1, 2, 3, 4];
  const all = allowed.flatMap(g => getGradeQuestions(g));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(all, null, 2)], { type: 'application/json;charset=utf-8;' }));
  a.download = 'ekrandan-hayata-sorular.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

async function deleteQuestion(id) {
  const all = [1, 2, 3, 4].flatMap(g => getGradeQuestions(g));
  const q = all.find(x => x.id === id);
  if (!q) return;
  if (!confirm(`"${q.text}" sorusu silinsin mi?`)) return;
  try {
    const dash = await api(`/api/admin/questions/${id}`, { method: 'DELETE' });
    if (state.editingQuestionId === id) state.editingQuestionId = null;
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

async function deleteResult(id) {
  const r = db.results.find(x => x.id === id);
  if (!r) return;
  if (!confirm(`"${r.name}" (${r.grade}/${r.section} · ${r.score}/${r.max}) anket sonucu silinsin mi?`)) return;
  try {
    const dash = await api(`/api/admin/results/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (state.selectedRankId === id) state.selectedRankId = null;
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

async function saveSettings() {
  const project = $('#project').value;
  const university = $('#university').value;
  const period = $('#period').value;
  try {
    const dash = await api('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ project, university, period })
    });
    applyAdminPayload(dash);
    alert('Ayarlar veritabanına kaydedildi.');
    render();
  } catch (err) { alert(err.message); }
}

async function resetMyPin() {
  const currentPin = ($('#currentPin')?.value || '').trim();
  const newPin = ($('#resetNewPin')?.value || '').trim();
  const confirmPin = ($('#resetNewPinConfirm')?.value || '').trim();
  const msg = $('#pinResetMsg');
  msg.className = 'error';
  if (!/^\d{4}$/.test(currentPin)) { msg.textContent = 'Mevcut PIN 4 rakamdan oluşmalıdır.'; $('#currentPin')?.focus(); return; }
  if (!/^\d{4}$/.test(newPin)) { msg.textContent = 'Yeni PIN 4 rakamdan oluşmalıdır.'; $('#resetNewPin')?.focus(); return; }
  if (newPin !== confirmPin) { msg.textContent = 'Yeni PIN ve tekrarı eşleşmiyor.'; $('#resetNewPinConfirm')?.focus(); return; }
  const btn = $('#resetPinBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'GÜNCELLENİYOR...'; }
  try {
    const res = await api('/api/admin/reset-pin', {
      method: 'POST',
      body: JSON.stringify({ currentPin, newPin, confirmPin })
    });
    $('#currentPin').value = '';
    $('#resetNewPin').value = '';
    $('#resetNewPinConfirm').value = '';
    msg.className = 'ok-msg';
    msg.textContent = res.message || 'PIN kodun başarıyla güncellendi.';
  } catch (err) {
    msg.className = 'error';
    msg.textContent = err.message || 'PIN güncellenemedi.';
  }
  if (btn) { btn.disabled = false; btn.textContent = 'ŞİFREMİ SIFIRLA'; }
}

async function resetData() {
  if (!confirm('Tüm test sonuçları silinsin mi? Bu işlem geri alınamaz.')) return;
  try {
    const dash = await api('/api/admin/results/reset', { method: 'POST' });
    state.selectedRankId = null;
    applyAdminPayload(dash);
    render();
  } catch (err) { alert(err.message); }
}

function exportData() {
  const rows = [['Ad', 'Sınıf', 'Şube', 'Puan', 'Maksimum', 'Doğru', 'Yanlış', 'Tarih', 'Katılımcı kodu'], ...db.results.map(r => [r.name, r.grade, r.section, r.score, r.max, r.correct, r.wrong, r.completedAt, r.code])];
  const csv = rows.map(row => row.map(v => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = 'ekrandanhayata-sonuclar.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && state.screen === 'name' && document.activeElement.id === 'name') continueName();
});

boot();
