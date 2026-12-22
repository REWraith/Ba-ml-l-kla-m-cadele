/* Ekrandan Hayata — Merkezî SQLite Veritabanı İstemcisi */
const $ = s => document.querySelector(s);
const ADMIN_TOKEN_KEY = 'ekrandan-hayata-admin-token';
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
  screen: 'welcome',
  name: '',
  grade: 1,
  section: 'A',
  quiz: [],
  quizPoints: 25,
  idx: 0,
  answers: [],
  selected: null,
  feedback: null,
  result: null,
  resultRank: 1,
  adminTab: 'overview',
  adminPanelTab: 'users',
  admin: false,
  adminRole: '',
  adminName: '',
  showAddQuestion: false,
  adminQuestionGrade: 1,
  adminQuestionTopic: 'all',
  rankGrade: 1,
  selectedRankId: null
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
  if (Array.isArray(p.results)) db.results = p.results;
  if (Array.isArray(p.classes)) db.classes = p.classes;
  if (p.questionsByGrade) db.questionsByGrade = p.questionsByGrade;
  if (p.activeCategories) db.activeCategories = p.activeCategories;
  if (QUIZ_PRESETS.includes(p.questionCount)) db.questionCount = p.questionCount;
  if (p.config) db.config = p.config;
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

function topbar(back = false) {
  return `<header class="topbar"><div class="brand"><span class="brand-mark">🌟</span><span>Ekrandan Hayata</span></div>${back ? '<button class="btn secondary" style="width:auto;min-height:40px;padding:8px 13px" onclick="goBack()">← Geri</button>' : '<span class="pill">✨ Öğren · Keşfet · Güçlen</span>'}</header>`;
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
  shell(`<div class="hero"><div class="hero-emoji">🌈</div><span class="eyebrow">Küçük adımlar, güçlü seçimler</span><h1>Bilgiyle güçlen,<br>ekrandan hayata katıl!</h1><p class="muted">Eğlenceli sorularla sağlıklı ve güvenli seçimleri keşfetmeye hazır mısın?</p></div><div class="card center"><div class="stats"><div class="stat"><strong>🎯</strong><span>Eğlenceli mini test</span></div><div class="stat"><strong>🏆</strong><span>Sana özel unvan</span></div></div><div class="actions"><button class="btn" onclick="state.screen='name';render()">HAYDİ BAŞLAYALIM →</button><button class="btn ghost" onclick="${panelBtn}">${panelLabel}</button></div></div>`);
}

function nameScreen() {
  shell(`<div class="hero"><div class="hero-emoji">👋</div><h1>Merhaba!</h1><p class="muted">Adın veya lakabın ne?</p></div><div class="card"><div class="field"><label for="name">Adın veya lakabın</label><input id="name" maxlength="20" placeholder="Örn: Efe" value="${esc(state.name)}" autocomplete="given-name"><span class="hint">Bu ad sonuç ekranında ve sıralamada görünecek.</span><div id="nameError" class="error"></div></div><button class="btn" onclick="continueName()">DEVAM ET →</button></div>`, true);
  $('#name').focus();
}

function continueName() {
  const n = $('#name').value.trim();
  if (n.toLowerCase() === 'admin') { state.screen = 'admin-login'; render(); return; }
  if (n.length < 2) { $('#nameError').textContent = 'Lütfen adını yaz (2-20 karakter).'; return; }
  state.name = n;
  state.screen = 'grade';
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
  const title = pct === 100 ? ['🦁', 'Altın Aslan'] : pct >= 90 ? ['🦅', 'Keskin Kartal'] : pct >= 70 ? ['🦊', 'Akıllı Tilki'] : pct >= 50 ? ['🐬', 'Denge Yunusu'] : pct >= 30 ? ['🐢', 'Sağlam Kaplumbağa'] : ['🐣', 'Cesur Yavru'];
  const rank = state.resultRank || 1;
  shell(`<div class="hero"><div class="hero-emoji">${title[0]}</div><h1>🎉 Test tamamlandı!</h1><p class="muted">${esc(r.name)} · ${r.grade}/${r.section}</p><span class="pill">🎖️ ${title[1]}</span></div><div class="card"><div class="center"><div class="eyebrow">TOPLAM PUAN</div><div style="font:800 54px 'Baloo 2';color:var(--primary)">${r.score}<span style="font-size:22px;color:var(--soft)"> / ${r.max}</span></div><div class="progress-line"><span style="width:${pct}%"></span></div><b>Başarı %${pct}</b></div><div class="stats" style="margin-top:20px"><div class="stat"><strong>✅ ${r.correct}</strong><span>Doğru</span></div><div class="stat"><strong>❌ ${r.wrong}</strong><span>Yanlış</span></div></div><div class="stat" style="margin-top:12px"><strong>🏅 #${rank}</strong><span>${r.grade}. sınıf sıralamasındaki yerin</span></div><p class="tiny center" style="margin-top:14px">Katılımcı kodun: <b>${esc(r.code)}</b></p><div class="actions"><button class="btn" onclick="state.name='';state.screen='welcome';render()">YENİ KATILIMCI →</button></div></div>`);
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
  state.screen = 'welcome';
  render();
}

function logActionBadge(action) {
  const map = {
    tekil_silme: ['single', 'Tekil Silme'],
    toplu_silme: ['bulk', 'Toplu Silme'],
    soru_ekleme: ['qadd', 'Soru Ekleme'],
    soru_silme: ['qdel', 'Soru Silme']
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
    const logRows = (db.logs || []).slice().reverse();
    content = `<div class="card"><div class="topline"><h2>İşlem Logları</h2><span class="pill">${logRows.length} kayıt</span></div><p class="muted">Öğretmenlerin soru ekleme, soru silme, katılımcı anketi silme ve tüm verileri sıfırlama işlemleri burada kaydedilir.</p><div class="table-wrap"><table><thead><tr><th>Öğretmen</th><th>İşlem</th><th>Detay</th><th>Tarih / Saat</th></tr></thead><tbody>${logRows.map(l => `<tr><td><b>${esc(l.adminName || 'Öğretmen')}</b></td><td>${logActionBadge(l.action)}</td><td style="white-space:normal;min-width:220px">${esc(l.detail)}</td><td>${new Date(l.createdAt).toLocaleString('tr-TR')}</td></tr>`).join('')}</tbody></table>${logRows.length ? '' : '<div class="empty">Henüz kayıtlı işlem logu bulunmuyor.</div>'}</div></div>`;
  } else {
    const teachers = db.teachers || [];
    const listHtml = teachers.length
      ? `<div class="table-wrap"><table><thead><tr><th>Öğretmen Adı</th><th>Eklenme Tarihi</th><th>İşlem</th></tr></thead><tbody>${teachers.map(t => `<tr><td><b>${esc(t.name)}</b></td><td>${new Date(t.createdAt).toLocaleString('tr-TR')}</td><td><button type="button" class="btn-del" onclick="deleteTeacher('${esc(t.id)}')">🗑️ Sil</button></td></tr>`).join('')}</tbody></table></div>`
      : '<div class="empty">Henüz kayıtlı öğretmen yok. Yukarıdan yeni öğretmen ekleyebilirsin.</div>';
    content = `<div class="card"><div class="topline"><h2>Kullanıcılar (Öğretmenler)</h2><span class="pill">${teachers.length} öğretmen</span></div><p class="muted">Buradan Öğretmen Paneline giriş yapabilecek öğretmenleri ekleyebilir veya silebilirsin.</p><form class="q-form" onsubmit="event.preventDefault();addTeacher()"><h3>Yeni Öğretmen Ekle</h3><div class="q-form-row"><div class="field"><label for="teacherName">Öğretmen adı</label><input id="teacherName" maxlength="40" placeholder="Örn: Selin Hoca"></div><div class="field"><label for="teacherPin">4 haneli PIN</label><input id="teacherPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div></div><div id="teacherFormError" class="error" style="margin-bottom:10px"></div><button id="addTeacherBtn" type="submit" class="btn">ÖĞRETMEN EKLE</button></form>${listHtml}</div>`;
  }

  root.innerHTML = topbar() + `<div class="topline"><div><div class="eyebrow">YÖNETİM · ${esc(state.adminName || 'Admin')}</div><h2>Admin Paneli</h2></div><button class="btn secondary" style="width:auto;min-height:40px;padding:8px 12px" onclick="logoutAdmin()">Çıkış</button></div><div class="admin-layout"><nav class="side-nav">${apTabs.map(t => `<button class="nav-btn ${state.adminPanelTab === t[0] ? 'active' : ''}" onclick="selectAdminPanelTab('${t[0]}')">${t[1]}</button>`).join('')}</nav><section>${content}</section></div><div class="footer-note">Admin görünümü · Veriler merkezî SQLite veritabanında saklanır<div class="footer-uni">${esc(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi')}</div></div>`;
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
  const err = $('#teacherFormError');
  if (name.length < 2) { err.textContent = 'Lütfen öğretmen adını yaz (en az 2 karakter).'; $('#teacherName')?.focus(); return; }
  if (name.toLowerCase() === 'admin') { err.textContent = '"Admin" adı kullanılamaz.'; $('#teacherName')?.focus(); return; }
  if (!/^\d{4}$/.test(pin)) { err.textContent = 'Lütfen 4 rakamdan oluşan bir PIN gir.'; $('#teacherPin')?.focus(); return; }
  const btn = $('#addTeacherBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'EKLENİYOR...'; }
  try {
    const res = await api('/api/admin-panel/teachers', {
      method: 'POST',
      body: JSON.stringify({ name, pin })
    });
    db.teachers = res.teachers || [];
    db.logs = res.logs || db.logs;
    render();
  } catch (e) {
    err.textContent = e.message || 'Öğretmen eklenemedi.';
    if (btn) { btn.disabled = false; btn.textContent = 'ÖĞRETMEN EKLE'; }
  }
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
  const tabs = [['overview', '📊 Genel Bakış'], ['participants', '👥 Katılımcılar'], ['ranking', '🏆 Sıralamalar'], ['classes', '🏫 Sınıflar'], ['questions', '📝 Sorular'], ['settings', '⚙️ Ayarlar']];
  const total = db.results.length;
  const avg = total ? Math.round(db.results.reduce((s, r) => s + r.score, 0) / total) : 0;
  let content = '';

  if (state.adminTab === 'overview') {
    content = `<div class="stats"><div class="stat"><strong>${total}</strong><span>Toplam katılımcı</span></div><div class="stat"><strong>${db.results.filter(r => new Date(r.completedAt).toDateString() === new Date().toDateString()).length}</strong><span>Bugünkü katılım</span></div><div class="stat"><strong>${avg}</strong><span>Ortalama puan</span></div><div class="stat"><strong>${db.results.reduce((m, r) => Math.max(m, r.score), 0)}</strong><span>En yüksek puan</span></div></div><div class="card" style="margin-top:16px"><h3>Sınıf seviyesine göre katılım</h3>${[1, 2, 3, 4].map(g => { const n = db.results.filter(r => r.grade === g).length; return `<div class="bar-row"><span>${g}. sınıf</span><div class="bar"><span style="width:${total ? n / total * 100 : 0}%"></span></div><span>${n}</span></div>`; }).join('')}</div>`;
  }

  if (state.adminTab === 'participants') {
    const rows = db.results.slice().reverse();
    content = `<div class="card"><div class="topline"><h2>Katılımcılar</h2><button class="btn secondary" style="width:auto" onclick="exportData()">CSV dışa aktar</button></div><div class="table-wrap"><table><thead><tr><th>Ad</th><th>Kod</th><th>Sınıf</th><th>Puan</th><th>Doğru</th><th>Tarih</th><th>İşlem</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.name)}</td><td><span class="code-pill">${esc(r.code || '-')}</span></td><td>${r.grade}/${r.section}</td><td><b>${r.score}</b> / ${r.max}</td><td>${r.correct}</td><td>${new Date(r.completedAt).toLocaleDateString('tr-TR')}</td><td><button type="button" class="btn-del" onclick="deleteResult('${esc(r.id)}')">🗑️ Sil</button></td></tr>`).join('')}</tbody></table>${rows.length ? '' : '<div class="empty">Henüz katılımcı sonucu yok.</div>'}</div></div>`;
  }

  if (state.adminTab === 'ranking') {
    content = `<div class="card"><h2>Sıralamalar</h2><p class="tiny" style="margin-bottom:10px">Öğrencinin yanlış yaptığı soruları, verdiği cevapları, şıkları ve doğru cevapları görmek için öğrencinin üzerine tıkla.</p><div class="field"><label for="rankGrade">Sınıf seviyesi</label><select id="rankGrade" onchange="state.rankGrade=+this.value;state.selectedRankId=null;renderRanking()">${[1, 2, 3, 4].map(g => `<option value="${g}" ${(state.rankGrade || 1) === g ? 'selected' : ''}>${g}. Sınıf</option>`).join('')}</select></div><div id="rankTable"></div></div>`;
  }

  if (state.adminTab === 'classes') {
    content = `<div class="card"><h2>Sınıf ve şubeler</h2><p class="muted">Şubeleri etkinleştirip kapatabilirsin.</p>${[1, 2, 3, 4].map(g => `<h3>${g}. Sınıf</h3><div class="chip-row">${db.classes.filter(c => c.grade === g).map(c => `<button class="chip ${c.active ? 'active' : ''}" onclick="toggleClass(${g},'${c.section}')">${c.section} ${c.active ? '✓' : '×'}</button>`).join('')}</div><br>`).join('')}</div>`;
  }

  if (state.adminTab === 'questions') {
    const g = state.adminQuestionGrade || 1;
    const gradeList = getGradeQuestions(g);
    const activeGradeCount = getActiveGradeQuestions(g).length;
    const totalAll = [1, 2, 3, 4].reduce((s, gr) => s + getGradeQuestions(gr).length, 0);
    const cfg = getQuizConfig();
    const catToggles = `<div class="q-cat-toggles"><div class="q-cat-toggle-title">Testte Sorulacak Kategoriler (Aç / Kapat)</div><div class="chip-row">${QUESTION_CATEGORIES.map(c => { const on = isCategoryActive(c.id); return `<button type="button" class="chip ${on ? 'active' : ''}" onclick="toggleCategory('${c.id}')">${c.icon} ${c.label} ${on ? '✓ Açık' : '× Kapalı'}</button>`; }).join('')}</div></div>`;
    const addForm = state.showAddQuestion ? `<form class="q-form" onsubmit="event.preventDefault();addQuestion()"><h3>Yeni soru ekle</h3><div class="q-form-row"><div class="field"><label for="qGrade">Sınıf</label><select id="qGrade">${[1, 2, 3, 4].map(gr => `<option value="${gr}" ${gr === g ? 'selected' : ''}>${gr}. Sınıf</option>`).join('')}</select></div><div class="field"><label for="qVisual">Simge</label><input id="qVisual" maxlength="8" value="❓" placeholder="Örn: 📱"></div></div><div class="field"><label for="qTopic">Kategori</label><select id="qTopic">${QUESTION_CATEGORIES.map(c => `<option value="${c.id}" ${c.id === state.adminQuestionTopic ? 'selected' : ''}>${c.icon} ${c.label}</option>`).join('')}</select></div><div class="field"><label for="qText">Soru metni</label><input id="qText" maxlength="220" placeholder="Soruyu yaz..."></div><div class="field"><label>Şıklar (4 şık zorunlu) ve doğru cevap</label><div class="q-options-grid">${['A', 'B', 'C', 'D'].map((l, idx) => `<div class="q-opt-row"><span class="q-badge">${l}</span><input id="qOpt${idx}" maxlength="160" placeholder="${l} şıkkını yaz..."><label class="q-radio" title="Doğru cevap"><input type="radio" name="qCorrect" value="${idx}" ${idx === 0 ? 'checked' : ''}><span>Doğru</span></label></div>`).join('')}</div></div><div class="field"><label for="qFact">Açıklama / Bilgi notu (isteğe bağlı)</label><input id="qFact" maxlength="240" placeholder="Cevap sonrası gösterilecek kısa bilgi..."></div><div id="qFormError" class="error" style="margin-bottom:10px"></div><button type="submit" class="btn">SORUYU EKLE</button></form>` : '';
    const gradeTabs = `<div class="q-grade-tabs">${[1, 2, 3, 4].map(gr => `<button type="button" class="q-grade-tab ${gr === g ? 'active' : ''}" onclick="selectQuestionGrade(${gr})"><span>${gr}. Sınıf</span><small>${getGradeQuestions(gr).length} soru (${getActiveGradeQuestions(gr).length} aktif)</small></button>`).join('')}</div>`;
    const topicChips = `<div class="chip-row" style="margin-bottom:6px"><button type="button" class="chip ${state.adminQuestionTopic === 'all' ? 'active' : ''}" onclick="selectQuestionTopic('all')">Tümü (${gradeList.length})</button>${QUESTION_CATEGORIES.map(c => { const cnt = gradeList.filter(q => (q.topic || 'ekran') === c.id).length; return `<button type="button" class="chip ${state.adminQuestionTopic === c.id ? 'active' : ''}" onclick="selectQuestionTopic('${c.id}')">${c.icon} ${c.label} (${cnt})</button>`; }).join('')}</div>`;
    const renderQItem = (q) => `<div class="q-item"><details class="q-details"><summary>${esc(q.visual || '❓')} ${esc(q.text)}</summary><div class="q-details-body"><p class="tiny">${q.options.map((o, j) => `${j === q.correct ? '✅' : '▫️'} <b>${'ABCD'[j]})</b> ${esc(o)}`).join('<br>')}</p>${q.fact ? `<p class="tiny" style="margin-bottom:0">💡 ${esc(q.fact)}</p>` : ''}</div></details><button type="button" class="btn-del" onclick="deleteQuestion(${q.id})">🗑️ Sil</button></div>`;
    const activeCats = state.adminQuestionTopic === 'all' ? QUESTION_CATEGORIES : QUESTION_CATEGORIES.filter(c => c.id === state.adminQuestionTopic);
    const grouped = gradeList.length ? activeCats.map(c => {
      const items = gradeList.filter(q => (q.topic || 'ekran') === c.id);
      if (!items.length && state.adminQuestionTopic === 'all') return '';
      const on = isCategoryActive(c.id);
      return `<div class="q-cat-group"><div class="q-cat-head"><span>${c.icon} ${c.label}</span><div style="display:flex;align-items:center;gap:6px"><span class="pill ${on ? '' : 'off'}">${on ? 'Açık' : 'Kapalı'}</span><span class="pill">${items.length} soru</span></div></div>${items.length ? items.map(q => renderQItem(q)).join('') : '<div class="empty" style="padding:14px">Bu kategoride henüz soru yok.</div>'}</div>`;
    }).join('') : '<div class="empty">Bu sınıfta henüz soru yok. Yeni soru ekle butonunu kullanarak soru ekleyebilirsin.</div>';
    content = `<div class="card"><div class="topline"><h2>Soru bankası</h2><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="pill">${totalAll} toplam · ${g}. sınıf aktif: ${activeGradeCount}</span><button type="button" class="btn" style="width:auto;min-height:38px;padding:7px 14px;font-size:13px" onclick="toggleAddQuestion()">${state.showAddQuestion ? '✕ Vazgeç' : '＋ Yeni soru ekle'}</button></div></div><p class="muted">Her sınıfın soruları ayrı tutulur. Açık kategorilerden rastgele ${cfg.count} soru sorulur (her soru ${cfg.pointsPerQuestion} puan, maksimum ${MAX_QUIZ_SCORE} puan).</p>${quizPresetControl()}${catToggles}${gradeTabs}${topicChips}${addForm}${grouped}</div>`;
  }

  if (state.adminTab === 'settings') {
    content = `<div class="card"><h2>Uygulama ayarları</h2>${quizPresetControl()}<div class="field"><label for="project">Proje adı</label><input id="project" value="${esc(db.config.project)}"></div><div class="field"><label for="university">Kurum</label><input id="university" value="${esc(db.config.university)}"></div><div class="field"><label for="period">Dönem</label><input id="period" value="${esc(db.config.period)}"></div><button class="btn" onclick="saveSettings()">AYARLARI KAYDET</button><form class="q-form" style="margin-top:22px" onsubmit="event.preventDefault();resetMyPin()"><h3>🔐 Şifremi (PIN) Sıfırla</h3><div class="field"><label for="currentPin">Mevcut PIN</label><input id="currentPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="current-password"></div><div class="q-form-row" style="grid-template-columns:1fr 1fr"><div class="field"><label for="resetNewPin">Yeni PIN (4 rakam)</label><input id="resetNewPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></div><div class="field"><label for="resetNewPinConfirm">Yeni PIN Tekrar</label><input id="resetNewPinConfirm" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="new-password"></div></div><div id="pinResetMsg" class="error" style="margin-bottom:10px"></div><button id="resetPinBtn" type="submit" class="btn">ŞİFREMİ SIFIRLA</button></form><hr style="border:0;border-top:1px solid #e9edf7;margin:22px 0"><button class="btn secondary" onclick="resetData()">Tüm test sonuçlarını sil</button></div>`;
  }

  root.innerHTML = topbar() + `<div class="topline"><div><div class="eyebrow">ÖĞRETMEN · ${esc(state.adminName || 'Öğretmen')}</div><h2>Öğretmen Paneli</h2></div><button class="btn secondary" style="width:auto;min-height:40px;padding:8px 12px" onclick="logoutAdmin()">Çıkış</button></div><div class="admin-layout"><nav class="side-nav">${tabs.map(t => `<button class="nav-btn ${state.adminTab === t[0] ? 'active' : ''}" onclick="selectAdminTab('${t[0]}')">${t[1]}</button>`).join('')}</nav><section>${content}</section></div><div class="footer-note">Öğretmen görünümü · Veriler merkezî SQLite veritabanında saklanır<div class="footer-uni">${esc(db.config?.university || 'Zonguldak Bülent Ecevit Üniversitesi')}</div></div>`;
  if (state.adminTab === 'ranking') renderRanking();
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
  const g = +($('#rankGrade')?.value || state.rankGrade || 1);
  state.rankGrade = g;
  const rows = db.results.filter(r => r.grade === g).sort((a, b) => b.score - a.score);
  const target = $('#rankTable');
  if (!target) return;
  const sel = rows.find(r => r.id === state.selectedRankId);
  const detailHtml = sel ? renderRankDetailCard(sel) : '';
  target.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Sıra</th><th>Ad</th><th>Şube</th><th>Kod</th><th>Puan</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="rank-row-clickable ${state.selectedRankId === r.id ? 'active' : ''}" onclick="toggleRankDetail('${esc(r.id)}')"><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td><b>${esc(r.name)}</b></td><td>${r.section}</td><td><span class="code-pill">${esc(r.code || '-')}</span></td><td><b>${r.score}</b>/${r.max}</td></tr>`).join('')}</tbody></table>${rows.length ? '' : '<div class="empty">Bu sınıfta henüz sonuç yok.</div>'}</div>${detailHtml}`;
}

function renderRankDetailCard(r) {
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
  return `<div class="rank-detail-card"><div class="rd-head"><div><b>${esc(r.name)}</b> <span class="tiny">(${r.grade}/${r.section} · Kod: ${esc(r.code || '-')})</span><div class="tiny" style="margin-top:3px">Puan: <b>${r.score}/${r.max}</b> · ✅ ${r.correct} doğru · ❌ ${r.wrong} yanlış</div></div><button type="button" class="btn secondary" style="width:auto;min-height:34px;padding:6px 12px;font-size:12px" onclick="toggleRankDetail('${esc(r.id)}')">✕ Kapat</button></div>${body}</div>`;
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

function toggleAddQuestion() { state.showAddQuestion = !state.showAddQuestion; render(); }
function selectQuestionGrade(g) { state.adminQuestionGrade = g; state.adminQuestionTopic = 'all'; render(); }
function selectQuestionTopic(t) { state.adminQuestionTopic = t; render(); }

async function addQuestion() {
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
  try {
    const dash = await api('/api/admin/questions', {
      method: 'POST',
      body: JSON.stringify({ grade, topic, visual, text, options, correct, fact })
    });
    applyAdminPayload(dash);
    state.adminQuestionGrade = grade;
    state.showAddQuestion = false;
    render();
  } catch (e) {
    err.textContent = e.message || 'Soru eklenemedi.';
  }
}

async function deleteQuestion(id) {
  const all = [1, 2, 3, 4].flatMap(g => getGradeQuestions(g));
  const q = all.find(x => x.id === id);
  if (!q) return;
  if (!confirm(`"${q.text}" sorusu silinsin mi?`)) return;
  try {
    const dash = await api(`/api/admin/questions/${id}`, { method: 'DELETE' });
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
