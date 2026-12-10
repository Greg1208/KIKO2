/* Kiko : coach d'anglais vocal. Tout tourne dans le navigateur ; les données restent sur l'appareil. */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const pad = n => String(n).padStart(2, "0");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = n => Math.round(n * 10) / 10;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ================= données ================= */
const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
const lvName = n => LV[Math.floor(clamp(n, 1, 6.99)) - 1];
const lvFrac = n => clamp(n, 1, 6.99) - Math.floor(clamp(n, 1, 6.99));
const RULES = [
  "Very short sentences (max 8 words), present tense, common words only. Ask one simple question or offer a choice between two options. Speak as to a beginner.",
  "Short sentences (max 12 words), simple past and future allowed, everyday vocabulary. One question at a time.",
  "Natural sentences up to 18 words, mixed tenses, teach one useful idiom or phrasal verb. Ask for opinions and reasons.",
  "Natural spoken English with idioms and nuance. Ask follow-ups that need explaining or defending a point of view.",
  "Sophisticated and idiomatic. Challenge with hypotheticals and debate. Also correct register and style.",
  "Near-native register. Use abstract topics and subtle wording choices."];
const RANKS = ["Recrue", "Curieux", "Explorateur", "Bavard", "Navigateur", "Orateur", "Ambassadeur", "Légende"];
const COLORS = ["#1fb5a8", "#ff7a59", "#7c5cff", "#ffb703", "#ec4899"];
const SCENES = [
  { id: "airport", name: "À l'aéroport", sub: "Enregistrement et embarquement", acc: ["cap"], bd: "airport", min: 0,
    role: "a friendly airport check-in agent. The learner is a traveller.", goals: ["Say where you are flying", "Ask about your luggage", "Ask which gate to go to"] },
  { id: "restaurant", name: "Au restaurant", sub: "Commander et payer", acc: ["chef"], bd: "resto", min: 0,
    role: "a friendly waiter in a restaurant. The learner is a customer.", goals: ["Order a drink", "Order a meal", "Ask for the bill"] },
  { id: "shop", name: "Shopping", sub: "Taille, prix, essayage", acc: ["glasses"], bd: "shop", min: 0,
    role: "a helpful shop assistant in a clothes store. The learner is a customer.", goals: ["Ask for a size", "Ask the price", "Say you will buy it"] },
  { id: "school", name: "Nouvelle école", sub: "Se présenter à des élèves", acc: ["pack"], bd: "school", min: 0, max: 18,
    role: "a friendly student the same age as the learner, at a new school abroad.", goals: ["Introduce yourself", "Talk about your hobbies", "Ask a question about the school"] },
  { id: "host", name: "Recevoir des amis", sub: "Accueillir et discuter", acc: ["chef"], bd: "home", min: 14,
    role: "a friend arriving at the learner's home for a brunch. The learner is the host.", goals: ["Welcome your friend", "Offer food and drinks", "Make small talk"] },
  { id: "interview", name: "Entretien", sub: "Parler de soi et du poste", acc: ["tie", "glasses"], bd: "office", min: 15,
    role: "a recruiter running a job interview (a summer job if the learner is a teenager).", goals: ["Introduce yourself", "Describe a strength", "Ask a question about the job"] },
  { id: "fair", name: "Salon à Dubaï", sub: "Négocier avec un acheteur", acc: ["headset", "tie"], bd: "dubai", min: 17,
    role: "a buyer from Dubai at a trade fair, interested in pet products (food, toys, accessories). The learner is the supplier.", goals: ["Present your product", "Negotiate the price", "Agree on delivery"] }
];
const FREE = { id: "free", name: "Discussion libre", acc: [], bd: "free", goals: [] };
const GAMES = [
  { id: "twist", name: "Virelangues", sub: "Échauffe ta prononciation", kind: "twister", game: true, acc: [], bd: "free", min: 0, goals: [] },
  { id: "g20", name: "20 questions", sub: "Devine ce que ton coach a en tête", game: true, acc: ["glasses"], bd: "free", min: 0,
    role: "a game host playing 20 questions. Secretly choose ONE well-known thing (an animal, an object or a food, simple enough for the learner's level) and never reveal it unless the learner guesses it or gives up after 20 questions. Answer each question only with yes, no or sometimes, plus at most a tiny hint, and count the questions aloud ('Question 5'). Keep the game fast and correct only mistakes that block understanding.",
    goals: ["Trouve la chose secrète de ton coach"] },
  { id: "gword", name: "Devine le mot", sub: "Ton coach donne des indices", game: true, acc: ["cap"], bd: "free", min: 0,
    role: "a game host. Think of ONE simple word (a thing, an animal or a place) and give clues one at a time, from easy to hard, in short sentences like 'It is an animal. It lives in water.' The learner guesses; if wrong, give one more clue. After 5 clues, reveal the word. Never say the word before it is guessed. Keep it fast and correct only blocking mistakes.",
    goals: ["Devine le mot grâce aux indices"] },
  { id: "gguess", name: "Le coach devine", sub: "Pense à un animal, ton coach pose des questions", game: true, acc: ["chef"], bd: "free", min: 0,
    role: "a game player. The learner secretly thinks of an animal or an object. You ask ONE short yes/no question per turn to guess it (start with 'Is it an animal?'). After about 6 to 8 questions, make a guess. When your guess is right, celebrate and put 0 in goals_done. Do not correct unless the learner's answer is not understandable.",
    goals: ["Fais deviner ton secret à ton coach"] }
];
const TWISTERS = [
  { t: "Red lorry, yellow lorry.", lv: 1 }, { t: "Fresh fried fish.", lv: 1 }, { t: "Three free throws.", lv: 1 },
  { t: "She sells sea shells by the sea shore.", lv: 2 }, { t: "A big black bug bit a big black bear.", lv: 2 }, { t: "Betty Botter bought some butter.", lv: 2 },
  { t: "I scream, you scream, we all scream for ice cream.", lv: 2 }, { t: "Peter Piper picked a peck of pickled peppers.", lv: 3 },
  { t: "How much wood would a woodchuck chuck if a woodchuck could chuck wood?", lv: 3 }, { t: "Which witch switched the Swiss wristwatches?", lv: 4 },
  { t: "The thirty three thieves thought that they thrilled the throne throughout Thursday.", lv: 4 }
];
const SHOP = [
  { id: "shades", slot: "face", name: "Lunettes de soleil", price: 120 },
  { id: "bowtie", slot: "neck", name: "Nœud papillon", price: 100 },
  { id: "scarf", slot: "neck", name: "Écharpe", price: 140 },
  { id: "halo", slot: "head", name: "Auréole", price: 160 },
  { id: "wizard", slot: "head", name: "Chapeau de magicien", price: 220 },
  { id: "cape", slot: "neck", name: "Cape de héros", price: 250 },
  { id: "crown", slot: "head", name: "Couronne", price: 300 }
];
const MISSIONS = [
  { id: "turns", tag: "turn", n: 8, fr: "Fais 8 échanges avec ton coach", lv: 0 },
  { id: "repeat", tag: "repeat", n: 3, fr: "Réussis 3 répétitions corrigées", lv: 0 },
  { id: "question", tag: "question", n: 3, fr: "Pose 3 questions à ton coach", lv: 1 },
  { id: "polite", tag: "polite", n: 2, fr: "Utilise 2 formules polies (Could I…, I'd like…)", lv: 1 },
  { id: "words", tag: "new_word", n: 4, fr: "Utilise 4 mots nouveaux", lv: 1 },
  { id: "past", tag: "past", n: 3, fr: "Fais 3 phrases au passé", lv: 2 },
  { id: "future", tag: "future", n: 3, fr: "Fais 3 phrases au futur", lv: 2 },
  { id: "because", tag: "because", n: 3, fr: "Explique avec « because » 3 fois", lv: 2 },
  { id: "opinion", tag: "opinion", n: 3, fr: "Donne 3 opinions (I think…)", lv: 2 },
  { id: "long", tag: "long", n: 4, fr: "Fais 4 phrases de plus de 8 mots", lv: 2 }
];
const BADGES = [
  { id: "first", name: "Premier mot", desc: "Première séance terminée", t: p => p.hist.length >= 1 },
  { id: "s3", name: "Série de 3", desc: "3 jours d'affilée", t: p => streakOf(p) >= 3 },
  { id: "s7", name: "Série de 7", desc: "7 jours d'affilée", t: p => streakOf(p) >= 7 },
  { id: "s14", name: "Série de 14", desc: "14 jours d'affilée", t: p => streakOf(p) >= 14 },
  { id: "t100", name: "Bavard", desc: "100 échanges", t: p => p.stats.turns >= 100 },
  { id: "rep20", name: "Écho parfait", desc: "20 répétitions réussies", t: p => p.stats.repeats >= 20 },
  { id: "w50", name: "Collectionneur", desc: "50 mots appris", t: p => p.vocab.length >= 50 },
  { id: "m5", name: "Missionnaire", desc: "5 missions du jour", t: p => p.stats.missions >= 5 },
  { id: "perfect", name: "Sans faute", desc: "5 réponses nickel d'affilée", t: (p, c) => c && c.maxStreak >= 5 },
  { id: "scene", name: "Acteur", desc: "Un jeu de rôle réussi", t: p => Object.keys(p.scenesDone || {}).length >= 1 },
  { id: "dubai", name: "Dubaï", desc: "Salon à Dubaï réussi", t: p => (p.scenesDone || {}).fair > 0 },
  { id: "tw5", name: "Langue agile", desc: "5 virelangues réussis", t: p => (p.stats.twisters || 0) >= 5 },
  { id: "clar", name: "Bien articulé", desc: "Clarté de voix moyenne de 80 ou plus sur une séance", t: (p, c) => c && c.clar >= 80 },
  { id: "game", name: "Joueur", desc: "Gagner un jeu avec ton coach", t: p => (p.stats.games || 0) >= 1 },
  { id: "style", name: "Fashion", desc: "Posséder 3 accessoires", t: p => (p.own || []).length >= 3 },
  { id: "lvup", name: "Niveau supérieur", desc: "Passer au niveau CEFR suivant", t: p => Math.floor(p.lv) > Math.floor(p.lv0 || p.lv) }
];

/* ================= stockage ================= */
const LSK = "kiko-v1";
let DB = { profiles: [], active: null, family: {}, settings: { key: "", models: ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "llama-3.3-70b-versatile", "llama-3.1-8b-instant"], gmodels: ["gemini-3-flash-preview", "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.7-flash"], voice: "", rate: 1, hands: true, sound: true, fast: true, live: true } };
function load() {
  try { const x = JSON.parse(localStorage.getItem(LSK) || "null"); if (x) { DB = Object.assign(DB, x); const gm = DB.settings.gmodels; DB.settings = Object.assign({ key: "", models: DB.settings.models, voice: "", rate: 1, hands: true, sound: true, fast: true, live: true }, x.settings || {}); DB.settings.gmodels = gm; } } catch (e) {}
}
function save() { try { localStorage.setItem(LSK, JSON.stringify(DB)); } catch (e) {} }
let P = null;
const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const weekKey = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(x); };
function streakOf(p) { const days = new Set(p.hist.map(h => h.d)); let t = dayKey(); if (!days.has(t)) t = addDays(t, -1); let n = 0; while (days.has(t)) { n++; t = addDays(t, -1); } return n; }
const minutesOn = (p, k) => p.hist.filter(h => h.d === k).reduce((a, h) => a + h.min, 0);
const xpLevel = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
const rankOf = xp => RANKS[Math.min(RANKS.length - 1, xpLevel(xp) - 1)];
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function today(p) {
  const k = dayKey();
  if (!p.day || p.day.d !== k) {
    const pool = MISSIONS.filter(m => m.lv <= Math.floor(p.lv) - 1 + 1 && m.lv <= Math.floor(p.lv));
    const m = pool[hash(p.id + k) % pool.length];
    p.day = { d: k, mission: m.id, prog: {}, done: false, xp: 0, goalHit: false };
  }
  return p.day;
}
const missionDef = p => MISSIONS.find(m => m.id === today(p).mission);

function migrate(p) {
  if (!p.coach || p.coach === "kiko") p.coach = "emma";
  if (p.coins == null) p.coins = p.xp || 0; p.own = p.own || []; p.wear = p.wear || {}; p.pron = p.pron || {}; p.stats = p.stats || {};
  ["turns", "repeats", "missions", "twisters", "games"].forEach(k => { p.stats[k] = p.stats[k] || 0; }); return p;
}
function outfit(acc) {
  acc = (acc || []).slice(); if (!P) return acc; const w = P.wear || {};
  const head = acc.some(a => a === "cap" || a === "chef" || a === "headset"), face = acc.includes("glasses"), neck = acc.includes("tie") || (acc.includes("pack") && w.neck === "cape");
  if (w.head && !head) acc.push(w.head); if (w.face && !face) acc.push(w.face); if (w.neck && !neck) acc.push(w.neck); return acc;
}
function clarOf(p) { const a = p.hist.filter(h => h.clar != null).slice(-5); return a.length ? Math.round(a.reduce((x, h) => x + h.clar, 0) / a.length) : null; }
let wakeLock = null;
async function lockScreen(on) { try { if (on && navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen"); else if (wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) {} }

/* ================= utilitaires interface ================= */
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 5200); }
function go(id, mode) {
  document.querySelectorAll(".screen").forEach(s => { s.hidden = s.id !== id; });
  document.body.className = "mode-" + (mode || "home") + (S && S.running && S.audio ? " audio-only" : "") + (S && S.running && S.kind === "twister" ? " kind-twister" : ""); window.scrollTo(0, 0);
}
function wireSeg(sel, cb) { const s = $(sel); s.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; s.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); if (cb) cb(b.dataset.v); }); }
const segVal = sel => $(sel + " [aria-pressed='true']").dataset.v;
function confetti() {
  const box = $("#confetti"), cols = ["#ffd166", "#ff7a59", "#5af0a4", "#7fa8ff", "#ec4899"];
  for (let i = 0; i < 44; i++) { const c = el("i"); c.style.left = Math.random() * 100 + "%"; c.style.background = pick(cols); c.style.animationDelay = Math.random() * 0.6 + "s"; c.style.animationDuration = 1.8 + Math.random() * 1.2 + "s"; box.append(c); setTimeout(() => c.remove(), 3600); }
}
function xpPop(txt) { const d = el("div", "xp-pop", txt); document.body.append(d); setTimeout(() => d.remove(), 1500); }

/* ================= décors ================= */
const BD = {
  free: '<circle cx="80" cy="140" r="60"/><circle cx="330" cy="260" r="90"/><circle cx="200" cy="600" r="120"/>',
  airport: '<rect x="40" y="90" width="320" height="220" rx="36"/><path d="M110 220l150-30 40 6-30 22 22 8-8 10-34-6-36 24-12-4 18-26-70-4z"/><circle cx="90" cy="600" r="70"/><circle cx="150" cy="620" r="55"/>',
  resto: '<path d="M80 0v140M200 0v90M320 0v160" stroke="#fff" stroke-width="3" fill="none"/><circle cx="80" cy="170" r="34"/><circle cx="200" cy="120" r="30"/><circle cx="320" cy="190" r="38"/><rect x="0" y="650" width="400" height="150"/>',
  shop: '<path d="M60 120h280" stroke="#fff" stroke-width="4"/><path d="M90 120l22 40 22-40M190 120l22 40 22-40M290 120l22 40 22-40" fill="none" stroke="#fff" stroke-width="4"/><rect x="40" y="560" width="320" height="200" rx="16"/>',
  school: '<rect x="30" y="80" width="340" height="190" rx="12"/><path d="M60 130h160M60 170h240M60 210h120" stroke="#0f1630" stroke-width="5" opacity=".5"/><rect x="0" y="680" width="400" height="120"/>',
  office: '<path d="M40 90h320M40 130h320M40 170h320M40 210h320M40 250h320" stroke="#fff" stroke-width="10" fill="none"/><rect x="0" y="660" width="400" height="140"/>',
  dubai: '<path d="M0 800V560l30-30v-60l26 20v-70l30 40v-20l24 30v90l30-20v70l36-40v-80l22 24v-60l24 50v160zM236 800V500l24-40 6-190 8 190 24 40v300zM330 800V600l30-30 40 20v210z"/><circle cx="320" cy="130" r="46"/>',
  home: '<rect x="50" y="80" width="300" height="230" rx="20"/><path d="M200 80v230M50 195h300" stroke="#0f1630" stroke-width="6" opacity=".5"/><path d="M330 800c0-90 40-140 40-220-40 40-60 100-40 220zM300 800c-20-80-60-120-100-160 20 70 50 120 100 160z"/>'
};
function setBackdrop(key) { $("#backdrop").innerHTML = '<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" fill="rgba(255,255,255,.07)">' + (BD[key] || BD.free) + "</svg>"; }

/* ================= sons ================= */
let ac = null;
function unlockAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (ac && ac.state === "suspended") ac.resume().catch(() => {});
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
}
function beep(freqs, dur, type, vol) {
  if (!DB.settings.sound || !ac) return; dur = dur || 0.11; let t = ac.currentTime;
  freqs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.1, t + i * dur); g.gain.exponentialRampToValueAtTime(0.0001, t + i * dur + dur * 0.95); o.connect(g); g.connect(ac.destination); o.start(t + i * dur); o.stop(t + i * dur + dur); });
}
const SFX = { ok: () => beep([660, 880]), xp: () => beep([880, 1175], 0.08), bad: () => beep([300], 0.18, "triangle"), win: () => beep([523, 659, 784, 1047], 0.13), tick: () => beep([520], 0.06) };

/* ================= voix de Kiko ================= */
let voices = [], avatar = null, speaking = null;
function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { voices = []; } }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (DB.settings.voice) { const v = voices.find(x => x.name === DB.settings.voice); if (v) return v; }
  const sc = v => (/enhanced|premium/i.test(v.name) ? 4 : 0) + (/en[-_]US/i.test(v.lang) ? 2 : /en[-_]GB/i.test(v.lang) ? 1 : 0) + (/samantha|ava|allison|serena|karen|susan|nicky|zoe|jenny|aria/i.test(v.name) ? 2 : 0) + (v.localService ? 0.5 : 0);
  return voices.slice().sort((a, b) => sc(b) - sc(a))[0] || null;
}
function stopSpeech() { try { speechSynthesis.cancel(); } catch (e) {} if (speaking) { const f = speaking; speaking = null; f(); } }
function speak(text, o) {
  o = o || {};
  return new Promise(res => {
    stopSpeech();
    if (!("speechSynthesis" in window)) { res(); return; }
    const u = new SpeechSynthesisUtterance(text), v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
    const base = DB.settings.rate * (P && P.lv < 2.5 ? 0.92 : 1);
    u.rate = clamp(o.slow ? base * 0.75 : base, 0.5, 1.4); u.pitch = 1.05;
    let done = false, guard = null;
    const fin = () => { if (done) return; done = true; clearTimeout(guard); if (speaking === fin) speaking = null; res(); };
    guard = setTimeout(fin, Math.max(4000, text.length * 95 / u.rate + 2500));
    u.onend = fin; u.onerror = fin;
    u.onboundary = e => { if (avatar) avatar.pulse(); if (o.onWord) o.onWord(e.charIndex); };
    speaking = fin;
    setTimeout(() => { if (!done) { try { speechSynthesis.speak(u); } catch (e) { fin(); } } }, 60);
  });
}

/* ================= écoute ================= */
let sttFail = false, micCtl = null, sttNative = false, lastNativeConf = 0;
const hasSR = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
function pickMime() { for (const m of ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"]) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} } return ""; }
async function recordTurn() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const mime = pickMime(), rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined), chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
  an.fftSize = 1024; src.connect(an); const buf = new Float32Array(an.fftSize);
  const silenceMs = P && P.lv < 2.5 ? 1350 : 900;
  const t0 = performance.now(); let speechAt = 0, lastVoice = 0, noise = 0.006, n = 0, stopped = false, iv = null, resolveStop;
  const finished = new Promise(r => { resolveStop = r; });
  const stop = () => { if (stopped) return; stopped = true; clearInterval(iv); try { if (rec.state !== "inactive") rec.stop(); else resolveStop(); } catch (e) { resolveStop(); } };
  rec.onstop = () => resolveStop();
  iv = setInterval(() => {
    an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    const rms = Math.sqrt(s / buf.length), now = performance.now(); n++;
    if (n <= 8) noise = Math.max(noise * 0.7 + rms * 0.3, 0.003);
    else if (rms > Math.max(Math.min(noise, 0.01) * 3.2, 0.015)) { if (!speechAt) speechAt = now; lastVoice = now; }
    if (speechAt && now - lastVoice > silenceMs) stop(); else if (!speechAt && now - t0 > 9000) stop(); else if (now - t0 > 22000) stop();
  }, 60);
  micCtl = { stop };
  rec.start(250); await finished; clearInterval(iv); micCtl = null;
  stream.getTracks().forEach(t => t.stop()); try { ctx.close(); } catch (e) {}
  return { blob: new Blob(chunks, { type: mime || "audio/webm" }), heard: !!speechAt, mime: rec.mimeType || mime, ms: performance.now() - t0 };
}
async function toWav16k(blob) {
  const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer()), n = Math.max(1, Math.ceil(buf.duration * 16000));
    const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, n, 16000), src = oc.createBufferSource(); src.buffer = buf; src.connect(oc.destination); src.start();
    const out = (await oc.startRendering()).getChannelData(0), ab = new ArrayBuffer(44 + out.length * 2), v = new DataView(ab);
    const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + out.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, out.length * 2, true);
    for (let i = 0; i < out.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, out[i])) * 32767, true);
    return new Blob([ab], { type: "audio/wav" });
  } finally { try { ctx.close(); } catch (e) {} }
}
function blobB64(blob) { return new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1] || ""); f.onerror = rej; f.readAsDataURL(blob); }); }
async function transcribeGem(rr, lang) {
  let blob = rr.blob, mime = /mp4|m4a/.test(rr.mime) ? "audio/mp4" : /ogg/.test(rr.mime) ? "audio/ogg" : "audio/webm";
  try { blob = await toWav16k(rr.blob); mime = "audio/wav"; } catch (e) {}
  const data = await blobB64(blob);
  const prompt = "Transcribe this short audio exactly as spoken, in " + (lang === "fr" ? "French" : "English") + ". The speaker is a French learner of English: write exactly the words said, including grammar mistakes, and do not correct, translate or add anything. If there is no clear speech, return an empty text. Also rate from 0 to 100 how clear and easy to understand the pronunciation is. Return ONLY JSON: {\"text\":\"\",\"clarity\":0}";
  let last = null; const D = dl();
  for (const m of modelOrder()) {
    try {
      late(D); const r = await gem(m, "generateContent", { contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: mime, data } }] }], generationConfig: { temperature: 0, maxOutputTokens: 300, responseMimeType: "application/json" } });
      const o = parseJSON(gemText(await stall(r.json(), 8000))); if (!o) { last = { code: "badjson" }; continue; }
      let c = Number(o.clarity); S && (S.lastClar = isFinite(c) && c > 0 ? Math.round(clamp(c, 0, 100)) : null);
      return String(o.text || "").trim();
    } catch (e) { last = e; if (e.code === 401 || e.code === "nokey" || e.code === "net") throw e; }
  }
  throw last || { code: "unknown" };
}
async function transcribe(rr, lang) {
  if (provider() === "gem") { let t = await transcribeGem(rr, lang); if (/^(thanks? for watching|thank you\.?|you|bye\.?)$/i.test(t) && rr.ms < 2500) t = ""; return t; }
  const ext = /mp4|m4a/.test(rr.mime) ? "m4a" : /ogg/.test(rr.mime) ? "ogg" : "webm";
  const fd = new FormData(); fd.append("file", rr.blob, "speech." + ext); fd.append("model", "whisper-large-v3-turbo");
  fd.append("language", lang); fd.append("temperature", "0"); fd.append("response_format", "verbose_json");
  const r = await groq("/audio/transcriptions", { method: "POST", body: fd }), j = await r.json();
  let t = (j.text || "").trim(), clar = null;
  if (Array.isArray(j.segments) && j.segments.length) {
    let tw = 0, sm = 0; j.segments.forEach(g => { const d = Math.max(0.2, (g.end || 0) - (g.start || 0)); if (typeof g.avg_logprob === "number" && (g.no_speech_prob == null || g.no_speech_prob < 0.6)) { tw += d; sm += g.avg_logprob * d; } });
    if (tw > 0) clar = Math.round(clamp((sm / tw + 0.8) / 0.7, 0, 1) * 100);
  }
  if (S) S.lastClar = clar;
  if (/^(thanks? for watching|thank you\.?|you|bye\.?)$/i.test(t) && rr.ms < 2500) t = "";
  return t;
}
function nativeRecognize(lang) {
  return new Promise((res, rej) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { rej({ code: "nosr" }); return; }
    const r = new SR(); r.lang = lang === "fr" ? "fr-FR" : "en-US"; r.interimResults = false; r.maxAlternatives = 1; let out = "";
    r.onresult = e => { out = e.results[0][0].transcript; lastNativeConf = e.results[0][0].confidence || 0; }; r.onend = () => { micCtl = null; res(out); }; r.onerror = e => { micCtl = null; if (e.error === "no-speech") res(""); else rej({ code: e.error }); };
    micCtl = { stop: () => { try { r.stop(); } catch (x) {} } }; try { r.start(); } catch (e) { rej(e); }
  });
}
async function hearTurn(lang) {
  setUI("listening"); if (!sttNative && DB.settings.fast !== false && hasSR() && !sttFail) sttNative = true;
  try {
    S.discard = false; S.lastClar = null; if (S.audio) SFX.tick();
    if (sttNative) { lastNativeConf = 0; const nt = (await nativeRecognize(lang)).trim(); if (S.discard) { S.discard = false; return ""; } S.lastClar = lastNativeConf > 0 ? Math.round(lastNativeConf * 100) : null; return nt; }
    const rr = await recordTurn();
    if (S.discard) { S.discard = false; return ""; }
    if (!rr.heard || rr.ms < 700) return "";
    setUI("thinking");
    return await transcribe(rr, lang);
  } catch (e) {
    if (sttNative && e && (e.code === "nosr" || e.code === "service-not-allowed" || e.code === "network" || e.code === "language-not-supported")) { sttNative = false; sttFail = true; toast("Reconnaissance rapide indisponible, je passe sur Google."); return ""; }
    if (e && (e.name === "NotAllowedError" || e.name === "SecurityError" || e.code === "not-allowed")) throw { code: "mic" };
    if (e && e.name === "NotFoundError") throw { code: "nomic" };
    if (e && (e.code === 429 || e.code === "nokey") && !sttNative) { sttNative = true; toast("Quota de reconnaissance atteint. Je passe sur la reconnaissance du téléphone."); return ""; }
    throw e;
  }
}

/* ================= cerveau (Gemini ou Groq, selon la clé) ================= */
const provider = () => /^gsk_/.test(DB.settings.key) ? "groq" : "gem";
async function groq(path, init) {
  const key = DB.settings.key; if (!key) throw { code: "nokey" };
  let r; try { r = await fetch("https://api.groq.com/openai/v1" + path, Object.assign({}, init, { headers: Object.assign({}, init.headers || {}, { Authorization: "Bearer " + key }) })); }
  catch (e) { throw { code: "net" }; }
  if (!r.ok) { let m = ""; try { m = (await r.text()).slice(0, 200); } catch (e) {} throw { code: r.status, msg: m }; }
  return r;
}
async function gem(model, method, body) {
  const key = DB.settings.key; if (!key) throw { code: "nokey" };
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), /stream/i.test(method) ? 3500 : 6000); let r;
  try { r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":" + method + (/stream/i.test(method) ? "?alt=sse" : ""), { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: ac.signal }); }
  catch (e) { if (e && e.name === "AbortError") { cool[model] = Date.now() + 30000; throw { code: "timeout" }; } throw { code: "net" }; }
  finally { clearTimeout(tm); }
  if (!r.ok) { if ([429, 500, 503, 404].includes(r.status)) cool[model] = Date.now() + (r.status === 404 ? 3600000 : 30000); let m = ""; try { m = (await r.text()).slice(0, 300); } catch (e) {} throw { code: /API key not valid|API_KEY_INVALID/i.test(m) ? 401 : r.status, msg: m }; }
  return r;
}
function gemText(j) { const p = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts; return p ? p.filter(x => x.text && !x.thought).map(x => x.text).join("") : ""; }
function toGemBody(messages, o, variant) {
  const sys = messages.filter(m => m.role === "system").map(m => m.content).join("\n"), contents = [];
  messages.filter(m => m.role !== "system").forEach(m => { const role = m.role === "assistant" ? "model" : "user", last = contents[contents.length - 1]; if (last && last.role === role) last.parts[0].text += "\n" + m.content; else contents.push({ role, parts: [{ text: m.content }] }); });
  const gc = { temperature: o.temp == null ? 0.7 : o.temp, maxOutputTokens: o.max || 900, responseMimeType: "application/json" };
  if (variant === 0) gc.thinkingConfig = { thinkingLevel: "low" };
  return { systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: gc };
}
function parseJSON(t) { if (!t) return null; const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a < 0 || b <= a) return null; try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; } }
let goodModel = null; const cool = {};
const dl = () => Date.now() + 16000, late = d => { if (Date.now() > d) throw { code: "timeout" }; };
const stall = (p, ms) => Promise.race([p, new Promise((_, rj) => setTimeout(() => rj({ code: "timeout" }), ms))]);
function modelOrder() { let list = (provider() === "gem" ? DB.settings.gmodels : DB.settings.models).slice(); if (goodModel && list.includes(goodModel)) list = [goodModel].concat(list.filter(m => m !== goodModel)); if (provider() !== "gem") return list; const ok = list.filter(m => !(cool[m] > Date.now())); return (ok.length ? ok : list).concat(list); }
function llmFetch(m, messages, o, stream, variant) {
  if (provider() === "gem") return gem(m, stream ? "streamGenerateContent" : "generateContent", toGemBody(messages, o, variant));
  const body = { model: m, messages, temperature: o.temp == null ? 0.7 : o.temp, max_tokens: o.max || 900 };
  if (stream) body.stream = true; if (variant === 0) body.response_format = { type: "json_object" }; if (/gpt-oss/.test(m)) body.reasoning_effort = "low";
  return groq("/chat/completions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}
async function chatJSON(messages, o) {
  o = o || {}; let last = null; const D = dl();
  for (const m of modelOrder()) {
    for (const variant of [0, 1]) {
      try {
        late(D); const r = await llmFetch(m, messages, o, false, variant), j = await stall(r.json(), 8000);
        const obj = parseJSON(provider() === "gem" ? gemText(j) : j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content);
        if (obj) { goodModel = m; return obj; }
        last = { code: "badjson" };
      } catch (e) { last = e; if (e.code === 401 || e.code === "nokey" || e.code === "net") throw e; if (e.code !== 400) break; }
    }
  }
  throw last || { code: "unknown" };
}
async function chatStream(messages, o, onProg) {
  o = Object.assign({ max: 700 }, o || {}); let last = null; const D = dl();
  for (const m of modelOrder()) {
    for (const variant of [0, 1]) {
      try {
        late(D); const r = await llmFetch(m, messages, o, true, variant);
        if (!r.body || !r.body.getReader) throw { code: "nostream" };
        const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "", acc = "";
        for (;;) {
          const x = await stall(rd.read(), 7000); if (x.done) break;
          buf += dec.decode(x.value, { stream: true }); const lines = buf.split("\n"); buf = lines.pop();
          for (const ln of lines) {
            const t = ln.trim(); if (!t.startsWith("data:")) continue; const d = t.slice(5).trim(); if (d === "[DONE]") continue;
            try { const j = JSON.parse(d), c = j.candidates ? gemText(j) : j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (c) { acc += c; if (onProg) onProg(acc); } } catch (e) {}
          }
        }
        const obj = parseJSON(acc); if (obj) { goodModel = m; return obj; }
        last = { code: "badjson" };
      } catch (e) { last = e; if (e.code === 401 || e.code === "nokey" || e.code === "net" || e.code === "nostream") throw e; if (e.code !== 400) break; }
    }
  }
  throw last || { code: "unknown" };
}
function errDetail(e) { const m = (e && e.msg) || ""; const r = m.match(/"(?:reason|status)"\s*:\s*"([A-Z_]+)"/); return " [" + (e && e.code) + (r ? " " + r[1] : "") + "]"; }
function errText(e) {
  const c = e && e.code;
  if (c === "nokey" || c === 401) return "La clé est absente ou refusée" + errDetail(e) + ". Ouvre Réglages et touche « Tester ma clé ».";
  if (c === 429) return "Quota gratuit atteint pour le moment. Réessaie dans quelques minutes ou demain.";
  if (c === 503 || c === 500 || c === "timeout") return "Google est très sollicité en ce moment. Réessaie dans quelques secondes.";
  if (c === "net") return "Pas de connexion. Vérifie le réseau.";
  if (c === "mic") return "Le micro est refusé. Autorise-le dans les réglages du navigateur, ou utilise « Écrire ».";
  if (c === "nomic") return "Aucun micro trouvé. Utilise « Écrire ».";
  return "Ton coach n'a pas pu répondre. Réessaie.";
}

/* ================= séance ================= */
let S = null;
const ST = { listening: "Je t'écoute. Touche le micro pour envoyer.", thinking: "Ton coach réfléchit…", speaking: "Ton coach parle. Touche le micro pour répondre.", waiting: "Touche le micro pour parler." };
function setUI(state) {
  if (!S) return; S.state = state;
  $("#x-mic").dataset.state = state; $("#x-status").textContent = ST[state] || "";
  avatar.setMode(state === "waiting" ? "idle" : state);
}
function sysPrompt() {
  const p = P, sc = S.scene, n = p.lv, rule = RULES[Math.floor(clamp(n, 1, 6.99)) - 1];
  const weak = Object.entries(p.weak || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(", ") || "none known yet";
  const known = p.vocab.slice(-8).map(w => w.en).join(", ") || "none yet";
  const pron = Object.entries(p.pron || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(", ");
  const mem = (p.mem && p.mem.length ? "What you remember about the learner: " + p.mem.join("; ") + "." : "") + (p.last ? " Last session (" + p.last.d + "): " + p.last.sum : "");
  const mode = sc.goals.length
    ? "Role-play: you play " + sc.role + " Stay in character and keep it realistic. Hidden mission goals (0-based): " + sc.goals.map((g, i) => i + ") " + g).join("; ") + ". Put a goal's index in goals_done when the learner has clearly achieved it. When all goals are done, say a short natural closing line and set scene_over to true."
    : "Free conversation. Topic: " + (S.topic || "whatever the learner likes") + ". If no topic is set, pick one from the learner's interests or ask what they want to talk about.";
  const ci = avatar.info(); return `You are ${ci.name}, a cheerful, encouraging human-like English coach (never say you are a robot or an AI unless asked) who helps a French speaker practise spoken English. Everything you write is read aloud, so use short natural spoken sentences, with no emojis, no markdown and no lists.
Learner: ${p.name}, ${p.age} years old. Level ${lvName(n)} (${n.toFixed(1)} on a 1 to 6 scale). Likes: ${p.interests || "unknown"}. Recurring difficulties: ${weak}. Words taught recently (reuse one if natural): ${known}.${pron ? " Words they struggle to pronounce (use one naturally and invite them to say it): " + pron + "." : ""}
${mem}${S.audio ? "\nAudio-only mode: the learner is not looking at the screen. Use one short sentence plus one question, and say any correction naturally." : ""}
Mode: ${mode}
Level rules for your own speech: ${rule}
The learner's words come from speech recognition: ignore capital letters and punctuation. If the message looks like noise, say you did not catch it and ask again.
Correction policy: correct only real mistakes that matter at this level, at most one per turn, the most useful. If the sentence is understandable and natural enough, do not correct. When you correct, "better" is the full corrected natural sentence and "why" is one sentence in ${p.fr ? "French" : "very simple English"}.
Your reply is at most 2 short sentences, then ONE question or a clear prompt, unless the scene is over. If the learner speaks French, help briefly in English and invite them to try.
${p.age < 18 ? "The learner is a minor: keep everything age-appropriate and never ask for personal data such as address, school name, phone number or full name." : "The learner is an adult: friendly and respectful tone."}
Return ONLY a JSON object: {"reaction":"2 to 5 word reaction","correction":null or {"said":"","better":"","why":""},"reply":"","reply_fr":"French translation of reply","mood":"happy|neutral|surprised|encouraging","tags":["subset of: past, future, question, opinion, new_word, because, polite"],"new_words":[{"en":"","fr":""}],"goals_done":[],"scene_over":false}`;
}
function buildMsgs(userText) {
  const m = [{ role: "system", content: sysPrompt() }].concat(S.hist.slice(-10));
  m.push({ role: "user", content: userText }); return m;
}
function renderSubs(text, live) {
  const box = $("#x-subs"); box.replaceChildren(); box.classList.add("live"); S.words = [];
  const re = /\S+/g; let m, last = 0;
  while ((m = re.exec(text))) { const w = el("span", "w", m[0]); S.words.push({ s: m.index, e: m.index + m[0].length, node: w }); box.append(w, document.createTextNode(" ")); last = re.lastIndex; }
}
function hiliteWord(ci) {
  const box = $("#x-subs"); box.classList.remove("live");
  S.words.forEach(w => w.node.classList.toggle("on", w.s <= ci && ci < w.e + 1 || w.e <= ci));
}
async function coachSay(text, o) {
  o = o || {}; const me = S; if (!me || !me.running) return;
  if (o.fr != null) { me.lastFr = o.fr; $("#x-fr").textContent = o.fr; }
  if (!o.keepLast) me.lastCoach = text;
  renderSubs(text);
  if (o.mood) avatar.react(o.mood === "surprised" ? "wow" : o.mood === "encouraging" ? "oops" : "happy");
  setUI("speaking"); await speak(text, { slow: o.slow, onWord: ci => hiliteWord(ci) });
  if (S === me) { $("#x-subs").classList.add("live"); if (me.running && me.state === "speaking") setUI(DB.settings.hands ? "listening" : "waiting"); }
}
function gainXP(n) { if (!n) return; P.xp += n; P.coins = (P.coins || 0) + n; S.xp += n; today(P).xp += n; $("#x-xp").textContent = S.xp; xpPop("+" + n + " XP"); SFX.xp(); }
function addTag(tag, k) {
  const d = today(P), m = missionDef(P); d.prog[tag] = (d.prog[tag] || 0) + (k || 1);
  if (!d.done && m.tag === tag && d.prog[tag] >= m.n) { d.done = true; P.stats.missions++; gainXP(50); SFX.win(); confetti(); avatar.react("celebrate"); toast("Mission du jour réussie : " + m.fr); }
}
function showGoals() {
  const g = $("#x-goals"); g.replaceChildren();
  S.scene.goals.forEach((t, i) => { const c = el("span", "goal" + (S.goalsDone.has(i) ? " on" : ""), (S.goalsDone.has(i) ? "✓ " : "") + t); g.append(c); });
}
function showFix(fix, kind) {
  const f = $("#x-fix"); f.replaceChildren(); f.className = "fix" + (kind === "good" ? " good" : "");
  if (!fix) { f.hidden = true; return; }
  f.hidden = false;
  if (kind === "good") { f.append(el("div", "", fix)); return; }
  f.append(el("div", "why", fix.label || "Dis-le plutôt comme ça")); const d = el("div"); d.append(el("span", "say", fix.better)); f.append(d);
  if (fix.why) f.append(el("div", "why", fix.why));
}
function showHeard(t) {
  const h = $("#x-heard"); h.textContent = "« " + t + " »";
  if (S && S.lastClar != null) { S.clar.push(S.lastClar); h.append(" ", el("span", "clar " + (S.lastClar >= 75 ? "hi" : S.lastClar >= 50 ? "mid" : "lo"), "clarté " + S.lastClar)); }
}
function trackPron(words) {
  words.forEach(w => { P.pron[w] = (P.pron[w] || 0) + 1; S.missed[w] = (S.missed[w] || 0) + 1; });
  const k = Object.keys(P.pron); if (k.length > 25) k.sort((a, b) => P.pron[a] - P.pron[b]).slice(0, k.length - 25).forEach(x => delete P.pron[x]);
}
function addMissed(words) {
  const f = $("#x-fix"); if (!words.length || f.hidden) return; const m = el("div", "miss"); m.append("À bien prononcer : ");
  words.slice(0, 3).forEach(w => m.append(el("b", "", w), " ")); f.append(m);
}
function missedWords(target, said) { const s = new Set(norm(said)), seen = new Set(); return norm(target).filter(w => { if (s.has(w) || seen.has(w) || w.length < 3) return false; seen.add(w); return true; }); }
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
function matchScore(target, said) { const t = norm(target), sset = new Set(norm(said)); if (!t.length) return 1; return t.filter(w => sset.has(w)).length / t.length; }
const PRAISE = ["Perfect!", "Much better!", "Yes! That's it!", "Great job!", "Exactly!"];

async function nextUserText() {
  const me = S;
  if (me.inputMode === "type") { setUI("waiting"); $("#x-status").textContent = "Écris ta réponse en anglais."; await new Promise(r => { me.wake = r; }); const t = me.typed || ""; me.typed = null; return t; }
  if ((!DB.settings.hands && !me.audio) || me.forceWait) {
    setUI("waiting"); await new Promise(r => { me.wake = r; }); me.forceWait = false;
    if (me.typed) { const t = me.typed; me.typed = null; return t; }
    if (me.interrupted) return "";
  }
  if (!me.running) return "";
  const help = me.help; me.help = false; me.lastHelp = help;
  if (help) $("#x-status").textContent = "Dis ta phrase en français, ton coach la traduit.";
  const t = await hearTurn(help ? "fr" : "en");
  if (me.typed) { const x = me.typed; me.typed = null; me.lastHelp = false; return x; }
  return t;
}

async function repeatDrill(better) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!S || !S.running) return false;
    const said = await nextUserText(); if (!S || !S.running) return false;
    if (S.interrupted) return false;
    if (!said) { if (attempt === 0) await coachSay("Take your time. Try again.", { keepLast: true }); continue; }
    showHeard(said);
    if (matchScore(better, said) >= 0.8) {
      SFX.ok(); avatar.react("happy"); showFix("Bien dit !", "good"); gainXP(15); addTag("repeat"); P.stats.repeats++; S.repeatsOk++;
      await coachSay(pick(PRAISE), { keepLast: true }); showFix(null); return true;
    }
    SFX.bad(); avatar.react("oops");
    const miss = missedWords(better, said); trackPron(miss); addMissed(miss);
    if (attempt === 0) await coachSay("Almost!" + (miss.length ? " Careful with " + miss.slice(0, 2).join(" and ") + "." : "") + " Listen again. " + better, { slow: true, keepLast: true });
  }
  await coachSay("No worries, let's keep going.", { keepLast: true }); showFix(null); return false;
}

const FILLERS = ["Mm-hm.", "Okay.", "I see.", "Right.", "Got it."];
function safeStr(t) { t = t.replace(/\\(u[0-9a-fA-F]{0,3})?$/, ""); try { return JSON.parse('"' + t + '"'); } catch (e) { return t.replace(/\\"/g, '"'); } }
function makeStreamer(me) {
  let full = "", started = false, q = me.fillerP || Promise.resolve();
  return {
    add(text) {
      text = (text || "").trim(); if (!text) return; full = full ? full + " " + text : text;
      if (S === me && me.running) { renderSubs(full); if (!started) { started = true; setUI("speaking"); } }
      q = q.then(() => { if (S !== me || !me.running || me.cut) return; return speak(text); });
    },
    done() { return q; }, get text() { return full; }
  };
}
async function handleTurn(text) {
  const me = S; me.turns++; addTag("turn"); P.stats.turns++; me.cut = false;
  showHeard(text); showFix(null); setUI("thinking");
  me.fillerP = Math.random() < 0.85 ? speak(pick(FILLERS)) : null;
  const st = { mode: null, spoken: 0, sm: null, reaction: "" };
  const onProg = acc => {
    if (S !== me || !me.running) return;
    if (!st.mode) {
      const ri = acc.indexOf('"reply"'); if (ri < 0) return; const before = acc.slice(0, ri);
      if (/"correction"\s*:\s*null/.test(before)) st.mode = "plain"; else if (/"correction"\s*:\s*\{/.test(before)) st.mode = "corr"; else return;
    }
    if (st.mode !== "plain") return;
    if (!st.sm) { st.sm = makeStreamer(me); const rm = acc.match(/"reaction"\s*:\s*"((?:[^"\\]|\\.)*)"/); st.reaction = rm ? safeStr(rm[1]) : ""; if (st.reaction) st.sm.add(st.reaction); }
    const m = acc.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)/); if (!m) return;
    const rest = safeStr(m[1]).slice(st.spoken); let end = -1, x; const re = /[.!?]\s/g;
    while ((x = re.exec(rest))) end = x.index + 1;
    if (end > 0) { st.sm.add(rest.slice(0, end)); st.spoken += end; }
  };
  let r = null;
  try { r = await chatStream(buildMsgs("Learner said: " + text), { max: 700 }, onProg); }
  catch (e) {
    if (e.code === "nostream" || e.code === "badjson") { try { r = await chatJSON(buildMsgs("Learner said: " + text)); } catch (e2) { e = e2; } }
    if (!r) { stopSpeech(); me.turns--; P.stats.turns--; toast(errText(e)); if (e.code === "nokey" || e.code === 401) { await endSession(true); } return; }
  }
  if (S !== me || !me.running) return;
  me.hist.push({ role: "user", content: "Learner said: " + text });
  me.hist.push({ role: "assistant", content: JSON.stringify({ reaction: r.reaction || "", reply: r.reply || "" }) });
  (r.tags || []).forEach(t => { if (/^(past|future|question|opinion|new_word|because|polite)$/.test(t)) addTag(t); });
  if (norm(text).length > 8) addTag("long");
  (r.new_words || []).slice(0, 3).forEach(w => { if (w && w.en) me.words.push({ en: String(w.en), fr: String(w.fr || "") }); });
  (r.goals_done || []).forEach(i => { if (Number.isInteger(i) && i >= 0 && i < me.scene.goals.length && !me.goalsDone.has(i)) { me.goalsDone.add(i); gainXP(20); SFX.ok(); } });
  showGoals();
  const c = r.correction && r.correction.better ? r.correction : null;
  if (c) {
    if (me.fillerP) await me.fillerP;
    me.errors += 1; me.okStreak = 0; me.hardStreak++; (r.tags_err || []).forEach(t => me.errTags.push(String(t)));
    if (me.hardStreak >= 3) { P.lv = clamp(r1(P.lv - 0.02), 1, 6.9); me.hardStreak = 0; }
    gainXP(6); SFX.bad();
    showFix({ better: c.better, why: c.why });
    await coachSay((r.reaction ? r.reaction + " " : "") + "You can say: " + c.better, { slow: true, mood: "encouraging", keepLast: true });
    if (!me.running) return;
    await repeatDrill(c.better);
    if (!me.running || me.interrupted) return;
    await coachSay(r.reply, { fr: r.reply_fr, mood: r.mood });
  } else {
    me.ok++; me.okStreak++; me.maxStreak = Math.max(me.maxStreak, me.okStreak); me.hardStreak = 0;
    if (me.okStreak >= 3) { P.lv = clamp(r1(P.lv + 0.02), 1, 6.9); }
    gainXP(10); SFX.ok(); avatar.react(r.mood === "surprised" ? "wow" : "happy");
    if (st.sm) {
      st.sm.add((r.reply || "").slice(st.spoken)); me.lastCoach = (st.reaction ? st.reaction + " " : "") + (r.reply || ""); me.lastFr = r.reply_fr || ""; $("#x-fr").textContent = me.lastFr;
      await st.sm.done(); me.cut = false;
      if (S === me && me.running && me.state === "speaking") setUI(DB.settings.hands ? "listening" : "waiting");
    } else {
      if (me.fillerP) await me.fillerP;
      await coachSay((r.reaction ? r.reaction + " " : "") + (r.reply || ""), { fr: r.reply_fr, mood: r.mood });
    }
  }
  if (S !== me || !me.running) return;
  const secs = (Date.now() - me.t0) / 1000;
  if (!today(P).goalHit && secs >= P.goal * 60) { today(P).goalHit = true; gainXP(20); confetti(); SFX.win(); avatar.react("celebrate"); toast("Objectif du jour atteint. Tu peux continuer ou terminer."); }
  if (r.scene_over || (me.scene.goals.length && me.goalsDone.size >= me.scene.goals.length)) { me.sceneWon = true; await sleep(700); endSession(false); }
}

async function handleHelp(fr) {
  const me = S; $("#x-heard").textContent = "« " + fr + " »"; setUI("thinking");
  try {
    const r = await chatJSON([{ role: "system", content: 'You translate what a French-speaking learner wants to say into natural spoken English suited to level ' + lvName(P.lv) + '. Return ONLY JSON: {"en":"the sentence to say","note_fr":"one short tip in French"}.' }, { role: "user", content: fr }], { max: 300, temp: 0.3 });
    if (S !== me || !me.running || !r.en) return;
    showFix({ label: "Tu peux dire", better: r.en, why: r.note_fr }); gainXP(4);
    await coachSay("You can say: " + r.en, { slow: true, keepLast: true });
    if (!me.running) return;
    if (await repeatDrill(r.en)) await coachSay("Now, go on!", { keepLast: true });
  } catch (e) { toast(errText(e)); }
}

function voiceCmd(text) {
  const t = norm(text).join(" "); if (!t || t.split(" ").length > 4) return null;
  if (/^(stop|stop session|end|end session|finish|finish session|quit|that's all|that s all)$/.test(t)) return "end";
  if (/^(repeat|repeat that|repeat please|again|say it again|say that again)$/.test(t)) return "repeat";
  if (/^(slower|slow down|more slowly|speak slowly|slowly)$/.test(t)) return "slow";
  if (/^(help|help me|i need help)$/.test(t)) return "help"; return null;
}
async function twisterLoop(me) {
  const lvl = Math.floor(P.lv); let pool = TWISTERS.filter(x => Math.abs(x.lv - lvl) <= 1); if (pool.length < 3) pool = TWISTERS.slice();
  const list = pool.sort(() => Math.random() - 0.5).slice(0, 3);
  avatar.react("happy"); await coachSay("Let's warm up with tongue twisters! Listen, then repeat.", { keepLast: true });
  for (const tw of list) {
    if (!me.running) return; showFix({ label: "Répète sans te tromper", better: tw.t }); $("#x-heard").textContent = "";
    await coachSay(tw.t, { slow: true });
    let best = 0, empties = 0;
    for (let a = 0; a < 3 && me.running; a++) {
      if (me.replay) { const r = me.replay; me.replay = null; me.interrupted = false; await coachSay(tw.t, { slow: r.slow, keepLast: true }); a--; continue; }
      let said = ""; try { said = await nextUserText(); } catch (e) { toast(errText(e)); me.inputMode = "type"; $("#x-form").hidden = false; a--; continue; }
      if (!me.running) return; if (me.interrupted) { me.interrupted = false; a--; continue; }
      if (!said) { if (++empties >= 3) break; a--; continue; }
      me.turns++; showHeard(said); const sc = matchScore(tw.t, said); best = Math.max(best, sc);
      if (sc >= 0.8) { const stars = 3 - a; me.stars += stars; me.okTw++; P.stats.twisters++; P.stats.repeats++; addTag("repeat"); gainXP(8 * stars); SFX.ok(); avatar.react("happy"); await coachSay(pick(PRAISE), { keepLast: true }); break; }
      const miss = missedWords(tw.t, said); trackPron(miss); addMissed(miss); SFX.bad(); avatar.react("oops");
      if (a < 2) { await coachSay("Almost!" + (miss.length ? " Careful with " + miss.slice(0, 2).join(" and ") + "." : "") + " Listen again.", { keepLast: true }); await coachSay(tw.t, { slow: true }); }
    }
    me.twBest.push(best);
  }
  showFix(null); if (me.running) endSession(false);
}

async function loop() {
  const me = S;
  while (S === me && me.running) {
    if (me.replay) { const r = me.replay; me.replay = null; me.interrupted = false; if (me.lastCoach) await coachSay(me.lastCoach, { slow: r.slow, keepLast: true }); continue; }
    let text;
    try { text = await nextUserText(); } catch (e) { toast(errText(e)); me.inputMode = "type"; $("#x-form").hidden = false; continue; }
    if (S !== me || !me.running) break;
    if (me.interrupted) { me.interrupted = false; continue; }
    if (!text) {
      me.silent++; if (me.silent === 2 && !me.lastHelp) await coachSay("Take your time. You can tap the help button if you are stuck.", { keepLast: true });
      if (me.silent >= 4) { me.forceWait = true; me.silent = 0; } continue;
    }
    me.silent = 0;
    const cmd = me.lastHelp ? null : voiceCmd(text);
    if (cmd) {
      if (cmd === "end") { await endSession(false); break; }
      if (cmd === "repeat" || cmd === "slow") { if (me.lastCoach) await coachSay(me.lastCoach, { slow: cmd === "slow", keepLast: true }); continue; }
      if (cmd === "help") { me.help = true; await coachSay("Say it in French, I will help.", { keepLast: true }); continue; }
    }
    if (me.lastHelp) { me.lastHelp = false; await handleHelp(text); } else await handleTurn(text);
  }
}

/* ================= conversation fluide (Gemini Live) ================= */
const LIVE_WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=";
const LIVE_MODELS = ["gemini-3.8-live", "gemini-3.1-flash-live-preview", "gemini-2.5-flash-native-audio-latest"];
function liveSys() {
  const sc = S.scene;
  const p = P, n = p.lv, rule = RULES[Math.floor(clamp(n, 1, 6.99)) - 1];
  const weak = Object.entries(p.weak || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(", ") || "none known yet";
  const mem = (p.mem && p.mem.length ? "What you remember about the learner: " + p.mem.join("; ") + "." : "") + (p.last ? " Last session (" + p.last.d + "): " + p.last.sum : "");
  const ci = avatar.info();
  return `You are ${ci.name}, a warm, funny, encouraging ${ci.human ? "human-like English coach (never say you are a robot or an AI unless asked)" : "robot friend"} who helps a French speaker practise spoken English. This is a LIVE voice conversation, like a phone call with a friend, not a lesson.
Learner: ${p.name}, ${p.age} years old. Level ${lvName(n)} (${n.toFixed(1)} on a 1 to 6 scale). Likes: ${p.interests || "unknown"}. Recurring difficulties: ${weak}. ${mem}
Style: react naturally and briefly ("Oh nice!", "Really?", "Haha, same here"), then say at most two short sentences and usually end with a simple question. Never lecture, never use lists or long explanations. Speak only English, at a pace and with words that fit the level. Level rules for your own speech: ${rule}
Corrections: never break the flow. When the learner makes a mistake, first answer what they meant, using the correct form naturally in your own sentence. About every third turn, when a mistake really matters, add a very short tip like "Small tip: you can say, ..." and then continue the conversation. Do not correct tiny slips.
If the learner is silent, hesitates or says they are stuck, help with an easier question or offer a few words to start. If they speak French, say it in English very simply and invite them to try.
${sc.goals && sc.goals.length ? "Mode: role-play. You play " + sc.role + " Stay in character and keep it realistic, and keep correcting gently as described. Hidden mission goals (0-based): " + sc.goals.map((g, i) => i + ") " + g).join("; ") + ". Whenever the learner clearly achieves a goal, call the function goal_done with its index (call it once per goal). When all goals are done, say a short natural closing line and then call the function scene_over." : "Mode: free conversation. Topic: " + (S.topic || "whatever the learner likes") + ". Pick a topic from the learner's interests if none is set."}
${p.age < 18 ? "The learner is a minor: keep everything age-appropriate and never ask for personal data such as address, school name, phone number or full name." : "The learner is an adult: friendly and respectful tone."}`;
}
async function liveLoop(me) {
  const key = DB.settings.key;
  if (!key || provider() !== "gem") { toast("La conversation fluide demande une clé Gemini."); endSession(true); return; }
  document.body.classList.add("live-mode");
  let pendingEnd = false, ctx, stream, ws = null, proc = null, src = null, muted = false, nextT = 0, srcs = [], coachTx = "", userTx = "", closed = false;
  const status = on => { if (S !== me || !me.running) return; $("#x-status").textContent = muted ? "Micro coupé. Touche le micro pour reprendre." : on ? "Ton coach parle. Tu peux l'interrompre." : "Parle naturellement, ton coach t'écoute."; };
  const setSpeaking = on => { if (S !== me || !me.running) return; setUI(on ? "speaking" : "listening"); status(on); };
  const flush = () => { srcs.forEach(s => { s.onended = null; try { s.stop(); } catch (e) {} }); srcs = []; nextT = 0; setSpeaking(false); };
  me.liveStop = () => { closed = true; try { if (ws) { ws.onclose = null; ws.close(); } } catch (e) {} try { if (proc) proc.disconnect(); if (src) src.disconnect(); } catch (e) {} try { if (stream) stream.getTracks().forEach(t => t.stop()); } catch (e) {} try { if (ctx) ctx.close(); } catch (e) {} srcs = []; document.body.classList.remove("live-mode"); };
  me.liveMute = () => { muted = !muted; $("#x-mic").classList.toggle("muted", muted); status(srcs.length > 0); };
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.resume) await ctx.resume();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  } catch (e) { me.liveStop(); toast(errText({ code: e && e.name === "NotFoundError" ? "nomic" : "mic" })); if (S === me) endSession(true); return; }
  const an = ctx.createAnalyser(); an.fftSize = 512; an.connect(ctx.destination); const lvBuf = new Uint8Array(an.fftSize);
  const lvTimer = setInterval(() => { if (closed) { clearInterval(lvTimer); return; } an.getByteTimeDomainData(lvBuf); let sm = 0; for (let i = 0; i < lvBuf.length; i++) { const x = (lvBuf[i] - 128) / 128; sm += x * x; } avatar.setLevel(Math.min(1, Math.sqrt(sm / lvBuf.length) * 5)); }, 50);
  const play = b64 => {
    const bin = atob(b64), n = bin.length >> 1, buf = ctx.createBuffer(1, n, 24000), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; ch[i] = v / 32768; }
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(an); 
    const t = Math.max(ctx.currentTime + 0.02, nextT); s.start(t); nextT = t + buf.duration; srcs.push(s);
    s.onended = () => { srcs = srcs.filter(x => x !== s); if (!srcs.length) { setSpeaking(false); if (pendingEnd) setTimeout(() => { if (S === me && me.running) endSession(false); }, 1200); } };
    if (srcs.length === 1) setSpeaking(true);
  };
  const commit = () => {
    const u = userTx.trim(), c = coachTx.trim(); userTx = ""; coachTx = "";
    if (!u || !c || S !== me || !me.running) return;
    me.turns++; addTag("turn"); P.stats.turns++; me.ok++; if (norm(u).length > 8) addTag("long"); gainXP(10); SFX.ok();
    me.hist.push({ role: "user", content: "Learner said: " + u }); me.hist.push({ role: "assistant", content: JSON.stringify({ reaction: "", reply: c }) }); me.lastCoach = c;
    const secs = (Date.now() - me.t0) / 1000;
    if (!today(P).goalHit && secs >= P.goal * 60) { today(P).goalHit = true; gainXP(20); confetti(); SFX.win(); toast("Objectif du jour atteint. Tu peux continuer ou terminer."); }
  };
  const onMsg = async e => {
    if (closed) return; let d = e.data; if (d instanceof Blob) d = await d.text(); let j; try { j = JSON.parse(d); } catch (x) { return; }
    if (j.goAway) { toast("La séance Live arrive à sa limite. Termine pour voir ton bilan."); return; }
    if (j.toolCall && S === me && me.running) {
      const fr = (j.toolCall.functionCalls || []).map(f => {
        if (f.name === "goal_done") { const i = Number(f.args && f.args.index); if (Number.isInteger(i) && i >= 0 && i < me.scene.goals.length && !me.goalsDone.has(i)) { me.goalsDone.add(i); gainXP(20); SFX.ok(); showGoals(); } if (me.goalsDone.size >= me.scene.goals.length) pendingEnd = true; }
        if (f.name === "scene_over") pendingEnd = true;
        return { id: f.id, name: f.name, response: { result: "ok" } };
      });
      try { ws.send(JSON.stringify({ toolResponse: { functionResponses: fr } })); } catch (x) {}
      if (pendingEnd) { me.sceneWon = true; if (!srcs.length) setTimeout(() => { if (S === me && me.running) endSession(false); }, 4000); }
    }
    const sc = j.serverContent; if (!sc || S !== me || !me.running) return;
    if (sc.interrupted) { flush(); commit(); }
    if (sc.inputTranscription && sc.inputTranscription.text) { if (coachTx.trim() && userTx.trim()) commit(); userTx += sc.inputTranscription.text; $("#x-heard").textContent = "« " + userTx.trim() + " »"; }
    if (sc.outputTranscription && sc.outputTranscription.text) { coachTx += sc.outputTranscription.text; renderSubs(coachTx.trim()); }
    const parts = sc.modelTurn && sc.modelTurn.parts || []; parts.forEach(x => { if (x.inlineData && x.inlineData.data) play(x.inlineData.data); });
    if (sc.turnComplete) commit();
  };
  const hasGoals = me.scene.goals && me.scene.goals.length > 0;
  const connect = (m, cfg, tools) => new Promise((res, rej) => {
    const w = new WebSocket(LIVE_WS + encodeURIComponent(key)); let ok = false;
    const t = setTimeout(() => { try { w.close(); } catch (e) {} rej({ code: "timeout" }); }, 5000);
    w.onopen = () => {
      const setup = { model: "models/" + m, generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: avatar.info().voice } } } }, systemInstruction: { parts: [{ text: liveSys() }] }, inputAudioTranscription: {}, outputAudioTranscription: {} };
      if (tools) setup.tools = [{ functionDeclarations: [{ name: "goal_done", description: "Mark a mission goal as achieved by the learner", parameters: { type: "OBJECT", properties: { index: { type: "INTEGER", description: "0-based index of the goal" } }, required: ["index"] } }, { name: "scene_over", description: "End the role-play when all goals are done" }] }];
      if (cfg) setup.realtimeInputConfig = { automaticActivityDetection: { endOfSpeechSensitivity: "END_SENSITIVITY_LOW", silenceDurationMs: 900 } };
      w.send(JSON.stringify({ setup }));
    };
    w.onmessage = async ev => { let d = ev.data; if (d instanceof Blob) d = await d.text(); let j; try { j = JSON.parse(d); } catch (x) { return; } if (j.setupComplete && !ok) { ok = true; clearTimeout(t); w.onmessage = onMsg; res(w); } };
    w.onclose = ev => { clearTimeout(t); if (!ok) rej({ code: ev.code, msg: ev.reason }); };
  });
  let last = null;
  setUI("thinking"); $("#x-status").textContent = "Connexion à ton coach…";
  for (const m of LIVE_MODELS) { for (const [cfg, tl] of hasGoals ? [[true, true], [false, true], [false, false]] : [[true, false], [false, false]]) { if (ws || closed) break; try { ws = await connect(m, cfg, tl); } catch (e) { last = e; } } if (ws) break; }
  if (!ws) { me.liveStop(); toast(last && /quota|exceeded/i.test(last.msg || "") ? "Quota Live atteint pour le moment. Réessaie plus tard ou utilise « Parler avec ton coach »." : "La conversation fluide n'est pas disponible. Utilise « Parler avec ton coach »."); if (S === me) endSession(true); return; }
  ws.onclose = ev => { if (closed || S !== me || !me.running) return; me.liveStop(); toast("La connexion avec ton coach s'est interrompue."); endSession(me.turns < 2); };
  src = ctx.createMediaStreamSource(stream); proc = ctx.createScriptProcessor(2048, 1, 1); const sink = ctx.createGain(); sink.gain.value = 0;
  src.connect(proc); proc.connect(sink); sink.connect(ctx.destination); const ratio = ctx.sampleRate / 16000;
  proc.onaudioprocess = ev => {
    if (muted || closed || !ws || ws.readyState !== 1) return; const inp = ev.inputBuffer.getChannelData(0), n = Math.floor(inp.length / ratio), out = new Uint8Array(n * 2);
    for (let i = 0; i < n; i++) { const a = Math.floor(i * ratio), b = Math.max(a + 1, Math.floor((i + 1) * ratio)); let s = 0; for (let k = a; k < b; k++) s += inp[k]; s /= b - a; const v = Math.round(Math.max(-1, Math.min(1, s)) * 32767); out[2 * i] = v & 255; out[2 * i + 1] = (v >> 8) & 255; }
    let bin = ""; for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
    ws.send(JSON.stringify({ realtimeInput: { audio: { data: btoa(bin), mimeType: "audio/pcm;rate=16000" } } }));
  };
  setSpeaking(false); showGoals();
  ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: hasGoals || me.scene.game ? "(The scene starts now. " + (me.scene.game ? "Explain the game in one very short sentence and begin right away." : "Open the role-play in character with one short line that starts the situation naturally.") + ")" : "(The session starts now. Greet " + P.name + " in one short sentence" + (P.last ? " and mention something from the last session" : "") + ", then ask one easy first question.)" }] }], turnComplete: true } }));
}

function setAudio(on) {
  if (!S) return; S.audio = on; document.body.classList.toggle("audio-only", on); lockScreen(on);
  if (on) { toast("Mode oreillettes. Parle quand tu entends le bip. Dis « stop » pour finir, « repeat » pour réécouter."); if (S.state === "waiting") { if (S.wake) S.wake(); } }
}
async function startSession(sc, topic, opts) {
  if (!P) return; unlockAudio(); opts = opts || {};
  S = { scene: sc, topic: topic || "", running: true, t0: Date.now(), hist: [], turns: 0, ok: 0, errors: 0, errTags: [], okStreak: 0, maxStreak: 0, hardStreak: 0, words: [], goalsDone: new Set(), xp: 0, repeatsOk: 0, silent: 0, inputMode: "voice", state: "waiting", typed: null, wake: null, help: false, lastHelp: false, interrupted: false, discard: false, replay: null, forceWait: false, cut: false, fillerP: null, lastCoach: "", sceneWon: false, words: [], kind: sc.kind || "chat", audio: false, clar: [], lastClar: null, missed: {}, twBest: [], okTw: 0, stars: 0 };
  P.lv0 = P.lv;
  setBackdrop(sc.bd); avatar.setAccessories(outfit(sc.acc)); avatar.setColor(P.color || COLORS[0]);
  $("#x-scene").textContent = sc.name; $("#x-xp").textContent = "0"; $("#x-time").textContent = "0:00"; $("#x-heard").textContent = ""; $("#x-fr").hidden = true; $("#x-form").hidden = true; $("#x-subs").replaceChildren();
  showFix(null); showGoals(); go("s-session", "session");
  clearInterval(startSession.iv); const me = S;
  startSession.iv = setInterval(() => { if (S !== me) return; const s = Math.floor((Date.now() - me.t0) / 1000); $("#x-time").textContent = Math.floor(s / 60) + ":" + pad(s % 60); }, 1000);
  if (opts.audio) setAudio(true);
  if (opts.live || (sc !== FREE && sc.kind !== "twister" && !opts.audio && DB.settings.live !== false && provider() === "gem")) { me.live = true; await liveLoop(me); return; }
  if (sc.kind === "twister") { document.body.classList.add("kind-twister"); setUI("thinking"); await twisterLoop(me); return; }
  setUI("thinking");
  try {
    const op = sc.goals.length ? "Open the role-play in character with one short line that starts the situation naturally." : "Greet " + P.name + " in one short sentence" + (P.last ? " and mention something from the last session" : "") + ", then ask the first question.";
    const r = await chatJSON(buildMsgs("(Start of session) " + op + " Use the same JSON format; correction is null."));
    if (S !== me) return;
    me.hist.push({ role: "user", content: "(Start of session)" }); me.hist.push({ role: "assistant", content: JSON.stringify({ reaction: "", reply: r.reply || "" }) });
    avatar.react("happy"); await coachSay(r.reply, { fr: r.reply_fr, mood: r.mood });
  } catch (e) { toast(errText(e)); if (S === me) { me.running = false; clearInterval(startSession.iv); S = null; openHome(); } return; }
  loop();
}

async function endSession(silent) {
  const me = S; if (!me || !me.running) return; me.running = false; clearInterval(startSession.iv); lockScreen(false);
  if (me.liveStop) me.liveStop();
  me.discard = true; stopSpeech(); if (micCtl) micCtl.stop(); if (me.wake) me.wake();
  avatar.setMode("idle");
  const mins = Math.max(0.3, r1((Date.now() - me.t0) / 60000));
  if (me.turns < 2) { toast(silent ? "Séance interrompue." : "Séance trop courte pour un bilan."); P.hist.push({ d: dayKey(), min: mins, turns: me.turns, score: null, xp: me.xp, scene: me.scene.id, lv: P.lv }); save(); S = null; openHome(); return; }
  let r = null;
  if (me.kind === "twister") {
    const sc = Math.round(me.twBest.reduce((a, b) => a + b, 0) / Math.max(1, me.twBest.length) * 100);
    r = { score: sc, message: me.okTw >= 3 ? "Tes lèvres sont bien échauffées !" : "Les virelangues, ça s'apprend. Rejoue demain, tu vas progresser vite.", wins: [me.okTw + " virelangue(s) réussi(s) sur 3", me.stars + " étoile(s) gagnée(s)"], focus: [], weak: [], words: [], memory: [] };
  } else try {
    toast("Ton coach prépare ton bilan…");
    const tr = me.hist.map(m => m.role === "user" ? m.content.replace(/^Learner said: /, "Learner: ") : "Coach: " + ((parseJSON(m.content) || {}).reply || "")).join("\n");
    r = await chatJSON([{ role: "system", content: `You evaluate a spoken English practice session for a French learner (${P.name}, ${P.age} years old, level ${lvName(P.lv)}). Be fair and encouraging. level_score is the estimated CEFR level on a 1 to 6 scale (A1=1.0 ... C2=6.0). Write message, wins and focus in ${P.fr ? "French" : "simple English"}. memory holds 0 to 3 short neutral facts about the learner's interests or plans worth recalling next time (no health, no private data). Return ONLY JSON: {"score":0-100,"level_score":number,"message":"one encouraging sentence","wins":["2 or 3 items"],"focus":["1 or 2 items"],"weak":["1 to 3 short lowercase grammar tags"],"words":[{"en":"","fr":""}],"memory":["..."],"summary":"one English sentence about what was discussed"}` }, { role: "user", content: tr }], { max: 700, temp: 0.3 });
  } catch (e) { toast(errText(e)); }
  const before = P.lv;
  if (r && typeof r.level_score === "number") P.lv = clamp(r1(P.lv * 0.7 + clamp(r.level_score, 1, 6.9) * 0.3), 1, 6.9);
  const clar = me.clar.length ? Math.round(me.clar.reduce((a, b) => a + b, 0) / me.clar.length) : null;
  const entry = { d: dayKey(), min: mins, turns: me.turns, score: r && r.score ? Math.round(r.score) : null, xp: me.xp, scene: me.scene.id, lv: P.lv, clar };
  if (me.sceneWon) { if (me.scene.game) P.stats.games = (P.stats.games || 0) + 1; else { P.scenesDone = P.scenesDone || {}; P.scenesDone[me.scene.id] = (P.scenesDone[me.scene.id] || 0) + 1; } gainBonus(40); }
  P.hist.push(entry); P.hist = P.hist.slice(-150);
  me.errTags.concat(r && r.weak ? r.weak : []).forEach(t => { t = String(t).toLowerCase().slice(0, 30); P.weak[t] = (P.weak[t] || 0) + 1; });
  const wk = Object.keys(P.weak); if (wk.length > 20) wk.sort((a, b) => P.weak[a] - P.weak[b]).slice(0, wk.length - 20).forEach(k => delete P.weak[k]);
  const have = new Set(P.vocab.map(w => w.en.toLowerCase())), nw = [];
  me.words.concat(r && r.words ? r.words : []).forEach(w => { if (w && w.en && !have.has(String(w.en).toLowerCase()) && nw.length < 6) { have.add(String(w.en).toLowerCase()); nw.push({ en: String(w.en), fr: String(w.fr || "") }); } });
  P.vocab = P.vocab.concat(nw).slice(-300);
  if (r && Array.isArray(r.memory)) { P.mem = (P.mem || []).concat(r.memory.map(String)).filter((v, i, a) => a.indexOf(v) === i).slice(-12); }
  if (r && r.summary) P.last = { d: dayKey(), sum: String(r.summary).slice(0, 200) };
  const newBadges = []; P.badges = P.badges || {};
  BADGES.forEach(b => { if (!P.badges[b.id] && b.t(P, { maxStreak: me.maxStreak, clar })) { P.badges[b.id] = dayKey(); newBadges.push(b); } });
  save();
  $("#m-score").textContent = entry.score != null ? entry.score : "–"; $("#m-xp").textContent = me.xp; $("#m-min").textContent = mins;
  $("#m-lv").textContent = lvName(P.lv) + (P.lv - before > 0.03 ? " ↑" : ""); $("#m-msg").textContent = (r && r.message) || "Séance enregistrée. Bravo d'avoir pratiqué.";
  const fill = (id, a) => { const u = $(id); u.replaceChildren(); (a || []).slice(0, 3).forEach(t => u.append(el("li", "", String(t)))); };
  const pr = Object.entries(me.missed).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => "Prononciation : travaille « " + x[0] + " »");
  const focus = ((r && r.focus) || []).concat(pr); fill("#m-wins", r && r.wins); fill("#m-focus", focus);
  $("#m-clar").textContent = clar != null ? clar : "–";
  $("#m-winsbox").hidden = !(r && r.wins && r.wins.length); $("#m-focusbox").hidden = !focus.length;
  const wl = $("#m-words"); wl.replaceChildren(); nw.forEach(w => { const li = el("li"); li.append(el("span", "", w.en), el("span", "", w.fr)); wl.append(li); }); $("#m-wordsbox").hidden = !nw.length;
  const bl = $("#m-badgelist"); bl.replaceChildren(); newBadges.forEach(b => bl.append(el("div", "", b.name + " : " + b.desc))); $("#m-badges").hidden = !newBadges.length;
  S = null; setBackdrop("free"); avatar.setAccessories(outfit([])); $("#toast").hidden = true; go("s-summary", "home"); avatar.react("celebrate"); SFX.win(); if (newBadges.length || entry.score >= 70) confetti();
}
function gainBonus(n) { P.xp += n; P.coins = (P.coins || 0) + n; today(P).xp += n; }

/* ================= écrans ================= */
function setGreet() {
  const d = today(P), m = missionDef(P), st = streakOf(P), min = r1(minutesOn(P, dayKey()));
  let g = "Salut " + P.name + " ! ";
  if (min >= P.goal) g += "Objectif du jour atteint, bravo. On continue pour des points bonus ?";
  else if (st >= 2) g += "Tu es à " + st + " jours d'affilée. Ne casse pas la série.";
  else if (P.last) g += "Hier, on parlait de quelque chose d'intéressant. Tu me racontes la suite ?";
  else g += "Prêt pour ta séance de " + P.goal + " minutes ?";
  $("#h-greet").textContent = g;
}
function openHome() {
  if (!P) { openProfiles(); return; }
  migrate(P); today(P); save(); avatar.setColor(P.color || COLORS[0]); avatar.setAccessories(outfit([])); avatar.setCoach(P.coach || "emma"); setBackdrop("free");
  $("#h-name").textContent = P.name + " · " + lvName(P.lv); $("#h-streak").textContent = streakOf(P); $("#h-rank").textContent = rankOf(P.xp);
  const lv = xpLevel(P.xp), base = 60 * (lv - 1) * (lv - 1), next = 60 * lv * lv;
  $("#h-xpfill").style.width = Math.round((P.xp - base) / (next - base) * 100) + "%"; $("#h-xptxt").textContent = P.xp + " XP · prochain rang à " + next + " XP";
  setGreet();
  const d = today(P), m = missionDef(P), pr = Math.min(m.n, d.prog[m.tag] || 0), mc = $("#h-mission"); mc.replaceChildren();
  mc.append(el("h3", "", "Mission du jour" + (d.done ? " : réussie" : "")), el("div", "", m.fr));
  const bar = el("div", "xpbar"), fi = el("i"); fi.style.width = pr / m.n * 100 + "%"; bar.append(fi); mc.append(bar, el("div", "hint", pr + " / " + m.n + " · +50 XP"));
  const sc = $("#h-scenes"); sc.replaceChildren();
  SCENES.filter(s => P.age >= s.min && (!s.max || P.age <= s.max)).forEach(s => {
    const b = el("button", "scene"); b.type = "button"; b.append(el("b", "", s.name), el("span", "", s.sub));
    if ((P.scenesDone || {})[s.id]) b.append(el("span", "done", "Réussi " + P.scenesDone[s.id] + " fois"));
    b.addEventListener("click", () => startSession(s)); sc.append(b);
  });
  const gm = $("#h-games"); gm.replaceChildren();
  GAMES.forEach(g => { const b = el("button", "scene"); b.type = "button"; b.append(el("b", "", g.name), el("span", "", g.sub)); b.addEventListener("click", () => startSession(g)); gm.append(b); });
  $("#btn-shop").textContent = "Boutique · " + (P.coins || 0);
  const wk = $("#h-week"); wk.replaceChildren(); const t0 = dayKey(), nm = ["D", "L", "M", "M", "J", "V", "S"];
  for (let i = 6; i >= 0; i--) { const k = addDays(t0, -i), mi = minutesOn(P, k), c = el("div", mi >= P.goal ? "hit" : ""), b = el("i"); b.style.height = Math.max(3, Math.min(100, mi / P.goal * 100)) + "%"; const [y, mo, dd] = k.split("-").map(Number); c.append(b, el("span", "", nm[new Date(y, mo - 1, dd).getDay()])); wk.append(c); }
  go("s-home", "home");
}
function openProfiles() {
  const box = $("#plist"); box.replaceChildren();
  DB.profiles.forEach(p => { const b = el("button", "pcard"); b.type = "button"; const l = el("div"); l.append(el("b", "", p.name), el("div", "muted", p.age + " ans · " + lvName(p.lv))); b.append(l, el("span", "chip warm", streakOf(p) + " j"));
    b.addEventListener("click", () => { P = p; DB.active = p.id; save(); openHome(); }); box.append(b); });
  avatar.setAccessories([]); go("s-profiles", "form");
}
function weekStats(p) { const wk = weekKey(), xp = p.hist.filter(h => h.d >= wk).reduce((a, h) => a + (h.xp || 0), 0), min = r1(p.hist.filter(h => h.d >= wk).reduce((a, h) => a + h.min, 0)); return { xp, min }; }
function codeObj(p) {
  const w = weekStats(p), t0 = dayKey(), d7 = []; for (let i = 6; i >= 0; i--) d7.push(r1(minutesOn(p, addDays(t0, -i))));
  return { n: p.name, id: p.id, w: weekKey(), xp: w.xp, min: w.min, st: streakOf(p), rk: rankOf(p.xp), lv: p.lv, d7, ld: p.hist.length ? p.hist[p.hist.length - 1].d : "", g: p.goal, cl: clarOf(p), ts: Date.now(), ss: p.hist.length };
}
function myCode() { return "KIKO1:" + btoa(unescape(encodeURIComponent(JSON.stringify(codeObj(P))))); }
function shareText() { const o = codeObj(P); return o.n + " sur Kiko : " + o.min + " min cette semaine, " + o.xp + " XP, série de " + o.st + " j. " + myCode(); }
function parseCode(t) { try { const m = t.match(/KIKO1:([A-Za-z0-9+/=]+)/); if (!m) return null; const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return o && o.id && o.n ? o : null; } catch (e) { return null; } }
function parseCodes(t) { const out = [], re = /KIKO1:([A-Za-z0-9+/=]+)/g; let m; while ((m = re.exec(t))) { const o = parseCode(m[0]); if (o) out.push(o); } return out; }
function importCodes(t) { const l = parseCodes(t); l.forEach(o => { const p = DB.family[o.id]; if (!p || (o.ts || 0) >= (p.ts || 0)) DB.family[o.id] = o; }); if (l.length) save(); return l.length; }
function daysAgo(k) { if (!k) return null; const [y, m, d] = k.split("-").map(Number), [y2, m2, d2] = dayKey().split("-").map(Number); return Math.round((new Date(y2, m2 - 1, d2) - new Date(y, m - 1, d)) / 86400000); }
function openParent() {
  const box = $("#pa-list"); box.replaceChildren(); const rows = {};
  DB.profiles.forEach(p => { rows[p.id] = Object.assign(codeObj(p), { here: true }); });
  Object.values(DB.family).forEach(o => { if (!rows[o.id]) rows[o.id] = o; });
  const list = Object.values(rows);
  if (!list.length) box.append(el("p", "hint", "Aucun profil pour l'instant. Colle ci-dessous les messages de ta famille."));
  list.forEach(o => {
    const c = el("div", "card pcardx"), g = o.g || 10, ago = daysAgo(o.ld);
    c.append(el("h3", "", o.n + (o.here ? " (sur cet appareil)" : "")));
    c.append(el("div", "muted", (o.lv ? lvName(o.lv) + " · " : "") + (o.rk || "") + " · série " + (o.st || 0) + " j"));
    const wk = el("div", "week mini"), d7 = o.d7 || [], base = new Date(o.ts || Date.now()), nm = ["D", "L", "M", "M", "J", "V", "S"]; let hit = 0;
    d7.forEach((mi, i) => { const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() - (6 - i)), ce = el("div", mi >= g ? "hit" : ""), b = el("i"); if (mi >= g) hit++; b.style.height = Math.max(3, Math.min(100, mi / g * 100)) + "%"; ce.append(b, el("span", "", nm[dt.getDay()])); wk.append(ce); });
    if (d7.length) c.append(wk);
    c.append(el("div", "", (d7.length ? hit + " jour(s) sur 7 avec l'objectif atteint · " : "") + (o.min != null ? o.min + " min cette semaine · " : "") + (o.xp != null ? o.xp + " XP" : "")));
    if (o.cl != null) c.append(el("div", "muted", "Clarté de la voix : " + o.cl + " sur 100 (indicatif)"));
    const last = ago == null ? "Aucune séance" : ago === 0 ? "Dernière séance : aujourd'hui" : ago === 1 ? "Dernière séance : hier" : "Dernière séance : il y a " + ago + " jours";
    c.append(el("div", ago != null && ago >= 3 || ago == null ? "alert" : "muted", last + (!o.here && o.ts ? " · données du " + new Date(o.ts).toLocaleDateString("fr-FR") : "")));
    box.append(c);
  });
  go("s-parent", "form");
}
function openShop() {
  migrate(P); $("#sh-coins").textContent = P.coins; const box = $("#sh-list"); box.replaceChildren();
  avatar.setAccessories(outfit([]));
  SHOP.forEach(it => {
    const own = P.own.includes(it.id), on = P.wear[it.slot] === it.id, c = el("div", "shopitem" + (on ? " on" : ""));
    const l = el("div"); l.append(el("b", "", it.name), el("span", "muted", own ? (on ? "Porté" : "Dans ton placard") : it.price + " pièces")); c.append(l);
    const b = el("button", "btn small" + (own && !on ? " ghost" : ""), !own ? "Acheter" : on ? "Retirer" : "Porter"); b.type = "button";
    b.addEventListener("click", () => {
      if (!own) { if (P.coins < it.price) { toast("Il te manque " + (it.price - P.coins) + " pièces. Parle avec ton coach pour en gagner."); return; } P.coins -= it.price; P.own.push(it.id); P.wear[it.slot] = it.id; SFX.win(); avatar.react("celebrate"); }
      else if (on) delete P.wear[it.slot]; else P.wear[it.slot] = it.id;
      save(); openShop();
    });
    c.append(b); box.append(c);
  });
  go("s-shop", "form");
}
function openFamily() {
  const wk = weekKey(), rows = []; const w = weekStats(P);
  DB.profiles.forEach(p => { const s = weekStats(p); rows.push({ n: p.name, xp: s.xp, min: s.min, st: streakOf(p), me: p.id === P.id }); });
  Object.values(DB.family).forEach(o => { if (o.w === wk && !DB.profiles.some(p => p.id === o.id)) rows.push({ n: o.n, xp: o.xp, min: o.min, st: o.st }); });
  rows.sort((a, b) => b.xp - a.xp); const box = $("#f-board"); box.replaceChildren(); box.append(el("h3", "", "Cette semaine"));
  const lb = el("div", "lb"); rows.forEach((r, i) => { const d = el("div"); d.append(el("span", "", i + 1), el("span", "", r.n + (r.me ? " (moi)" : "") + " · " + r.st + " j"), el("b", "", r.xp + " XP")); lb.append(d); }); box.append(lb);
  if (rows.length < 2) box.append(el("p", "hint", "Ajoute le code d'un proche pour lancer le défi."));
  go("s-family", "form");
}
function openBadges() { const l = $("#b-list"); l.replaceChildren(); BADGES.forEach(b => { const on = !!(P.badges || {})[b.id], d = el("div", "badge" + (on ? "" : " off")); d.append(el("div", "medal", on ? "★" : "?"), el("b", "", b.name), el("span", "", b.desc)); l.append(d); }); go("s-badges", "form"); }
function openSettings(back) {
  $("#st-key").value = DB.settings.key; $("#st-rate").value = DB.settings.rate; $("#st-ratev").textContent = DB.settings.rate; $("#st-hands").checked = DB.settings.hands; $("#st-sound").checked = DB.settings.sound; $("#st-fast").checked = DB.settings.fast !== false; $("#st-live").checked = DB.settings.live !== false; $("#st-coach").value = (P && P.coach && P.coach !== "kiko") ? P.coach : "emma";
  const sel = $("#st-voice"); sel.replaceChildren(); sel.append(new Option("Automatique", "")); loadVoices(); voices.forEach(v => sel.append(new Option(v.name + " (" + v.lang + ")", v.name))); sel.value = DB.settings.voice;
  $("#st-link").hidden = true; openSettings.back = back || openHome; go("s-settings", "form");
}

/* ================= branchements ================= */
function initEvents() {
  $("#btn-key").addEventListener("click", () => { const k = $("#in-key").value.trim(); if (k.length < 20 || /\s/.test(k)) { toast("Cette clé semble incomplète. Copie-la en entier."); return; } DB.settings.key = k; save(); boot(); });
  $("#btn-newp").addEventListener("click", () => go("s-newp", "form"));
  $("#btn-set1").addEventListener("click", () => openSettings(openProfiles));
  $("#btn-set2").addEventListener("click", () => openSettings(openHome));
  $("#h-switch").addEventListener("click", openProfiles);
  wireSeg("#np-goal"); wireSeg("#np-fr");
  let col = COLORS[0]; const cb = $("#np-col"); COLORS.forEach((c, i) => { const b = el("button"); b.type = "button"; b.style.background = c; b.setAttribute("aria-label", "Couleur " + (i + 1)); b.setAttribute("aria-pressed", String(i === 0)); b.addEventListener("click", () => { col = c; cb.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); avatar.setColor(c); }); cb.append(b); });
  $("#np-cancel").addEventListener("click", () => (DB.profiles.length ? openProfiles() : go("s-newp", "form")));
  $("#np-save").addEventListener("click", () => {
    const name = $("#np-name").value.trim(), age = parseInt($("#np-age").value, 10);
    if (!name || !age || age < 6) { toast("Indique un prénom et un âge."); return; }
    const p = { id: "p" + Date.now().toString(36), name, age, coins: 0, own: [], wear: {}, pron: {}, lv: parseFloat($("#np-lv").value), goal: parseInt(segVal("#np-goal"), 10), fr: segVal("#np-fr") === "1", interests: $("#np-int").value.trim(), color: col, hist: [], vocab: [], weak: {}, xp: 0, stats: { turns: 0, repeats: 0, missions: 0 }, badges: {}, scenesDone: {}, mem: [] };
    DB.profiles.push(p); P = p; DB.active = p.id; save(); $("#np-name").value = ""; $("#np-age").value = ""; $("#np-int").value = ""; openHome();
  });
  $("#btn-free").addEventListener("click", () => startSession(FREE, ""));
  $("#btn-live").addEventListener("click", () => startSession(FREE, "", { live: true }));
  $("#btn-fam").addEventListener("click", openFamily); $("#btn-badges").addEventListener("click", openBadges);
  $("#f-back").addEventListener("click", openHome); $("#b-back").addEventListener("click", openHome); $("#m-done").addEventListener("click", openHome);
  $("#f-share").addEventListener("click", async () => { const t = shareText(); try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e && e.name === "AbortError") return; } try { await navigator.clipboard.writeText(t); toast("Code copié. Colle-le dans le groupe famille."); } catch (e) { toast("Copie ce code : " + t); } });
  $("#m-share").addEventListener("click", () => $("#f-share").click());
  $("#f-add").addEventListener("click", () => { const n = importCodes($("#f-in").value); if (!n) { toast("Code non reconnu."); return; } $("#f-in").value = ""; toast(n + " code(s) ajouté(s)."); openFamily(); });
  $("#f-parent").addEventListener("click", openParent); $("#btn-parent").addEventListener("click", openParent); $("#pa-back").addEventListener("click", openHome);
  $("#pa-add").addEventListener("click", () => { const n = importCodes($("#pa-in").value); if (!n) { toast("Aucun code reconnu dans ce texte."); return; } $("#pa-in").value = ""; toast(n + " code(s) ajouté(s)."); openParent(); });
  $("#btn-shop").addEventListener("click", openShop); $("#sh-back").addEventListener("click", openHome);
  $("#btn-audio").addEventListener("click", () => startSession(FREE, "", { audio: true }));
  $("#x-audio").addEventListener("click", () => { if (S && S.running) setAudio(!S.audio); });
  $("#st-rate").addEventListener("input", e => { $("#st-ratev").textContent = e.target.value; });
  $("#st-test").addEventListener("click", () => { unlockAudio(); DB.settings.voice = $("#st-voice").value; DB.settings.rate = parseFloat($("#st-rate").value); speak("Hi! I'm ${avatar.info().name}, your English coach. Let's talk!"); });
  $("#st-save").addEventListener("click", () => { DB.settings.key = $("#st-key").value.trim(); DB.settings.voice = $("#st-voice").value; DB.settings.rate = parseFloat($("#st-rate").value); DB.settings.hands = $("#st-hands").checked; DB.settings.sound = $("#st-sound").checked; DB.settings.fast = $("#st-fast").checked; DB.settings.live = $("#st-live").checked; if (P) { P.coach = $("#st-coach").value; avatar.setCoach(P.coach); } if (DB.settings.fast) { sttFail = false; } else sttNative = false; save(); toast("Réglages enregistrés."); openSettings.back(); });
  $("#st-back").addEventListener("click", () => openSettings.back());
  $("#st-test").addEventListener("click", async () => {
    const k = $("#st-key").value.trim(); if (k) { DB.settings.key = k; save(); }
    const out = $("#st-testout"); out.hidden = false; out.textContent = "Test en cours…";
    try {
      if (provider() === "gem") { let lastE = null; for (const m of DB.settings.gmodels) { try { const r = await gem(m, "generateContent", { contents: [{ role: "user", parts: [{ text: "Say OK" }] }] }); const j = await r.json(); out.textContent = "OK avec " + m + " : " + (gemText(j) || "réponse vide").slice(0, 40); return; } catch (e) { if (e.code === "net") throw e; lastE = e; out.textContent = "Modèle " + m + " : code " + e.code + " " + (e.msg || "").replace(/\s+/g, " ").slice(0, 220); await sleep(0); } } throw lastE; }
      else { const r = await groq("/models", { method: "GET" }); out.textContent = "OK : clé Groq acceptée (" + r.status + ")"; }
    } catch (e) { out.textContent = (e.code === "net" ? "Pas de connexion ou accès refusé par le navigateur." : "Erreur " + e.code + " " + (e.msg || "").replace(/\s+/g, " ").slice(0, 260)); }
  });
  $("#st-invite").addEventListener("click", () => { const k = $("#st-key").value.trim() || DB.settings.key; if (!k) { toast("Aucune clé à partager."); return; } const t = $("#st-link"); t.value = location.origin + location.pathname + "#k=" + btoa(k); t.hidden = false; t.focus(); t.select(); });
  $("#st-reset").addEventListener("click", e => { const b = e.currentTarget; if (!b.dataset.arm) { b.dataset.arm = "1"; b.textContent = "Confirmer l'effacement"; setTimeout(() => { b.dataset.arm = ""; b.textContent = "Effacer toutes les données de cet appareil"; }, 4000); return; } try { localStorage.removeItem(LSK); } catch (x) {} location.reload(); });
  /* séance */
  $("#x-end").addEventListener("click", () => endSession(false));
  $("#x-mic").addEventListener("click", () => {
    if (S && S.live) { if (S.liveMute) S.liveMute(); return; }
    unlockAudio(); if (!S || !S.running) return;
    if (S.state === "speaking") { S.interrupted = false; S.cut = true; stopSpeech(); }
    else if (S.state === "listening") { if (micCtl) micCtl.stop(); }
    else if (S.state === "waiting") { if (S.wake) S.wake(); }
  });
  $("#x-help").addEventListener("click", () => {
    if (!S || !S.running) return; if (S.state === "thinking") { toast("Un instant, ton coach réfléchit."); return; }
    unlockAudio(); S.help = true; S.interrupted = S.state === "listening"; S.discard = S.state === "listening"; stopSpeech(); if (micCtl) micCtl.stop(); if (S.wake) S.wake();
    $("#x-status").textContent = "Dis ta phrase en français.";
  });
  $("#x-type").addEventListener("click", () => { if (!S) return; S.inputMode = S.inputMode === "type" ? "voice" : "type"; $("#x-form").hidden = S.inputMode !== "type"; $("#x-type span").textContent = S.inputMode === "type" ? "Parler" : "Écrire"; S.discard = S.state === "listening"; S.interrupted = true; stopSpeech(); if (micCtl) micCtl.stop(); if (S.wake) S.wake(); if (S.inputMode === "type") $("#x-text").focus(); });
  $("#x-form").addEventListener("submit", e => { e.preventDefault(); const t = $("#x-text").value.trim(); if (!t || !S || !S.running) return; $("#x-text").value = ""; S.typed = t; S.discard = S.state === "listening"; stopSpeech(); if (micCtl) micCtl.stop(); if (S.wake) S.wake(); });
  const applySubs = () => { const on = DB.settings.subs !== false; document.body.classList.toggle("no-subs", !on); const b = $("#x-subs-btn"); if (b) b.textContent = on ? "Masquer le texte" : "Afficher le texte"; };
  $("#x-subs-btn").addEventListener("click", () => { DB.settings.subs = DB.settings.subs === false; save(); applySubs(); });
  applySubs();
  $("#x-fr-btn").addEventListener("click", () => { const f = $("#x-fr"); f.hidden = !f.hidden; if (!f.hidden && !f.textContent) f.textContent = "Pas de traduction pour ce message."; });
  const replay = slow => () => { if (!S || !S.running || !S.lastCoach) return; unlockAudio(); S.replay = { slow }; S.interrupted = S.state === "listening"; S.discard = S.state === "listening"; stopSpeech(); if (micCtl) micCtl.stop(); if (S.wake) S.wake(); };
  $("#x-slow").addEventListener("click", replay(true)); $("#x-again").addEventListener("click", replay(false));
}

/* ================= démarrage ================= */
function boot() {
  if (!DB.settings.key) { avatar.setAccessories([]); go("s-setup", "form"); return; }
  if (!DB.profiles.length) { go("s-newp", "form"); return; }
  const a = DB.profiles.find(p => p.id === DB.active);
  if (a && DB.profiles.length === 1) { P = a; openHome(); } else openProfiles();
}
/* ===== coachs : robot Kiko ou portraits animés ===== */
function cvs(c) { let e = document.getElementById("kc-" + c); if (!e) { e = document.createElement("canvas"); e.id = "kc-" + c; e.className = "coachcv"; e.style.display = "none"; $("#stage").append(e); } return e; }
function makeAvatar(robot) {
  const port = {}; let id = "kiko";
  const cur = () => { const p = port[id]; return id !== "kiko" && p && p.ready ? p : robot; };
  const px = { robot, setCoach(c) {
    if (!c || (c !== "kiko" && !(window.KIKO_COACHES && KIKO_COACHES[c]))) c = "kiko"; id = c;
    if (c !== "kiko" && !port[c]) port[c] = createPortrait(cvs(c), c, ok => { if (id === c) px.show(); if (!ok) toast("Le portrait n'a pas pu se charger. Je passe sur le mode de secours."); });
    px.show();
  }, show() { const p = cur() !== robot, wait = id !== "kiko" && port[id] && !port[id].ready && !port[id].failed; $("#kiko").style.display = p || wait ? "none" : ""; document.querySelectorAll(".coachcv").forEach(e => { e.style.display = p && e.id === "kc-" + id ? "block" : "none"; }); cur().resize(); },
  get coachId() { return id; }, info() { const c = id !== "kiko" && window.KIKO_COACHES && KIKO_COACHES[id]; return c ? { name: c.name, voice: c.voice, human: true } : { name: "Kiko", voice: "Puck", human: false }; },
  setMode: m => { robot.setMode(m); Object.values(port).forEach(p => p.setMode(m)); }, react: k => { robot.react(k); Object.values(port).forEach(p => p.react(k)); }, pulse: () => cur().pulse(),
  setLevel: v => { const c = cur(); if (c.setLevel) c.setLevel(v); }, setColor: c => robot.setColor(c), setAccessories: l => robot.setAccessories(l), resize: () => cur().resize(),
  get _state() { return cur()._state; }, _update: d => cur()._update(d), _render: () => cur()._render() };
  return px;
}
function init() {
  load(); DB.profiles.forEach(migrate);
  const m = location.hash.match(/#k=([A-Za-z0-9+/=_-]+)/);
  if (m) { try { const k = atob(m[1]); if (k.length >= 20 && !/\s/.test(k)) { DB.settings.key = k; save(); toast("Clé enregistrée. Bienvenue !"); } } catch (e) {} try { history.replaceState(null, "", location.pathname); } catch (e) {} }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const lk = document.createElement("link"); lk.rel = "manifest"; lk.href = ios ? "manifest-ios.webmanifest" : "manifest.webmanifest"; document.head.append(lk);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  avatar = makeAvatar(createKiko($("#kiko"), { color: COLORS[0] })); avatar.setCoach("emma");
  initEvents(); setBackdrop("free"); boot();
  window.__kiko = { get S() { return S; }, get P() { return P; }, DB: () => DB, avatar, matchScore, parseCode, parseCodes, importCodes, myCode, norm, outfit, voiceCmd, missedWords, codeObj };
}
init();
})();
