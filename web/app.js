/* Slovenčina · Krížom-krážom — the site engine. Book content lives in books/<LEVEL>/book.js. */
'use strict';

// ---------- book registry (called by books/*/book.js and pics.js) ----------
const BOOKS = {};
function BOOK(id, meta) { BOOKS[id] = { id, ...meta, lessons: [], pics: {} }; }
function LESSON(id, l) { BOOKS[id].lessons.push(l); }
function PICS(id, m) { BOOKS[id].pics = m; }

// ---------- i18n ----------
const T = {
  ru: {
    lessons: 'Уроки', review: 'Повторение', signin: 'Войти', signout: 'Выйти', guest: 'Гость',
    heroSub: 'Учебник Krížom-krážom: диалоги с аудио, слова с картинками, грамматика, упражнения и произношение.',
    lesson: 'Урок', progress: 'Прогресс', soon: 'скоро',
    tDialogs: 'Диалоги и тексты', tWords: 'Слова', tGrammar: 'Грамматика', tEx: 'Упражнения', tSpeak: 'Произношение',
    showTr: 'Перевод', listenMode: 'Сначала послушать', page: 'стр.', bookPage: 'Открыть в книге',
    play: 'Слушать', speed: 'Скорость', hear: 'Озвучить', check: 'Проверить', showAns: 'Показать ответы', retry: 'Заново',
    correct: 'верно', of: 'из', example: 'Пример', sample: 'Образец ответа', showSample: 'Показать образец',
    yourAnswer: 'Ваш ответ…', pool: 'Нажимайте реплики по порядку', reset: 'Сбросить', done: 'выполнено',
    almost: 'почти — проверьте диакритику', record: 'Сказать', heard: 'Распознано', noSR: 'Распознавание речи доступно в Chrome и Edge.',
    speakIntro: 'Нажмите «Слушать», затем «Сказать» и повторите фразу. Сайт покажет, какие слова распознаны.',
    picWords: 'Слова с картинками', phrases: 'Фразы и выражения', learn: 'Учить карточками',
    know: 'Знаю', dontKnow: 'Не знаю', flip: 'Нажмите, чтобы перевернуть', reviewEmpty: 'Карточек на сегодня нет. Откройте урок и нажмите «Учить карточками».',
    reviewDue: 'К повторению', answer: 'Ответ',
    acc: 'Аккаунт', login: 'Вход', register: 'Регистрация', name: 'Имя', password: 'Пароль', create: 'Создать аккаунт',
    accNote: 'Прогресс сохраняется в этом браузере для каждого аккаунта.', wrongPw: 'Неверное имя или пароль', taken: 'Такое имя уже есть',
    fill: 'Введите имя и пароль', hello: 'Вы вошли как', theme: 'Тема', lang: 'English',
    groups: 'Группы', task: 'Задание',
    levels: 'Уровни', chooseLevel: 'Какой уровень словацкого учить?', chooseSub: 'Выберите уровень — уроки, аудио и упражнения по учебнику Krížom-krážom.',
    lessonsN: 'уроков', inWork: 'Готовится', start: 'Начать', cont: 'Продолжить',
    google: 'Войти через Google', or: 'или', synced: 'Прогресс синхронизируется с вашим Google-аккаунтом на всех устройствах.',
  },
  en: {
    lessons: 'Lessons', review: 'Review', signin: 'Sign in', signout: 'Sign out', guest: 'Guest',
    heroSub: 'The Krížom-krážom course: dialogues with audio, picture words, grammar, exercises and pronunciation.',
    lesson: 'Lesson', progress: 'Progress', soon: 'soon',
    tDialogs: 'Dialogues & texts', tWords: 'Words', tGrammar: 'Grammar', tEx: 'Exercises', tSpeak: 'Pronunciation',
    showTr: 'Translation', listenMode: 'Listen first', page: 'p.', bookPage: 'Open in the book',
    play: 'Listen', speed: 'Speed', hear: 'Pronounce', check: 'Check', showAns: 'Show answers', retry: 'Retry',
    correct: 'correct', of: 'of', example: 'Example', sample: 'Sample answer', showSample: 'Show sample',
    yourAnswer: 'Your answer…', pool: 'Tap the lines in the right order', reset: 'Reset', done: 'done',
    almost: 'almost — check the diacritics', record: 'Speak', heard: 'Recognised', noSR: 'Speech recognition works in Chrome and Edge.',
    speakIntro: 'Press “Listen”, then “Speak” and repeat the phrase. The site shows which words it recognised.',
    picWords: 'Picture words', phrases: 'Phrases', learn: 'Study with flashcards',
    know: 'I know it', dontKnow: 'Not yet', flip: 'Tap to flip', reviewEmpty: 'No cards due today. Open a lesson and press “Study with flashcards”.',
    reviewDue: 'Due for review', answer: 'Answer',
    acc: 'Account', login: 'Sign in', register: 'Sign up', name: 'Name', password: 'Password', create: 'Create account',
    accNote: 'Progress is saved in this browser, separately for each account.', wrongPw: 'Wrong name or password', taken: 'This name is taken',
    fill: 'Enter a name and a password', hello: 'Signed in as', theme: 'Theme', lang: 'Русский',
    groups: 'Groups', task: 'Task',
    levels: 'Levels', chooseLevel: 'Which level of Slovak do you want to learn?', chooseSub: 'Pick a level: lessons, audio and exercises from the Krížom-krážom course.',
    lessonsN: 'lessons', inWork: 'In preparation', start: 'Start', cont: 'Continue',
    google: 'Continue with Google', or: 'or', synced: 'Progress syncs with your Google account on every device.',
  },
};
const ST = JSON.parse(localStorage.getItem('sk.settings') || '{}');
const lang = () => ST.lang || 'ru';
const t = k => T[lang()][k] ?? k;
const tr = o => (o && typeof o === 'object') ? (o[lang()] ?? o.ru ?? o.sk) : (o ?? '');
const saveSettings = () => localStorage.setItem('sk.settings', JSON.stringify(ST));

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = s => String(s).toLowerCase().replace(/[.,!?;:…"„“”«»()–—\-/]/g, ' ').replace(/\s+/g, ' ').trim();
const plain = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2400); }

const ICONS = {
  play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>',
  vol: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  left: '<path d="m15 18-6-6 6-6"/>', book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.2A8 8 0 1 1 21 12z"/>', cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  rule: '<path d="M4 6h16M4 12h10M4 18h7"/>', pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  check: '<path d="m5 12 5 5 9-10"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  wave: '<path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/>', repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24">${ICONS[n]}</svg>`;

// ---------- accounts & progress (stored in this browser) ----------
const users = () => JSON.parse(localStorage.getItem('sk.users') || '{}');
const me = () => localStorage.getItem('sk.current') || '';
const pkey = () => 'sk.p.' + (me() || 'guest');
let P = load();
function load() { return Object.assign({ ex: {}, srs: {} }, JSON.parse(localStorage.getItem(pkey()) || '{}')); }
function save() {
  localStorage.setItem(pkey(), JSON.stringify(P));
  if (FB?.user) { clearTimeout(save.t); save.t = setTimeout(() => FB.setDoc(FB.doc(FB.db, 'progress', FB.user.uid), P).catch(e => console.warn('sync', e)), 800); }
}
// progress from two places (this browser, the cloud): keep whatever is further along
function merge(a, b) {
  if (!b) return a;
  const ex = { ...(b.ex || {}) }; for (const [k, v] of Object.entries(a.ex)) if (!ex[k] || v.done || (v.ok || 0) > (ex[k].ok || 0)) ex[k] = v;
  const srs = { ...(b.srs || {}) }; for (const [k, v] of Object.entries(a.srs)) if (!srs[k] || v.box > srs[k].box) srs[k] = v;
  return { ex, srs };
}
console.assert(merge({ ex: { a: { done: true } }, srs: { w: { box: 1 } } }, { ex: { b: { ok: 1 } }, srs: { w: { box: 3 } } }).srs.w.box === 3, 'merge self-check');
// who is signed in: a Google account (FB.user) or a local one
function who() {
  if (FB?.user) return { name: FB.user.displayName || FB.user.email || 'Google', email: FB.user.email, photo: FB.user.photoURL, google: true };
  return users()[me()];
}

// ---------- Google sign-in (Firebase; set FIREBASE_CONFIG in config.js — see FIREBASE.md) ----------
let FB = null;
async function initFirebase() {
  if (!window.FIREBASE_CONFIG) return;
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [app, auth, fs] = await Promise.all(['firebase-app', 'firebase-auth', 'firebase-firestore'].map(m => import(base + m + '.js')));
  const a = app.initializeApp(window.FIREBASE_CONFIG);
  FB = { auth: auth.getAuth(a), db: fs.getFirestore(a), doc: fs.doc, getDoc: fs.getDoc, setDoc: fs.setDoc, A: auth, user: null };
  auth.onAuthStateChanged(FB.auth, async u => {
    FB.user = u;
    if (u) {
      const local = load(); localStorage.setItem('sk.current', 'g:' + u.uid);
      const snap = await FB.getDoc(FB.doc(FB.db, 'progress', u.uid)).catch(() => null);
      P = merge(merge(local, load()), snap?.exists() ? snap.data() : null); save();
    } else if (me().startsWith('g:')) { localStorage.removeItem('sk.current'); P = load(); }
    $('#modal').hidden = true; route();
  });
}
async function googleSignIn() {
  try { await FB.A.signInWithPopup(FB.auth, new FB.A.GoogleAuthProvider()); }
  catch (e) { toast(e.code || e.message); }
}
async function hash(name, pw) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kk:' + name.toLowerCase() + ':' + pw));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function signUp(name, pw) {
  const u = users(); const k = name.trim().toLowerCase();
  if (!k || !pw) throw t('fill'); if (u[k]) throw t('taken');
  u[k] = { name: name.trim(), h: await hash(k, pw) }; localStorage.setItem('sk.users', JSON.stringify(u));
  // a new account inherits what was done as a guest
  if (!localStorage.getItem('sk.p.' + k) && localStorage.getItem('sk.p.guest')) localStorage.setItem('sk.p.' + k, localStorage.getItem('sk.p.guest'));
  enter(k);
}
async function signIn(name, pw) {
  const k = name.trim().toLowerCase(), u = users()[k];
  if (!u || u.h !== await hash(k, pw)) throw t('wrongPw');
  enter(k);
}
function enter(k) {
  if (!k && FB?.user) return FB.A.signOut(FB.auth); k ? localStorage.setItem('sk.current', k) : localStorage.removeItem('sk.current'); P = load(); $('#modal').hidden = true; route(); }

// ---------- speech ----------
let VOICE = null;
function pickVoice() { const v = speechSynthesis.getVoices(); VOICE = v.find(x => /^sk/i.test(x.lang)) || v.find(x => /^cs/i.test(x.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text);
  u.lang = 'sk-SK'; if (VOICE) u.voice = VOICE; u.rate = .9; speechSynthesis.speak(u);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  return new Promise((res, rej) => {
    if (!SR) return rej(new Error('nosr'));
    const r = new SR(); r.lang = 'sk-SK'; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = e => res([...e.results[0]].map(a => a.transcript));
    r.onerror = e => rej(new Error(e.error)); r.onend = () => res([]);
    r.start();
  });
}
// word-level LCS: which words of the target were heard
function compare(target, heard) {
  const a = norm(target).split(' '), b = norm(heard).split(' ');
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Set(); for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { hit.add(i); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return { words: a.map((w, i) => [w, hit.has(i)]), score: Math.round(100 * hit.size / a.length) };
}
console.assert(compare('Ahoj, ako sa máš?', 'ahoj ako sa mas').score === 75, 'compare self-check');

// ---------- audio player ----------
let AUD = null; // the one <audio> playing now
const audioUrl = (b, f) => b.audioDir + f + '.mp3';
function player(book, files) {
  return `<div class="player" data-files="${esc(files.join(','))}" data-book="${book.id}" data-i="0">
    <button class="pp" data-act="pp" title="${t('play')}">${ic('play')}</button>
    ${files.length > 1 ? `<div class="trk">${files.map((f, i) => `<button data-act="trk" data-i="${i}" class="${i ? '' : 'on'}">${i + 1}</button>`).join('')}</div>` : ''}
    <input type="range" min="0" max="1000" value="0" data-act="seek" aria-label="seek">
    <span class="tm">0:00</span>
    <button class="sp" data-act="speed" title="${t('speed')}">1×</button>
  </div>`;
}
const fmt = s => isFinite(s) ? `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}` : '0:00';
function playerEl(p) {
  if (p._a) return p._a;
  const a = p._a = new Audio(); a.preload = 'none';
  const files = p.dataset.files.split(','), book = BOOKS[p.dataset.book];
  const setSrc = i => { p.dataset.i = i; a.src = audioUrl(book, files[i]); p.querySelectorAll('.trk button').forEach((b, j) => b.classList.toggle('on', j == i)); };
  setSrc(0); a._set = setSrc;
  const ui = () => {
    p.querySelector('.pp').innerHTML = ic(a.paused ? 'play' : 'pause');
    p.querySelector('.tm').textContent = `${fmt(a.currentTime)} / ${fmt(a.duration)}`;
    if (!p._drag) p.querySelector('[data-act=seek]').value = a.duration ? a.currentTime / a.duration * 1000 : 0;
    const fr = p.closest('.frame'); if (fr) fr.classList.toggle('playing', !a.paused);
  };
  ['play', 'pause', 'timeupdate', 'loadedmetadata'].forEach(e => a.addEventListener(e, ui));
  a.addEventListener('ended', () => { const i = +p.dataset.i; if (i < files.length - 1) { setSrc(i + 1); a.play(); } });
  return a;
}
function stopAudio() { if (AUD) AUD.pause(); window.speechSynthesis?.cancel(); }
// a small round button that plays one file (comic frames)
const playBtn = (book, f) => `<div class="player" style="min-width:0;max-width:none;border:0;padding:0" data-files="${f}" data-book="${book.id}" data-i="0"><button class="pp" data-act="pp" title="${t('play')}">${ic('play')}</button><input type="range" data-act="seek" min="0" max="1000" value="0" hidden><span class="tm" hidden></span></div>`;

// ---------- pictures ----------
function pic(book, key) { const f = book.pics[key]; return f ? `books/${book.id}/img/${f}` : ''; }
// picture for a word/phrase: exact name, or each part of "a / b", "a – b", or the comic frame where this phrase is said
function picFor(book, lesson, sk) {
  const clean = s => s.replace(/\s*\[.*?\]\s*/g, '').trim();
  const s = clean(sk);
  for (const k of [s, s.replace(/[.!?]$/, ''), ...s.split(/\s+[\/–—=]\s+/)]) { const p = pic(book, k.trim()); if (p) return p; }
  if (lesson) for (const sec of lesson.sections) if (sec.kind === 'dialog') {
    const hit = sec.lines.find(l => norm(l[1]) === norm(s.split(/\s+[\/—]\s+/)[0]));
    if (hit) return sec.frames ? pic(book, `l${lesson.n}-f${hit[0]}`) : pic(book, sec.img);
  }
  return '';
}

// ---------- levels ----------
const LEVELS = {
  A1: { ru: 'Начальный', en: 'Beginner', dru: 'Знакомство, алфавит и произношение, страны, жильё, семья, еда, время.', den: 'Greetings, alphabet and sounds, countries, home, family, food, time.' },
  A2: { ru: 'Элементарный', en: 'Elementary', dru: 'Город, покупки, путешествия, здоровье, прошедшее и будущее время.', den: 'Town, shopping, travel, health, past and future tense.' },
  B1: { ru: 'Средний', en: 'Intermediate', dru: 'Работа, учёба, традиции, СМИ, условные предложения, пассив.', den: 'Work, study, traditions, media, conditionals, passive.' },
  B2: { ru: 'Выше среднего', en: 'Upper intermediate', dru: 'Общество, культура, видеоуроки, сложные тексты и стили речи.', den: 'Society, culture, video lessons, complex texts and registers.' },
};
function levelsView() {
  $('#app').innerHTML = `<section class="hero"><div><div class="eyebrow">Krížom-krážom</div><h1>${t('chooseLevel')}</h1>
    <p class="muted" style="max-width:620px;margin:0">${t('chooseSub')}</p></div></section>
    <div class="levels">${Object.entries(LEVELS).map(([id, L]) => {
    const b = BOOKS[id], n = b ? b.lessons.length : 0;
    const done = b ? b.lessons.reduce((a, l) => a + lessonProgress(b, l)[0], 0) : 0, all = b ? b.lessons.reduce((a, l) => a + lessonProgress(b, l)[1], 0) : 0;
    return `<a class="level ${b ? '' : 'soon'}" href="${b ? `#/${id}` : 'javascript:void 0'}">
      <div class="code">${id}</div><div class="tt">${esc(L[lang()])}</div><p class="muted small">${esc(lang() === 'en' ? L.den : L.dru)}</p>
      <div class="foot">${b ? `<span class="muted small">${t("lessons")}: ${n}</span><span class="btn sm ${done ? '' : 'primary'}">${done ? t('cont') : t('start')}</span>` : `<span class="tag">${t('inWork')}</span>`}</div>
      ${b && all ? `<div class="bar"><i style="width:${done / all * 100}%"></i></div>` : ''}</a>`;
  }).join('')}</div>`;
}

// ---------- router ----------
function route() {
  stopAudio();
  window.scrollTo(0, 0);
  const [, a, b, c] = location.hash.split('/');
  const book = BOOKS[a];
  if (book) { ST.level = a; saveSettings(); }
  header(a);
  if (a === 'review') return reviewView();
  if (!book) return levelsView();
  const lesson = book.lessons.find(l => l.n == b);
  if (lesson) return lessonView(book, lesson, c || 'dialogs');
  return homeView(book);
}
function header(page) {
  const lv = BOOKS[ST.level] ? ST.level : '';
  $('#nav').innerHTML = `<a href="#/" class="${!page ? 'on' : ''}">${t('levels')}</a>
    ${lv ? `<a href="#/${lv}" class="${BOOKS[page] ? 'on' : ''}">${lv} · ${t('lessons')}</a>` : ''}
    <a href="#/review" class="${page === 'review' ? 'on' : ''}">${t('review')}${due().length ? ` <span class="muted small">${due().length}</span>` : ''}</a>`;
  const u = who();
  $('#tools').innerHTML = `
    <button class="iconbtn" data-act="lang" title="${t('lang')}">${ic('globe')} ${lang() === 'ru' ? 'RU' : 'EN'}</button>
    <button class="iconbtn" data-act="theme" title="${t('theme')}">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
    <button class="iconbtn" data-act="account">${u ? (u.photo ? `<img class="avatar" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar">${esc(u.name[0].toUpperCase())}</span>`) : `${ic('user')} ${t('signin')}`}</button>`;
  document.documentElement.lang = lang();
}

// ---------- progress helpers ----------
const exId = (book, l, s) => `${book.id}-${l.n}-${s.no}`;
const exercises = l => l.sections.filter(s => s.kind === 'exercise');
function lessonProgress(book, l) {
  const ex = exercises(l); const done = ex.filter(s => P.ex[exId(book, l, s)]?.done).length;
  return [done, ex.length];
}

// ---------- home ----------
function homeView(book) {
  if (!book) return $('#app').innerHTML = '<div class="empty">No books</div>';
  $('#app').innerHTML = `
    <section class="hero"><div>
      <div class="eyebrow">${esc(book.title)}</div>
      <h1>${lang() === 'ru' ? 'Словацкий шаг за шагом' : 'Slovak, step by step'}</h1>
      <p class="muted" style="max-width:620px;margin:0">${t('heroSub')}</p></div>
    </section>
    <div class="lessons">${book.lessons.map(l => {
    const [d, n] = lessonProgress(book, l);
    return `<a class="lesson" href="#/${book.id}/${l.n}">
        <div class="num">${String(l.n).padStart(2, '0')}</div>
        <div><div class="tt">${esc(l.title.sk)}</div><div class="muted small">${esc(tr(l.title))}</div>
          <div class="tags">${l.topics.map(x => `<span class="tag">${esc(tr(x))}</span>`).join('')}</div></div>
        <div class="prog"><div class="small muted"><span>${t('tEx')}</span><span>${d}/${n}</span></div><div class="bar"><i style="width:${n ? d / n * 100 : 0}%"></i></div></div>
      </a>`;
  }).join('')}</div>`;
}

// ---------- lesson ----------
const TABS = [['dialogs', 'tDialogs', 'chat'], ['words', 'tWords', 'cards'], ['grammar', 'tGrammar', 'rule'], ['exercises', 'tEx', 'pen'], ['speak', 'tSpeak', 'mic']];
function lessonView(book, l, tab) {
  const [d, n] = lessonProgress(book, l);
  const cnt = { dialogs: l.sections.filter(s => s.kind === 'dialog' || s.kind === 'text').length, words: vocab(l).length, grammar: l.sections.filter(s => s.kind === 'grammar').length, exercises: `${d}/${n}`, speak: '' };
  $('#app').innerHTML = `
    <a class="back" href="#/${book.id}">${ic('left')} ${t('lessons')}</a>
    <div class="eyebrow">${book.id} · ${t('lesson')} ${l.n}</div>
    <h1>${esc(l.title.sk)}</h1><div class="muted">${esc(tr(l.title))}</div>
    <nav class="tabs">${TABS.map(([k, label, icon]) => `<a href="#/${book.id}/${l.n}/${k}" class="${k === tab ? 'on' : ''}">${ic(icon)} ${t(label)} <span class="cnt">${cnt[k]}</span></a>`).join('')}</nav>
    <div id="tab"></div>`;
  const v = { dialogs: dialogsTab, words: wordsTab, grammar: grammarTab, exercises: exercisesTab, speak: speakTab }[tab] || dialogsTab;
  v(book, l, $('#tab'));
}
const pageLink = (book, p) => p ? `<a class="pg" href="${book.pdf}#page=${p}" target="_blank" rel="noopener" title="${t('bookPage')}">${ic('book')} ${t('page')} ${p}</a>` : '';
const lineHTML = (l, withWho = true) => `<li class="line">${withWho ? `<span class="who">${esc(/^\w?\d*$/.test(l[0]) ? '' : l[0])}</span>` : ''}
  <div><div class="sk">${esc(l[1])}</div><div class="tr">${esc(lang() === 'en' ? l[3] : l[2])}</div></div>
  <span class="acts"><button class="mini" data-say="${esc(l[1])}" title="${t('hear')}">${ic('vol')}</button></span></li>`;

function dialogsTab(book, l, el) {
  const opts = `<div class="switches">
    <button class="chip ${ST.noTr ? '' : 'on'}" data-act="toggle" data-k="noTr" data-inv="1">${ic('globe')} ${t('showTr')}</button>
    <button class="chip ${ST.listen ? 'on' : ''}" data-act="toggle" data-k="listen">${ic('eye')} ${t('listenMode')}</button></div>`;
  const secs = l.sections.filter(s => s.kind === 'dialog' || s.kind === 'text').map(s => {
    if (s.kind === 'text') return `<section class="card"><header><h3>${esc(s.title)}</h3>${s.audio ? player(book, s.audio) : ''}${pageLink(book, s.page)}</header>
      <div class="lines">${s.body.split('\n').map((p, i) => lineHTML(['', p, (s.ru || '').split('\n')[i], (s.en || '').split('\n')[i]], false)).join('')}</div>
      ${s.answer ? `<details class="sample"><summary class="muted small">${t('answer')}</summary>${esc(s.answer)}</details>` : ''}</section>`;
    if (s.frames) { // comic: each frame = picture + its own audio + its lines
      const groups = []; s.lines.forEach(x => { const g = groups.at(-1); g && g.k === x[0] ? g.lines.push(x) : groups.push({ k: x[0], lines: [x] }); });
      return `<section class="card"><header><h3>${esc(s.title)}</h3>${pageLink(book, s.page)}</header><div class="frames">${groups.map(g => {
        const img = pic(book, `l${l.n}-f${g.k}`), f = s.frames[g.k];
        return `<div class="frame">${img ? `<div class="pic"><img src="${img}" alt="" loading="lazy"></div>` : ''}
          <div class="body"><div class="row"><span class="no">${esc(g.k)}</span><span class="spacer"></span>${f ? playBtn(book, f) : ''}</div>
          <ul class="lines">${g.lines.map(x => lineHTML(x, false)).join('')}</ul></div></div>`;
      }).join('')}</div></section>`;
    }
    const img = pic(book, s.img);
    return `<section class="card"><header><h3>${esc(s.title)}</h3>${s.audio ? player(book, s.audio) : ''}${pageLink(book, s.page)}</header>
      <div class="dlg ${img ? '' : 'noimg'}">${img ? `<div class="pic"><img src="${img}" alt="" loading="lazy"></div>` : ''}
      <ul class="lines">${s.lines.map(x => lineHTML(x)).join('')}</ul></div></section>`;
  });
  el.innerHTML = opts + `<div class="${ST.noTr ? 'hide-tr' : ''} ${ST.listen ? 'listen' : ''}" id="dl">${secs.join('')}</div>`;
}

// words: vocab sections of the lesson (+ picture)
function vocab(l) { return l.sections.filter(s => s.kind === 'vocab').flatMap(s => s.items.map(it => ({ sk: it[0], ru: it[1], en: it[2], sec: s.title }))); }
function wordsTab(book, l, el) {
  const items = vocab(l).map(w => ({ ...w, img: picFor(book, l, w.sk) }));
  const withPic = items.filter(w => w.img), without = items.filter(w => !w.img);
  el.innerHTML = `<div class="row" style="margin-bottom:20px"><button class="btn primary" data-act="learn" data-book="${book.id}" data-l="${l.n}">${ic('cards')} ${t('learn')}</button>
      <span class="muted small">${items.length}</span></div>
    ${withPic.length ? `<h2 style="margin-top:0">${t('picWords')}</h2><div class="words">${withPic.map(w => `
      <div class="word"><div class="pic"><img src="${w.img}" alt="" loading="lazy"></div>
      <div class="body"><div><div class="sk">${esc(w.sk)}</div><div class="tr">${esc(w[lang()])}</div></div>
      <button class="mini" data-say="${esc(w.sk)}" title="${t('hear')}">${ic('vol')}</button></div></div>`).join('')}</div>` : ''}
    ${without.length ? `<h2>${t('phrases')}</h2><div class="phr">${without.map(w => lineHTML(['', w.sk, w.ru, w.en], false)).join('')}</div>` : ''}`;
}

function grammarTab(book, l, el) {
  el.innerHTML = l.sections.filter(s => s.kind === 'grammar').map(s => `
    <section class="card gram"><header><h3>${esc(s.title.sk)}</h3><span class="muted small">${esc(tr(s.title))}</span>${s.audio ? player(book, s.audio) : ''}${pageLink(book, s.page)}</header>
    ${pic(book, s.img) ? `<img class="pic" src="${pic(book, s.img)}" alt="" style="max-width:520px;margin-bottom:14px;border-radius:12px">` : ''}
    <div class="tw">${s.sk}</div><div class="expl">${tr(s)}</div></section>`).join('');
}

// ---------- exercises ----------
const EX = {}; // id → section, for the click handlers
function exercisesTab(book, l, el) {
  const ex = exercises(l);
  el.innerHTML = `<div class="toc">${ex.map(s => `<a href="javascript:void 0" data-act="goto" data-id="${exId(book, l, s)}" class="${P.ex[exId(book, l, s)]?.done ? 'done' : ''}">${s.no}</a>`).join('')}</div>` +
    ex.map(s => { const id = exId(book, l, s); EX[id] = { s, book, l }; return exCard(id); }).join('');
}
function exCard(id) {
  const { s, book } = EX[id], st = P.ex[id];
  const body = {
    gap: () => `<div class="items">${s.items.map((it, i) => `<div class="qi"><span class="n">${i + 1}</span><div class="q"><span class="prompt">${esc(it[0])}</span>
      <input class="inp" data-i="${i}" placeholder="${t('yourAnswer')}" autocomplete="off" spellcheck="false"><span class="ans" hidden>${esc(it[1])}</span></div></div>`).join('')}</div>`,
    choice: () => `<div class="items">${s.items.map((it, i) => `<div class="qi"><span class="n">${i + 1}</span><div class="q">
      ${s.imgs && pic(book, s.imgs[i]) ? `<img class="qimg" src="${pic(book, s.imgs[i])}" alt="">` : ''}<span class="prompt">${esc(it[0])}</span>
      <div class="opts" data-i="${i}">${it[1].map(o => `<button class="opt" data-act="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div></div>`).join('')}</div>`,
    sort: () => `<div class="sortgrid">${s.items.map((it, i) => `<label><span>${esc(it[0])}</span><select data-i="${i}"><option value="">—</option>${s.groups.map(g => `<option>${esc(g)}</option>`).join('')}</select></label>`).join('')}</div>`,
    repeat: () => `<div class="reps">${s.items.map((w, i) => { const img = picFor(book, null, w); return `<div class="rep">${img ? `<div class="pic"><img src="${img}" alt="" loading="lazy"></div>` : ''}
      <div class="row"><span class="sk">${esc(w)}</span><span class="spacer"></span><button class="mini" data-say="${esc(w.replace(/\[.*?\]/g, ''))}" title="${t('hear')}">${ic('vol')}</button>
      <button class="mini" data-act="rec" data-text="${esc(w.replace(/\[.*?\]/g, ''))}" title="${t('record')}">${ic('mic')}</button></div><div class="res heard"></div></div>`; }).join('')}</div>`,
    order: () => `<div class="order"><div class="muted small">${t('pool')}</div><div class="built"></div><div class="pool">${shuffle(s.items.map((x, i) => [x, i])).map(([x, i]) => `<button class="it" data-act="ord" data-i="${i}">${esc(x)}</button>`).join('')}</div></div>`,
    open: () => `<ol>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol><textarea placeholder="${t('yourAnswer')}"></textarea>
      <details class="sample"><summary class="muted small">${t('showSample')}</summary>${esc(s.sample)}</details>`,
  }[s.type]?.() || '';
  const checkable = ['gap', 'choice', 'sort', 'order'].includes(s.type);
  return `<section class="card ex" id="ex-${id}" data-id="${id}"><header><h3>${s.no}</h3><span class="task">${esc(tr(s.task))}</span>
    ${st?.done ? `<span class="done-badge">${ic('check')} ${t('done')}</span>` : ''}${pageLink(book, s.page)}</header>
    ${s.audio ? `<div style="margin:-4px 0 16px">${player(book, s.audio)}</div>` : ''}
    ${s.example ? `<div class="example">${t('example')}: ${esc(s.example)}</div>` : ''}
    ${s.bank ? `<div class="row" style="margin-bottom:14px">${s.bank.map(b => `<span class="tag">${esc(b)}</span>`).join('')}</div>` : ''}
    ${body}
    <div class="exfoot">${checkable ? `<button class="btn primary sm" data-act="check">${t('check')}</button><button class="btn ghost sm" data-act="reveal">${t('showAns')}</button>` :
      `<button class="btn sm" data-act="markdone">${ic('check')} ${t('done')}</button>`}
      <button class="btn ghost sm" data-act="retry">${t('retry')}</button><span class="score"></span>
      ${s.solution ? `<span class="muted small">${esc(s.solution)}</span>` : ''}</div></section>`;
}
// answer check: exact (ignoring case/punctuation) = right; only diacritics differ = "almost"
function judge(given, want) {
  const alts = String(want).split(/\s*\|\s*/);
  if (alts.some(a => norm(a) === norm(given))) return 'ok';
  if (alts.some(a => plain(a) === plain(given))) return 'almost';
  return 'bad';
}
console.assert(judge('Ako sa voláte', 'Ako sa voláte?') === 'ok' && judge('ako sa volate', 'Ako sa voláte?') === 'almost' && judge('x', 'y') === 'bad', 'judge self-check');
function checkEx(card, reveal) {
  const id = card.dataset.id, { s } = EX[id]; let ok = 0, total = s.items.length;
  if (s.type === 'gap') card.querySelectorAll('.inp').forEach(inp => {
    const want = s.items[inp.dataset.i][1], r = reveal ? 'ok' : judge(inp.value, want);
    if (reveal) inp.value = want;
    inp.classList.toggle('ok', r !== 'bad'); inp.classList.toggle('bad', r === 'bad');
    const a = inp.nextElementSibling; a.hidden = r === 'ok'; a.textContent = r === 'almost' ? `${want} · ${t('almost')}` : want;
    if (r !== 'bad') ok++;
  });
  if (s.type === 'choice') card.querySelectorAll('.opts').forEach(o => {
    const want = s.items[o.dataset.i][2];
    o.querySelectorAll('.opt').forEach(b => { b.classList.remove('ok', 'bad'); if (b.dataset.v === want && (reveal || b.classList.contains('sel'))) b.classList.add('ok'); else if (b.classList.contains('sel')) b.classList.add('bad'); });
    if (o.querySelector('.sel')?.dataset.v === want) ok++;
  });
  if (s.type === 'sort') card.querySelectorAll('select').forEach(sel => {
    const want = s.items[sel.dataset.i][1]; if (reveal) sel.value = want;
    sel.classList.toggle('ok', sel.value === want); sel.classList.toggle('bad', sel.value !== want); if (sel.value === want) ok++;
  });
  if (s.type === 'order') {
    const built = [...card.querySelectorAll('.built .it')].map(b => +b.dataset.i);
    if (reveal) { const pool = card.querySelector('.pool'), b = card.querySelector('.built'); s.items.forEach((_, i) => b.append(card.querySelector(`.it[data-i="${i}"]`))); pool.innerHTML = ''; }
    const seq = reveal ? s.items.map((_, i) => i) : built;
    card.querySelectorAll('.built .it').forEach((b, k) => { b.classList.toggle('ok', +b.dataset.i === k); b.classList.toggle('bad', +b.dataset.i !== k); });
    ok = seq.filter((x, k) => x === k).length;
  }
  const sc = card.querySelector('.score'); sc.textContent = `${ok} ${t('of')} ${total} ${t('correct')}`; sc.classList.toggle('good', ok === total);
  if (!reveal) { P.ex[id] = { ok, total, done: ok === total || P.ex[id]?.done }; save(); }
}

// ---------- pronunciation ----------
function speakTab(book, l, el) {
  const rows = [];
  l.sections.forEach(s => {
    if (s.kind === 'dialog') s.lines.forEach(x => rows.push([x[1], lang() === 'en' ? x[3] : x[2]]));
    if (s.kind === 'exercise' && s.type === 'repeat') s.items.forEach(w => rows.push([w.replace(/\[.*?\]/g, '').trim(), '']));
  });
  const seen = new Set(), list = rows.filter(r => !seen.has(r[0]) && seen.add(r[0]));
  el.innerHTML = `<p class="muted" style="margin-top:0">${t('speakIntro')} ${SR ? '' : t('noSR')}</p>
    <div class="speak-list">${list.map(([sk, trn]) => `<div class="sayrow"><div><div class="sk">${esc(sk)}</div>${trn ? `<div class="tr">${esc(trn)}</div>` : ''}<div class="heard"></div></div>
      <div class="row"><button class="btn sm" data-say="${esc(sk)}">${ic('vol')} ${t('play')}</button><button class="btn sm" data-act="rec" data-text="${esc(sk)}">${ic('mic')} ${t('record')}</button></div></div>`).join('')}</div>`;
}
async function record(btn) {
  const out = btn.closest('.sayrow, .rep').querySelector('.heard');
  if (!SR) return toast(t('noSR'));
  btn.classList.add('rec');
  try {
    const alts = await listen(); const target = btn.dataset.text;
    const best = alts.map(h => [h, compare(target, h)]).sort((a, b) => b[1].score - a[1].score)[0];
    out.innerHTML = best ? `${best[1].words.map(([w, h]) => `<span class="${h ? 'h' : 'm'}">${esc(w)}</span>`).join(' ')} · <b>${best[1].score}%</b> <span class="muted">(${t('heard')}: ${esc(best[0])})</span>` : '—';
  } catch (e) { out.textContent = e.message === 'not-allowed' ? 'Microphone blocked' : e.message; }
  btn.classList.remove('rec');
}

// ---------- flashcards (Leitner boxes) ----------
const DAY = 864e5, today = () => Math.floor(Date.now() / DAY);
const due = () => Object.entries(P.srs).filter(([, c]) => c.due <= today());
function allWords() {
  const m = {};
  Object.values(BOOKS).forEach(b => b.lessons.forEach(l => vocab(l).forEach(w => { m[`${b.id}|${w.sk}`] = { ...w, book: b, l }; })));
  return m;
}
function reviewView(queue) {
  const W = allWords(); const q = queue || shuffle(due().map(([k]) => k).filter(k => W[k]));
  if (!q.length) return $('#app').innerHTML = `<h1>${t('review')}</h1><div class="empty">${t('reviewEmpty')}</div>`;
  const k = q[0], w = W[k], img = picFor(w.book, w.l, w.sk);
  $('#app').innerHTML = `<h1>${t('review')}</h1><p class="muted">${t('reviewDue')}: ${q.length}</p>
    <div class="fc"><div class="fcard" data-act="flip">${img ? `<div class="pic"><img src="${img}" alt=""></div>` : ''}
      <div class="big">${esc(w.sk)}</div><div class="muted small" id="back">${t('flip')}</div></div>
      <div class="row"><button class="btn" data-act="grade" data-g="0">${t('dontKnow')}</button><button class="btn primary" data-act="grade" data-g="1">${t('know')}</button>
      <button class="btn ghost" data-say="${esc(w.sk)}">${ic('vol')}</button></div></div>`;
  reviewView.q = q; say(w.sk);
}
function grade(g) {
  const q = reviewView.q, k = q.shift(), c = P.srs[k] || { box: 0 };
  c.box = g ? Math.min(c.box + 1, 5) : 0; c.due = today() + [0, 1, 3, 7, 14, 30][c.box]; P.srs[k] = c; save();
  if (!g) q.push(k); reviewView(q);
}

// ---------- account modal ----------
function accountModal(mode = 'login') {
  const u = who(), m = $('#modal'); m.hidden = false;
  const g = FB ? `<button type="button" class="btn gbtn" data-act="google"><svg viewBox="0 0 48 48" width="18" height="18"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> ${t('google')}</button><div class="or"><span>${t('or')}</span></div>` : '';
  m.innerHTML = u ? `<div class="dialog"><h3>${t('acc')}</h3><p class="muted">${t('hello')} <b>${esc(u.name)}</b>${u.email ? `<br><span class="small">${esc(u.email)}</span>` : ''}</p><p class="muted small">${u.google ? t('synced') : t('accNote')}</p>
      <div class="row" style="margin-top:18px"><button class="btn" data-act="signout">${t('signout')}</button><span class="spacer"></span><button class="btn ghost" data-act="close">OK</button></div></div>` :
    `<form class="dialog" id="accf"><h3>${t('acc')}</h3><p class="muted small" style="margin:0 0 16px">${FB ? t('synced') : t('accNote')}</p>${g}
      <div class="seg"><button type="button" data-act="mode" data-m="login" class="${mode === 'login' ? 'on' : ''}">${t('login')}</button><button type="button" data-act="mode" data-m="register" class="${mode === 'register' ? 'on' : ''}">${t('register')}</button></div>
      <label class="field">${t('name')}<input class="inp" name="n" autocomplete="username" required></label>
      <label class="field">${t('password')}<input class="inp" name="p" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required></label>
      ${FB ? `<p class="muted small" style="margin:10px 0 0">${t('accNote')}</p>` : ''}
      <div class="err"></div>
      <div class="row"><button class="btn primary" type="submit">${mode === 'login' ? t('login') : t('create')}</button><span class="spacer"></span><button type="button" class="btn ghost" data-act="close">✕</button></div></form>`;
  const f = $('#accf'); if (!f) return;
  f.n.focus();
  f.onsubmit = async e => { e.preventDefault(); try { await (mode === 'login' ? signIn : signUp)(f.n.value, f.p.value); } catch (x) { f.querySelector('.err').textContent = x; } };
}

// ---------- events ----------
document.addEventListener('click', e => {
  const sayb = e.target.closest('[data-say]'); if (sayb) { stopAudio(); return say(sayb.dataset.say); }
  const b = e.target.closest('[data-act]'); if (!b) { const sk = e.target.closest('.listen .sk'); if (sk) sk.classList.toggle('show'); if (e.target.id === 'modal') $('#modal').hidden = true; return; }
  const act = b.dataset.act, card = b.closest('.ex');
  ({
    lang: () => { ST.lang = lang() === 'ru' ? 'en' : 'ru'; saveSettings(); route(); },
    theme: () => { const d = document.documentElement; d.dataset.theme = ST.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'; saveSettings(); header(location.hash.split('/')[1]); },
    account: () => accountModal(), close: () => $('#modal').hidden = true, mode: () => accountModal(b.dataset.m),
    signout: () => enter(''), google: () => googleSignIn(),
    toggle: () => { ST[b.dataset.k] = !ST[b.dataset.k]; saveSettings(); route(); },
    pp: () => { const p = b.closest('.player'), a = playerEl(p); if (a.paused) { if (AUD && AUD !== a) AUD.pause(); window.speechSynthesis?.cancel(); AUD = a; a.play().catch(() => toast('audio?')); } else a.pause(); },
    trk: () => { const p = b.closest('.player'), a = playerEl(p); a._set(+b.dataset.i); if (AUD && AUD !== a) AUD.pause(); AUD = a; a.play(); },
    speed: () => { const p = b.closest('.player'), a = playerEl(p); a.playbackRate = a.playbackRate === 1 ? .75 : 1; b.textContent = a.playbackRate + '×'; },
    opt: () => { b.parentNode.querySelectorAll('.opt').forEach(x => x.classList.remove('sel', 'ok', 'bad')); b.classList.add('sel'); },
    ord: () => { const o = b.closest('.order'); (b.parentNode.classList.contains('pool') ? o.querySelector('.built') : o.querySelector('.pool')).append(b); b.classList.remove('ok', 'bad'); },
    check: () => checkEx(card), reveal: () => checkEx(card, true),
    retry: () => { card.outerHTML = exCard(card.dataset.id); },
    markdone: () => { P.ex[card.dataset.id] = { done: true }; save(); card.outerHTML = exCard(card.dataset.id); toast('✓'); },
    goto: () => document.getElementById('ex-' + b.dataset.id).scrollIntoView({ behavior: 'smooth', block: 'start' }),
    rec: () => record(b),
    learn: () => { const bk = BOOKS[b.dataset.book], l = bk.lessons.find(x => x.n == b.dataset.l); vocab(l).forEach(w => { const k = `${bk.id}|${w.sk}`; P.srs[k] ||= { box: 0, due: today() }; }); save(); location.hash = '#/review'; },
    flip: () => { const k = reviewView.q[0], w = allWords()[k]; $('#back').innerHTML = `<div style="font-size:19px;color:var(--text)">${esc(w[lang()])}</div>`; },
    grade: () => grade(+b.dataset.g),
  })[act]?.();
});
document.addEventListener('input', e => {
  if (e.target.dataset.act !== 'seek') return;
  const p = e.target.closest('.player'), a = playerEl(p); if (a.duration) a.currentTime = e.target.value / 1000 * a.duration;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').hidden = true; });
addEventListener('hashchange', route);
function start() { route(); initFirebase().catch(e => console.warn('firebase', e)); }
