// ===================== Projektová alchymie – přenos a kontrola postupu =====================
// Kód postupu = postup hráče (rekordy, hvězdy, atlas, historie her, odznaky) zabalený do textu.
// - Hráč jím přenese postup do jiného zařízení: postup z kódu se SLOUČÍ s místním, nic se neztratí.
// - Učitel si kódy od studentů vloží do obrazovky „Kontrola postupu“ a vidí tabulku třídy.
// Vše běží v prohlížeči, bez serveru. Rozehraný projekt se nepřenáší (kód by byl dlouhý a cizí
// uložená hra by mohla do stránky vnést cizí HTML). Z kódu se berou jen známá id a čísla.
// Kontrolní součet chrání před překlepem a ruční úpravou. NENÍ to podpis: kdo si přečte tento
// soubor, kód postupu vyrobit dokáže. Na známkování, kde na tom záleží, by bylo potřeba ověřovat na serveru.
// Soubor se načítá před game.js; funkce ze hry (getStars, render, S…) volá až za běhu.

const CODE_PREFIX = 'PA1-';
const CODE_RE = /PA1-[A-Za-z0-9_-]{16,}/g;
const CODE_SALT = 0x51a7c0de;
const NAME_KEY = 'projektova-alchymie-jmeno';
const CLASS_KEY = 'projektova-alchymie-trida';

const escHtml = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmtDate = (t, time) => new Date(t).toLocaleString(LANG === 'cs' ? 'cs-CZ' : 'en-US',
  { day: 'numeric', month: 'numeric', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) });

// ---------- Postup: čtení, zabalení, kontrola, sloučení ----------

/** Postup uložený v tomto prohlížeči. */
function readProgress() {
  const rec = {}, st = {};
  for (const sc of SCENARIOS) {
    const r = getRecord(sc.id); if (r) rec[sc.id] = r;
    const s = getStars(sc.id); if (s !== null) st[sc.id] = s;
  }
  return { rec, st, at: getAtlas(), h: getHistory(), b: getEarned() };
}

const packProgress = (p, name) => ({ v: 1, n: name, t: Date.now(), r: p.rec, s: p.st, a: p.at, b: p.b,
  h: p.h.map(x => [x.id, x.at, x.score, x.stars, (x.failed ? 1 : 0) | (x.adapted ? 2 : 0) | (x.meloun ? 4 : 0)]) });

/** Z rozbaleného kódu vezme jen známá id a čísla v povoleném rozsahu (kód je cizí vstup). */
function unpackProgress(d) {
  if (!d || d.v !== 1) throw new Error('version');
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v) || 0));
  const ids = new Set(SCENARIOS.map(sc => sc.id));
  const pick = (obj, known, fn) => Object.fromEntries(Object.entries(obj && typeof obj === 'object' ? obj : {})
    .filter(([id]) => known.has(id)).map(([id, v]) => [id, fn(v)]));
  const patterns = new Set(PATTERNS.map(x => x.id));
  const h = (Array.isArray(d.h) ? d.h : []).filter(x => Array.isArray(x) && ids.has(x[0]) && +x[1] > 0).slice(0, HISTORY_MAX)
    .map(x => ({ id: x[0], at: int(x[1], 1, 9e15), score: int(x[2], 0, 1000), stars: int(x[3], 0, 3),
      failed: !!(x[4] & 1), adapted: !!(x[4] & 2), meloun: !!(x[4] & 4) }))
    .sort((a, b) => b.at - a.at);
  return {
    name: String(d.n ?? '').replace(/\s+/g, ' ').trim().slice(0, 60),
    t: int(d.t, 0, 9e15),
    p: {
      rec: pick(d.r, ids, v => int(v, 0, 1000)),
      st: pick(d.s, ids, v => int(v, 0, 3)),
      at: [...new Set((Array.isArray(d.a) ? d.a : []).filter(id => patterns.has(id)))],
      h,
      b: pick(d.b, new Set(BADGES.map(x => x.id)), v => int(v, 0, 9e15)),
    },
  };
}

function hash32(bytes, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
  return h >>> 0;
}

/** Zamíchání bajtů proudem čísel (stejná funkce kód zamíchá i rozmíchá). */
function scramble(bytes) {
  let x = 0x9e3779b9;
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    out[i] = bytes[i] ^ (x & 255);
  }
  return out;
}

const toB64u = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64u = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
const pipeBytes = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** Postup → text kódu: JSON, komprese (umí-li ji prohlížeč), kontrolní součet, zamíchání, base64. */
async function encodeCode(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  let body = raw, flag = 0;
  if (typeof CompressionStream === 'function') {
    try { body = await pipeBytes(raw, new CompressionStream('deflate-raw')); flag = 1; } catch { body = raw; flag = 0; }
  }
  const n = body.length + 1;
  const data = new Uint8Array(n + 4);
  data[0] = flag; data.set(body, 1);
  const h = hash32(data.subarray(0, n), CODE_SALT);
  data.set([h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255], n);
  return CODE_PREFIX + toB64u(scramble(data));
}

/** Text kódu → { name, t, p }. Vyhodí chybu 'damaged' (poškozený kód) nebo 'browser' (prohlížeč neumí rozbalit). */
async function decodeCode(code) {
  let data;
  try { data = scramble(fromB64u(code.slice(CODE_PREFIX.length))); } catch { throw new Error('damaged'); }
  const n = data.length - 4;
  if (n < 2) throw new Error('damaged');
  const got = ((data[n] << 24) | (data[n + 1] << 16) | (data[n + 2] << 8) | data[n + 3]) >>> 0;
  if (hash32(data.subarray(0, n), CODE_SALT) !== got) throw new Error('damaged');
  let body = data.subarray(1, n);
  if (data[0] === 1) {
    if (typeof DecompressionStream !== 'function') throw new Error('browser');
    try { body = await pipeBytes(body, new DecompressionStream('deflate-raw')); } catch { throw new Error('damaged'); }
  }
  try { return unpackProgress(JSON.parse(new TextDecoder().decode(body))); } catch { throw new Error('damaged'); }
}

const codeError = err => (err && err.message === 'browser'
  ? tr('Tento prohlížeč kód neumí rozbalit. Zkus novější verzi prohlížeče.')
  : tr('Kód je poškozený nebo neúplný. Zkopíruj ho znovu celý.'));

/** Sloučí postup z kódu s místním: vyšší rekordy a hvězdy, sjednocený atlas a odznaky, spojená historie. */
function mergeProgress(p) {
  const before = careerStats();
  const playedBefore = SCENARIOS.filter(sc => before.stars[sc.id] !== null).length;
  const badgesBefore = Object.keys(getEarned()).length;
  for (const [id, v] of Object.entries(p.rec)) if (v > getRecord(id)) setRecord(id, v);
  for (const [id, v] of Object.entries(p.st)) if (v > (getStars(id) ?? -1)) setStars(id, v);
  saveJSON(ATLAS_KEY, [...new Set([...getAtlas(), ...p.at])]);
  const seen = new Set();
  saveJSON(HISTORY_KEY, [...getHistory(), ...p.h].filter(x => {
    const k = `${x.id}:${x.at}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).sort((a, b) => b.at - a.at).slice(0, HISTORY_MAX));
  const earned = getEarned();
  for (const [id, t] of Object.entries(p.b)) earned[id] = earned[id] ? Math.min(earned[id], t) : t;
  saveJSON(BADGES_KEY, earned);
  const after = careerStats();
  return {
    stars: after.total - before.total,
    projects: SCENARIOS.filter(sc => after.stars[sc.id] !== null).length - playedBefore,
    atlas: after.atlas - before.atlas,
    badges: Object.keys(earned).length - badgesBefore,
  };
}

/** Čísla o postupu pro náhled kódu a tabulku třídy. */
function progressSummary(p) {
  const c = careerStats(p);
  return {
    c,
    rank: RANKS[rankIndex(c)].name,
    total: c.total,
    played: SCENARIOS.filter(sc => c.stars[sc.id] !== null || c.rec(sc.id) > 0).length,
    badges: Object.keys(p.b).length,
    atlas: p.at.length,
    last: p.h.length ? p.h[0].at : null,
  };
}

// ---------- Dialog „Přenos a sdílení postupu“ (hráč) ----------

const SHARE = { tab: 'send', name: '', code: '', qr: false, input: '', preview: null, error: '', merged: null, copied: '' };
try { SHARE.name = localStorage.getItem(NAME_KEY) || ''; } catch { /* nic */ }

const codeLink = code => `${location.origin}${location.pathname}#postup=${code}`;

function summaryLine(s) {
  return [
    `<b>${s.rank}</b>`,
    `${s.total} ★`,
    tr('projekty {n} z {of}', { n: s.played, of: SCENARIOS.length }),
    tr('odznaky {n} z {of}', { n: s.badges, of: BADGES.length }),
    tr('vzorce {n} z {of}', { n: s.atlas, of: PATTERNS.length }),
  ].join(' · ');
}

function shareModal() {
  const tabs = [['send', tr('Vytvořit kód')], ['receive', tr('Nahrát kód')]]
    .map(([id, label]) => `<button class="btn toggle ${SHARE.tab === id ? 'on' : ''}" data-action="shareTab" data-val="${id}" aria-pressed="${SHARE.tab === id}">${label}</button>`).join('');
  const mine = progressSummary(readProgress());
  const send = `
    <p>${tr('Kód obsahuje tvůj postup: rekordy, hvězdy, atlas, historii her a odznaky. Vložíš ho v jiném zařízení, nebo ho pošleš učiteli ke kontrole.')}</p>
    <p class="hint">${tr('Tvůj postup:')} ${summaryLine(mine)}</p>
    <label class="field"><span>${tr('Jméno (uvidí ho učitel)')}</span>
      <input type="text" maxlength="60" autocomplete="name" data-bind="shareName" value="${escHtml(SHARE.name)}" placeholder="${tr('Jméno a příjmení nebo studijní číslo')}"></label>
    <div class="actions left"><button class="btn primary" data-action="shareMake">${ic('sponka')} ${tr('Vytvořit kód')}</button></div>
    ${SHARE.code ? `
      <label class="field"><span>${tr('Tvůj kód postupu')}</span>
        <textarea class="code-area" id="share-code" rows="5" readonly>${SHARE.code}</textarea></label>
      <div class="actions left">
        <button class="btn" data-action="shareCopy" data-val="code">${tr('Zkopírovat kód')}</button>
        ${location.protocol.startsWith('http') ? `<button class="btn" data-action="shareCopy" data-val="link">${tr('Zkopírovat odkaz')}</button>` : ''}
        <button class="btn" data-action="shareQr" aria-expanded="${SHARE.qr}">${ic('qr')} ${SHARE.qr ? tr('Skrýt QR kód') : tr('Zobrazit QR kód')}</button>
        ${SHARE.copied ? `<span class="copied" role="status">${ic('fajfka')} ${SHARE.copied}</span>` : ''}
      </div>
      ${SHARE.qr ? qrBox() : ''}
      <p class="hint">${tr('Rozehraný projekt v kódu není, ten dohraj tam, kde jsi ho začal(a).')}</p>` : ''}`;
  const pv = SHARE.preview;
  // Načtený kód a výsledek sloučení jsou nahoře, aby na telefonu nezůstaly schované pod okrajem okna.
  const receive = SHARE.merged ? `
    <div class="code-preview done" role="status">
      <p class="form-msg good">${ic('fajfka')} ${SHARE.merged}</p>
      <div class="actions left">
        <button class="btn primary" data-action="closeModal">${tr('Hotovo')}</button>
        <button class="btn ghost" data-action="shareAgain">${tr('Nahrát další kód')}</button>
      </div>
    </div>` : pv ? `
    <div class="code-preview">
      <h3>${tr('Načtený postup')}</h3>
      <p><b>${pv.name ? escHtml(pv.name) : tr('(bez jména)')}</b>${pv.t ? ` · ${tr('kód vytvořen {when}', { when: fmtDate(pv.t, true) })}` : ''}</p>
      <p>${summaryLine(progressSummary(pv.p))}</p>
      <p class="hint">${tr('Postup se sloučí s postupem v tomto zařízení: zůstanou vyšší rekordy a hvězdy, atlas a odznaky se spojí. O nic nepřijdeš.')}</p>
      <div class="actions left">
        <button class="btn primary" data-action="shareMerge">${tr('Sloučit s postupem v tomto zařízení')}</button>
        ${isTeacherBrowser() ? `<button class="btn" data-action="shareToClass">${ic('tym')} ${tr('Přidat do kontroly postupu (učitel)')}</button>` : ''}
        <button class="btn ghost" data-action="shareAgain">${tr('Zrušit')}</button>
      </div>
    </div>` : `
    ${SHARE.error ? `<p class="form-msg bad" role="alert">${ic('bad')} ${SHARE.error}</p>` : ''}
    <p>${tr('Naskenuj QR kód, nebo vlož kód či odkaz z jiného zařízení. Postup z kódu se <b>sloučí</b> s postupem v tomto zařízení, o nic nepřijdeš.')}</p>
    <div class="actions left"><button class="btn primary" data-action="scan" data-val="share">${ic('qr')} ${tr('Naskenovat QR kód')}</button></div>
    <label class="field"><span>${tr('Kód postupu')}</span>
      <textarea class="code-area" rows="4" data-bind="shareInput" placeholder="PA1-…">${escHtml(SHARE.input)}</textarea></label>
    <div class="actions left"><button class="btn" data-action="shareLoad">${ic('lupa')} ${tr('Načíst kód')}</button></div>`;
  return modal(`${ic('sponka')} ${tr('Přenos a sdílení postupu')}`, `
    <div class="tabs">${tabs}</div>
    ${SHARE.tab === 'send' ? send : receive}`);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* starší prohlížeč nebo stránka ze souboru */ }
  const area = document.getElementById('share-code');
  if (!area) return false;
  const old = area.value;
  area.value = text; area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.value = old;
  return ok;
}

/** Kód z prvního výskytu v textu (uživatel může vložit celý odkaz nebo e-mail). */
const findCodes = text => [...new Set(String(text).match(CODE_RE) || [])];

/** Sloučí načtený kód do tohoto zařízení a připraví zprávu, co přibylo. */
function mergeEntry(entry) {
  const d = mergeProgress(entry.p);
  const parts = [
    d.stars ? `+${d.stars} ★` : '',
    d.projects ? tr('nové projekty: {n}', { n: d.projects }) : '',
    d.atlas ? tr('nové vzorce: {n}', { n: d.atlas }) : '',
    d.badges ? tr('nové odznaky: {n}', { n: d.badges }) : '',
  ].filter(Boolean);
  SHARE.merged = parts.length ? tr('Postup je sloučený. Přibylo: {what}.', { what: parts.join(', ') }) : tr('Postup je sloučený. Nic nového v kódu nebylo.');
  SHARE.preview = null; SHARE.input = ''; SHARE.code = ''; SHARE.error = '';
}

async function loadSharedCode() {
  SHARE.preview = null; SHARE.error = ''; SHARE.merged = null;
  const codes = findCodes(SHARE.input);
  if (!codes.length) SHARE.error = tr('V textu není žádný kód postupu. Kód začíná znaky PA1-.');
  else {
    try { SHARE.preview = await decodeCode(codes[0]); } catch (err) { SHARE.error = codeError(err); }
  }
  render();
}

// ---------- QR kód: zobrazení a čtení fotoaparátem ----------

/** QR s kódem postupu. Na webu obsahuje odkaz, takže ho přečte i běžný fotoaparát telefonu a otevře hru. */
function qrBox() {
  const svg = qrSvg(location.protocol.startsWith('http') ? codeLink(SHARE.code) : SHARE.code, tr('QR kód s tvým postupem'));
  if (!svg) return `<p class="form-msg bad">${ic('bad')} ${tr('Kód je na QR příliš dlouhý. Použij zkopírování kódu.')}</p>`;
  return `<div class="qr-box">${svg}
    <p class="hint">${tr('V druhém zařízení otevři Nahrát kód → Naskenovat QR kód. Na telefonu ho přečte i běžný fotoaparát.')}</p></div>`;
}

// Okno čtečky žije mimo #app, aby ho překreslení hry nezahodilo i s obrazem z kamery.
const SCAN = { el: null, stream: null, mode: null, timer: 0, last: '', token: 0, forceLib: false };

function loadJsQr() {
  return new Promise((resolve, reject) => {
    if (window.jsQR) { resolve(); return; }
    const el = document.createElement('script');
    el.src = new URL('js/vendor/jsQR.js', document.baseURI).href;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error('script'));
    document.head.appendChild(el);
  });
}

/** Čtečka QR: vestavěná v prohlížeči (Android, Chrome na Macu), jinak knihovna jsQR (iPhone, Firefox). */
async function makeQrReader() {
  if (!SCAN.forceLib && 'BarcodeDetector' in window) {
    try {
      if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
        const det = new BarcodeDetector({ formats: ['qr_code'] });
        return async video => (await det.detect(video)).map(x => x.rawValue);
      }
    } catch { /* použije se knihovna */ }
  }
  await loadJsQr();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return async video => {
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return [];
    canvas.width = w; canvas.height = h;
    ctx.drawImage(video, 0, 0, w, h);
    const r = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
    return r && r.data ? [r.data] : [];
  };
}

function closeScanner() {
  SCAN.token++;
  clearTimeout(SCAN.timer);
  if (SCAN.stream) SCAN.stream.getTracks().forEach(t => t.stop());
  if (SCAN.el) SCAN.el.remove();
  SCAN.el = null; SCAN.stream = null;
}

/** Zpracuje přečtený text. Vrací true, když se má čtení ukončit. */
async function handleScan(text, status) {
  const codes = findCodes(text);
  if (!codes.length) { status(tr('Tohle není QR kód s postupem.'), true); return false; }
  if (SCAN.mode !== 'teacher') {
    // Hráč si o nahrání řekl tlačítkem, takže se postup po přečtení rovnou sloučí.
    closeScanner();
    S.modal = 'share'; SHARE.tab = 'receive'; SHARE.preview = null; SHARE.merged = null; SHARE.input = '';
    try { mergeEntry(await decodeCode(codes[0])); SHARE.error = ''; } catch (err) { SHARE.error = codeError(err); }
    render();
    return true;
  }
  // Učitel skenuje jednoho studenta za druhým, okno zůstává otevřené.
  if (codes[0] === SCAN.last) return false;
  SCAN.last = codes[0];
  try {
    const e = await decodeCode(codes[0]);
    const r = addToClass([e]);
    const name = e.name || tr('(bez jména)');
    const msg = r.added ? tr('{name}: přidáno do seznamu.', { name }) : r.updated ? tr('{name}: aktualizováno.', { name }) : tr('{name}: v seznamu už je novější kód.', { name });
    TEACH.msg = msg; TEACH.bad = false;
    status(`${msg} ${tr('Můžeš naskenovat další kód.')}`);
    render();
  } catch (err) { status(codeError(err), true); }
  return false;
}

async function openScanner(mode) {
  closeScanner();
  const el = document.createElement('div');
  el.className = 'modal-back scan-back';
  el.dataset.action = 'scanClose';
  el.innerHTML = `
    <div class="scan card" role="dialog" aria-label="${tr('Čtení QR kódu')}">
      <div class="modal-head"><h2>${ic('qr')} ${tr('Naskenuj QR kód')}</h2><button class="btn ghost" data-action="scanClose" aria-label="${tr('Zavřít')}">${ic('zavrit')}</button></div>
      <div class="scan-view"><video playsinline muted></video><span class="scan-frame" aria-hidden="true"></span></div>
      <p class="scan-status" role="status">${tr('Spouštím fotoaparát…')}</p>
    </div>`;
  document.body.appendChild(el);
  Object.assign(SCAN, { el, mode, last: '' });
  const token = SCAN.token;
  const alive = () => SCAN.token === token && SCAN.el === el;
  const status = (text, bad = false) => {
    const node = el.querySelector('.scan-status');
    node.textContent = text;
    node.classList.toggle('bad', bad);
  };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    status(tr('Fotoaparát tu není k dispozici. Funguje jen na zabezpečené adrese (https).'), true);
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (err) {
    if (!alive()) return;
    status(err && err.name === 'NotAllowedError' ? tr('Přístup k fotoaparátu je zakázaný. Povol ho v prohlížeči a zkus to znovu.')
      : err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') ? tr('Nenašel jsem žádný fotoaparát.')
        : tr('Fotoaparát se nepodařilo spustit.'), true);
    return;
  }
  if (!alive()) { stream.getTracks().forEach(t => t.stop()); return; }
  SCAN.stream = stream;
  const video = el.querySelector('video');
  video.srcObject = stream;
  try { await video.play(); } catch { /* přehrání spustí až dotyk uživatele */ }
  let reader;
  try { reader = await makeQrReader(); } catch {
    if (alive()) status(tr('Čtečku QR kódů se nepodařilo načíst.'), true);
    return;
  }
  if (!alive()) return;
  status(tr('Namiř fotoaparát na QR kód s postupem, ať zabere většinu obrazu.'));
  const tick = async () => {
    if (!alive()) return;
    let texts = [];
    try { texts = await reader(video); } catch { texts = []; }
    if (!alive()) return;
    for (const text of texts) if (await handleScan(text, status)) return;
    if (alive()) SCAN.timer = setTimeout(tick, 250);
  };
  tick();
}

// Esc zavře jen čtečku (ne dialog pod ní); při odchodu ze stránky se kamera vypne.
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && SCAN.el) { e.stopImmediatePropagation(); closeScanner(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && SCAN.el) closeScanner(); });

// ---------- Kontrola postupu (učitel) ----------

const TEACH = { input: '', msg: '', bad: false, open: null, confirmClear: false };

const getClass = () => {
  const d = loadJSON(CLASS_KEY, null) || {};
  const task = d.task || {};
  return { list: Array.isArray(d.list) ? d.list : [],
    task: { min: task.min || 0, from: task.from || '', useFrom: task.useFrom ?? !!task.from,
      counts: { normal: 0, hard: 0, insane: 0, ...(task.counts || {}) } } };
};
const saveClass = cls => saveJSON(CLASS_KEY, cls);
const studentKey = e => (e.name ? e.name.toLowerCase() : `#${e.t}`);

/** Přidá studenty z kódů do seznamu třídy. Stejné jméno = novější kód nahradí starší. */
function addToClass(entries) {
  const cls = getClass();
  let added = 0, updated = 0, older = 0;
  for (const e of entries) {
    const i = cls.list.findIndex(x => studentKey(x) === studentKey(e));
    if (i < 0) { cls.list.push(e); added++; }
    else if (e.t >= cls.list[i].t) { cls.list[i] = e; updated++; }
    else older++;
  }
  saveClass(cls);
  return { added, updated, older };
}

async function teacherAdd() {
  const codes = findCodes(TEACH.input);
  if (!codes.length) { TEACH.msg = tr('V textu není žádný kód postupu. Kód začíná znaky PA1-.'); TEACH.bad = true; render(); return; }
  const entries = [];
  let broken = 0;
  for (const code of codes) {
    try { entries.push(await decodeCode(code)); } catch { broken++; }
  }
  const r = addToClass(entries);
  TEACH.msg = [
    r.added ? tr('Přidáno: {n}', { n: r.added }) : '',
    r.updated ? tr('Aktualizováno: {n}', { n: r.updated }) : '',
    r.older ? tr('Starší kód přeskočen: {n}', { n: r.older }) : '',
    broken ? tr('Poškozené kódy: {n}', { n: broken }) : '',
  ].filter(Boolean).join(' · ');
  TEACH.bad = !entries.length;
  if (entries.length) TEACH.input = '';
  render();
}

// Úrovně pro zadání „kolik projektů které úrovně“: klíč, ikona, název.
const TASK_LEVELS = [['normal', 'zakladni', () => tr('Základní úroveň')], ['hard', 'narocna', () => tr('Náročná úroveň')], ['insane', 'velmiobtizna', () => tr('Velmi obtížná úroveň')]];
const scLevel = sc => sc.level || 'normal';
const taskActive = task => TASK_LEVELS.some(([lv]) => task.counts[lv] > 0);
/** Datum, od kterého se hry počítají (jen když je zaškrtnuté a vyplněné). */
const taskFromDate = task => (task.useFrom && task.from ? task.from : '');

/**
 * Splnění zadání: kolik projektů které úrovně (task.counts, např. 1 základní a 1 náročný) student
 * dohrál aspoň na task.min hvězd. Se zapnutým datem se počítají jen hry z historie odehrané od toho dne.
 */
function taskCheck(p, task) {
  if (!taskActive(task)) return null;
  const day = taskFromDate(task);
  const from = day ? new Date(`${day}T00:00`).getTime() : 0;
  const ok = id => (from
    ? p.h.some(x => x.id === id && x.at >= from && x.stars >= task.min)
    : task.min ? (p.st[id] ?? -1) >= task.min : p.st[id] !== undefined || p.rec[id] > 0 || p.h.some(x => x.id === id));
  const passed = new Set(SCENARIOS.filter(sc => ok(sc.id)).map(sc => sc.id));
  const levels = TASK_LEVELS.filter(([lv]) => task.counts[lv] > 0).map(([lv, , label]) => ({ lv, label: label(), need: task.counts[lv],
    have: SCENARIOS.filter(sc => scLevel(sc) === lv && passed.has(sc.id)).length }));
  const of = levels.reduce((n, l) => n + l.need, 0);
  const score = levels.reduce((n, l) => n + Math.min(l.have, l.need), 0);
  return { passed, levels, score, of, ok: score === of };
}

/** Slovní rozpis splnění zadání (do detailu, nápovědy u buňky a CSV). */
const taskBreakdown = t => t.levels.map(l => `${l.label}: ${Math.min(l.have, l.need)}/${l.need}`).join(' · ');

/** Shodné hry mezi studenty (stejný projekt ve stejné milisekundě) = nejspíš zkopírovaný kód. */
function sharedGames(list) {
  const out = new Map();
  const sets = list.map(e => new Set(e.p.h.map(x => `${x.id}:${x.at}`)));
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      let n = 0;
      for (const k of sets[i]) if (sets[j].has(k)) n++;
      if (!n) continue;
      for (const [a, b] of [[i, j], [j, i]]) {
        const key = studentKey(list[a]);
        out.set(key, [...(out.get(key) || []), { name: list[b].name || tr('(bez jména)'), n }]);
      }
    }
  }
  return out;
}

const MIN_LABELS = () => [tr('stačí odehrát'), '★', '★★', '★★★'];

function teacherDetail(e, span, taskText) {
  const games = e.p.h.map(x => {
    const sc = SCENARIOS.find(s => s.id === x.id);
    return `<li><span>${fmtDate(x.at, true)}</span><span>${sc.icon} ${sc.name}</span><span>${starRow(x.stars, 'sm')} ${tr('{n} b.', { n: x.score })}${x.failed ? ` · ${tr('projekt selhal')}` : ''}</span></li>`;
  }).join('');
  const badges = BADGES.filter(b => e.p.b[b.id]).map(b => b.name).join(', ');
  return `<tr class="tc-detail"><td colspan="${span}"><div class="tc-detail-in">
    <p class="hint">${tr('kód vytvořen {when}', { when: fmtDate(e.t, true) })}</p>
    ${taskText ? `<h4>${tr('Zadání')}</h4><p>${escHtml(taskText)}</p>` : ''}
    <h4>${tr('Historie her (posledních {n})', { n: HISTORY_MAX })}</h4>
    ${games ? `<ul class="tc-games">${games}</ul>` : `<p class="hint">${tr('V kódu není žádná odehraná hra.')}</p>`}
    <h4>${tr('Odznaky')}</h4>
    <p>${badges || tr('Zatím žádné.')}</p>
  </div></td></tr>`;
}

function teacherScreen() {
  const cls = getClass();
  const { task } = cls;
  const shared = sharedGames(cls.list);
  const list = [...cls.list].sort((a, b) => (!a.name - !b.name) || a.name.localeCompare(b.name, LANG));
  const span = 9 + SCENARIOS.length;
  const rows = list.map(e => {
    const key = studentKey(e);
    const s = progressSummary(e.p);
    const t = taskCheck(e.p, task);
    const dup = shared.get(key);
    const cells = SCENARIOS.map(sc => {
      const st = e.p.st[sc.id];
      const rec = e.p.rec[sc.id] || 0;
      const cls2 = t && task.counts[scLevel(sc)] > 0 && t.passed.has(sc.id) ? 'task done' : '';
      return `<td class="tc-proj ${cls2}">${st !== undefined ? `<b>${st}★</b><small>${rec}</small>` : rec ? `<small>${rec}</small>` : '<span class="none">·</span>'}</td>`;
    }).join('');
    return `
      <tr class="${TEACH.open === key ? 'open' : ''}">
        <th scope="row">${e.name ? escHtml(e.name) : tr('(bez jména)')}
          ${dup ? `<div class="tc-warn">${ic('ok')} ${tr('Shodné hry s: {who}', { who: dup.map(d => `${escHtml(d.name)} (${d.n})`).join(', ') })}</div>` : ''}</th>
        <td class="tc-task ${t ? (t.ok ? 'done' : 'miss') : ''}" ${t ? `title="${escHtml(taskBreakdown(t))}"` : ''}>${t ? `${t.ok ? ic('fajfka') : ic('krizek')} ${t.score}/${t.of}` : '–'}</td>
        <td>${s.rank}</td>
        <td class="num">${s.total}</td>
        <td class="num">${s.played}/${SCENARIOS.length}</td>
        <td class="num">${s.badges}</td>
        <td class="num">${s.atlas}</td>
        <td>${s.last ? fmtDate(s.last) : '–'}</td>
        ${cells}
        <td class="tc-act"><button class="btn ghost" data-action="teacherOpen" data-id="${escHtml(key)}">${TEACH.open === key ? tr('Skrýt') : tr('Detail')}</button><button class="btn ghost" data-action="teacherRemove" data-id="${escHtml(key)}" aria-label="${tr('Odebrat studenta')}" title="${tr('Odebrat studenta')}">${ic('zavrit')}</button></td>
      </tr>
      ${TEACH.open === key ? teacherDetail(e, span, t && taskBreakdown(t)) : ''}`;
  }).join('');
  const active = taskActive(task);
  const done = active ? list.filter(e => taskCheck(e.p, task).ok).length : 0;
  const taskBox = `
    <div class="card">
      <h3>${ic('cil')} ${tr('Zadání cvičení')}</h3>
      <p class="hint">${tr('Zadej, kolik projektů které úrovně mají studenti dohrát a na kolik hvězd. Tabulka pak u každého ukáže, jestli zadání splnil.')}</p>
      <h4>${tr('Počet projektů podle úrovně')}</h4>
      <div class="task-levels">${TASK_LEVELS.map(([lv, icon, label]) => {
    const n = task.counts[lv];
    const max = SCENARIOS.filter(sc => scLevel(sc) === lv).length;
    return `<span class="stepper ${n ? 'on' : ''}">${ic(icon)} <span>${label()}</span>
          <button class="btn sm" data-action="taskCount" data-id="${lv}" data-val="-1" aria-label="${tr('Ubrat')}" ${n <= 0 ? 'disabled' : ''}>−</button>
          <b aria-live="polite">${n}</b>
          <button class="btn sm" data-action="taskCount" data-id="${lv}" data-val="1" aria-label="${tr('Přidat')}" ${n >= max ? 'disabled' : ''}>+</button></span>`;
  }).join('')}</div>
      <div class="task-opts">
        <span class="field-label">${tr('Potřeba:')}</span>
        ${MIN_LABELS().map((l, i) => `<button class="btn toggle sm ${task.min === i ? 'on' : ''}" data-action="taskMin" data-val="${i}" aria-pressed="${task.min === i}">${l}</button>`).join('')}
      </div>
      <div class="task-opts">
        <button class="btn ghost check-btn" data-action="taskUseFrom" role="checkbox" aria-checked="${task.useFrom}">${ic(task.useFrom ? 'box-vybrano' : 'box')} ${tr('Počítat jen hry odehrané od data')}</button>
        ${task.useFrom ? `<label class="field inline"><span class="sr">${tr('Datum')}</span><input type="date" data-bind="taskFrom" data-rerender="1" value="${escHtml(task.from)}"></label>` : ''}
      </div>
      ${taskFromDate(task) ? `<p class="hint">${tr('S datem se hodnotí jen historie her v kódu, tedy posledních {n} her studenta.', { n: HISTORY_MAX })}</p>` : ''}
    </div>`;
  const table = list.length ? `
    <div class="card">
      <div class="tc-head">
        <h3>${ic('tym')} ${tr('Studenti ({n})', { n: list.length })}${active ? ` · ${tr('zadání splnilo {n}', { n: done })}` : ''}</h3>
        <div class="actions left">
          <button class="btn" data-action="teacherCsv">${ic('stahnout')} ${tr('Stáhnout tabulku (CSV)')}</button>
          ${TEACH.confirmClear
    ? `<button class="btn danger" data-action="teacherClear">${tr('Ano, vymazat seznam')}</button><button class="btn" data-action="teacherCancelClear">${tr('Zrušit')}</button>`
    : `<button class="btn ghost" data-action="teacherAskClear">${tr('Vymazat seznam')}</button>`}
        </div>
      </div>
      <div class="tc-scroll">
        <table class="tc">
          <thead><tr>
            <th scope="col">${tr('Student')}</th><th scope="col">${tr('Zadání')}</th><th scope="col">${tr('Pozice')}</th>
            <th scope="col" class="num" title="${tr('Hvězdy celkem')}">★</th><th scope="col" class="num">${tr('Projekty')}</th>
            <th scope="col" class="num">${tr('Odznaky')}</th><th scope="col" class="num">${tr('Vzorce')}</th><th scope="col">${tr('Poslední hra')}</th>
            ${SCENARIOS.map(sc => `<th scope="col" class="tc-proj ${task.counts[scLevel(sc)] > 0 ? 'task' : ''}" title="${escHtml(sc.name)}"><span class="tc-ico">${sc.icon}</span><span class="sr">${sc.name}</span></th>`).join('')}
            <th scope="col"><span class="sr">${tr('Akce')}</span></th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="hint">${tr('U projektů: nejlepší počet hvězd a pod ním nejvyšší body. Zvýrazněné sloupce patří do zadání.')}</p>
    </div>` : `<div class="card"><p class="hint">${tr('Zatím tu není žádný student. Vlož kódy, které ti studenti poslali.')}</p></div>`;
  return `
    <div class="card">
      <h2>${ic('lupa')} ${tr('Kontrola postupu')}</h2>
      <p>${tr('Studenti ve hře vytvoří kód postupu (úvodní obrazovka → Přenést nebo sdílet postup) a pošlou ti ho. Sem ho vložíš a uvidíš, co odehráli. Seznam zůstává jen v tomto prohlížeči.')}</p>
      <label class="field"><span>${tr('Kódy nebo odkazy od studentů')}</span>
        <textarea class="code-area" rows="5" data-bind="teachInput" placeholder="${tr('Vlož jeden nebo víc kódů. Může to být i celý text e-mailů, kódy si najdu.')}">${escHtml(TEACH.input)}</textarea></label>
      <div class="actions left">
        <button class="btn primary" data-action="teacherAdd">${ic('novy')} ${tr('Přidat do seznamu')}</button>
        <button class="btn" data-action="scan" data-val="teacher">${ic('qr')} ${tr('Naskenovat QR kód')}</button>
      </div>
      ${TEACH.msg ? `<p class="form-msg ${TEACH.bad ? 'bad' : 'good'}" role="status">${TEACH.msg}</p>` : ''}
      <p class="hint">${tr('Kód má kontrolní součet proti překlepům a ručním úpravám, ale není to ověřený podpis. Stejné hry u dvou studentů tabulka označí.')}</p>
    </div>
    ${taskBox}
    ${table}
    <p class="teacher-link"><button class="btn ghost" data-action="restart">${tr('Zpět na úvod')}</button></p>`;
}

function classCsv() {
  const cls = getClass();
  const shared = sharedGames(cls.list);
  const sep = LANG === 'cs' ? ';' : ',';
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = [tr('Student'), tr('Kód vytvořen'), tr('Zadání splněno'), tr('Zadání'), tr('Zadání podrobně'), tr('Pozice'), tr('Hvězdy celkem'), tr('Projekty'),
    tr('Odznaky'), tr('Vzorce'), tr('Poslední hra'), ...SCENARIOS.flatMap(sc => [`${sc.name} ★`, `${sc.name} ${tr('body')}`]), tr('Upozornění')];
  const lines = [...cls.list].sort((a, b) => (!a.name - !b.name) || a.name.localeCompare(b.name, LANG)).map(e => {
    const s = progressSummary(e.p);
    const t = taskCheck(e.p, cls.task);
    const dup = shared.get(studentKey(e));
    return [e.name, fmtDate(e.t, true), t ? (t.ok ? tr('ano') : tr('ne')) : '', t ? `${t.score}/${t.of}` : '', t ? taskBreakdown(t) : '', s.rank, s.total, s.played,
      s.badges, s.atlas, s.last ? fmtDate(s.last) : '', ...SCENARIOS.flatMap(sc => [e.p.st[sc.id] ?? '', e.p.rec[sc.id] ?? '']),
      dup ? tr('Shodné hry s: {who}', { who: dup.map(d => `${d.name} (${d.n})`).join(', ') }) : ''];
  });
  return `﻿${[head, ...lines].map(row => row.map(q).join(sep)).join('\r\n')}\r\n`;
}

function downloadText(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- Rámeček na úvodní obrazovce ----------

function shareBox() {
  return `
    <div class="offline-box share-box">
      <h3>${ic('sponka')} ${tr('Postup v jiném zařízení a pro učitele')}</h3>
      <p class="hint">${tr('Postup je uložený jen v tomto prohlížeči. Kódem ho přeneseš do jiného zařízení nebo pošleš učiteli ke kontrole.')}</p>
      <div class="actions left">
        <button class="btn" data-action="share">${ic('sponka')} ${tr('Přenést nebo sdílet postup')}</button>
      </div>
    </div>`;
}

/** Nenápadný odkaz na kontrolu postupu úplně dole na úvodní obrazovce, aby se nepletl hráčům. */
const teacherLink = () => `<p class="teacher-link"><button class="btn ghost" data-action="teacher">${tr('Pro učitele')}</button></p>`;

/** Učitelův prohlížeč = ten, kde už byla kontrola postupu otevřená (seznam třídy je založený). */
const isTeacherBrowser = () => { try { return localStorage.getItem(CLASS_KEY) !== null; } catch { return false; } };

// ---------- Akce (game.js je přidá do ACTIONS) ----------

const SHARE_ACTIONS = {
  share() { S.modal = 'share'; SHARE.copied = ''; SHARE.merged = null; },
  shareTab({ val }) { SHARE.tab = val; SHARE.copied = ''; },
  shareMake() {
    SHARE.name = SHARE.name.replace(/\s+/g, ' ').trim();
    try { localStorage.setItem(NAME_KEY, SHARE.name); } catch { /* nic */ }
    SHARE.copied = '';
    encodeCode(packProgress(readProgress(), SHARE.name)).then(code => { SHARE.code = code; render(); });
  },
  shareCopy({ val }) {
    copyText(val === 'link' ? codeLink(SHARE.code) : SHARE.code).then(ok => {
      SHARE.copied = ok ? (val === 'link' ? tr('Odkaz je zkopírovaný.') : tr('Kód je zkopírovaný.')) : tr('Zkopírovat se nepodařilo, označ kód a zkopíruj ho ručně.');
      render();
    });
  },
  shareLoad() { loadSharedCode(); },
  shareQr() { SHARE.qr = !SHARE.qr; },
  scan({ val }) { openScanner(val); },
  scanClose() { closeScanner(); },
  shareMerge() { if (SHARE.preview) mergeEntry(SHARE.preview); },
  shareAgain() { SHARE.preview = null; SHARE.merged = null; SHARE.error = ''; SHARE.input = ''; },
  shareToClass() {
    if (!SHARE.preview) return;
    const r = addToClass([SHARE.preview]);
    TEACH.msg = r.added ? tr('Přidáno: {n}', { n: 1 }) : r.updated ? tr('Aktualizováno: {n}', { n: 1 }) : tr('Starší kód přeskočen: {n}', { n: 1 });
    TEACH.bad = false;
    SHARE.preview = null; SHARE.input = '';
    S = { screen: 'teacher', sc: null, modal: null };
  },
  teacher() { S = { screen: 'teacher', sc: null, modal: null }; TEACH.msg = ''; TEACH.confirmClear = false; saveClass(getClass()); },
  teacherAdd() { teacherAdd(); },
  teacherOpen({ id }) { TEACH.open = TEACH.open === id ? null : id; },
  teacherRemove({ id }) {
    const cls = getClass();
    cls.list = cls.list.filter(e => studentKey(e) !== id);
    saveClass(cls);
    if (TEACH.open === id) TEACH.open = null;
  },
  teacherAskClear() { TEACH.confirmClear = true; },
  teacherCancelClear() { TEACH.confirmClear = false; },
  teacherClear() { const cls = getClass(); cls.list = []; saveClass(cls); TEACH.confirmClear = false; TEACH.open = null; TEACH.msg = ''; },
  teacherCsv() { downloadText(tr('kontrola-postupu.csv'), classCsv(), 'text/csv;charset=utf-8'); },
  taskCount({ id, val }) {
    const cls = getClass();
    const max = SCENARIOS.filter(sc => scLevel(sc) === id).length;
    cls.task.counts[id] = Math.max(0, Math.min(max, (cls.task.counts[id] || 0) + +val));
    saveClass(cls);
  },
  taskUseFrom() {
    const cls = getClass();
    cls.task.useFrom = !cls.task.useFrom;
    // Při zapnutí se předvyplní dnešek, ať je hned vidět, od kdy se počítá.
    if (cls.task.useFrom && !cls.task.from) { const d = new Date(); cls.task.from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
    saveClass(cls);
  },
  taskMin({ val }) { const cls = getClass(); cls.task.min = +val; saveClass(cls); },
};

// Textová pole: hodnota se průběžně ukládá do stavu, takže přežije překreslení obrazovky.
const SHARE_BINDS = {
  shareName: v => { SHARE.name = v; },
  shareInput: v => { SHARE.input = v; },
  teachInput: v => { TEACH.input = v; },
  taskFrom: v => { const cls = getClass(); cls.task.from = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; saveClass(cls); },
};
for (const type of ['input', 'change']) {
  document.addEventListener(type, e => {
    const el = e.target;
    const bind = el && el.dataset && SHARE_BINDS[el.dataset.bind];
    if (!bind) return;
    bind(el.value);
    if (type === 'change' && el.dataset.rerender) render();
  });
}

/** Odkaz s kódem (#postup=PA1-…) otevře dialog s náhledem postupu. Volá se po startu hry i při změně adresy v otevřené hře. */
function openSharedLink() {
  const m = /[#&]postup=(PA1-[A-Za-z0-9_-]+)/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  S.modal = 'share';
  SHARE.tab = 'receive';
  SHARE.input = m[1];
  loadSharedCode();
}
// Hra už může být v panelu otevřená: odkaz z QR pak změní jen část adresy za # a stránka se nenačte znovu.
addEventListener('hashchange', openSharedLink);
