/* ═══════════════════════════════════════════════════════════════
   VALTER — app.js
═══════════════════════════════════════════════════════════════ */
'use strict';

// ── i18n ─────────────────────────────────────────────────────
const I18N = {
  sr: {
    'nav.dashboard':'Dashboard','nav.films':'Filmovi','nav.archive':'Arhiva',
    'nav.kdm':'KDM Validator','nav.settings':'Podešavanja',
    'sidebar.sub':'Bioskop KC Bar',
    'dash.title':'Dashboard','dash.recent':'Uskoro ističe ključ',
    'stat.active':'Aktivnih filmova','stat.unlocked':'Otkljucanih ključeva',
    'stat.warning':'Upozorenja (≤2 dana)','stat.expired':'Isteklih ključeva',
    'stat.unlimited':'Neograničenih','stat.archive':'U arhivi',
    'films.title':'Filmovi','films.search':'Pretraži filmove...',
    'films.add':'Dodaj Film','films.empty':'Nema filmova. Dodajte prvi film.',
    'filter.all':'Svi','filter.warning':'Upozorenje',
    'filter.expired':'Istekli','filter.ok':'U redu',
    'archive.title':'Arhiva','archive.sub':'Filmovi kojima je istekao ključ ili su ručno arhivirani',
    'archive.empty':'Arhiva je prazna.',
    'col.title':'Naziv Filma','col.format':'Format','col.key':'Ključ',
    'col.from':'Od','col.to':'Do','col.duration':'Trajanje',
    'col.remaining':'Preostalo','col.downloaded':'Skinut',
    'col.ingested':'Injestovan','col.status':'Status','col.note':'Napomena',
    'kdm.title':'KDM Validator','kdm.sub':'Učitajte KDM XML fajl da provjerite ključ i projektor',
    'kdm.open':'Otvori KDM fajl','kdm.drop':'Kliknite "Otvori KDM fajl" ili prevucite XML/KDM ovdje',
    'kdm.dropSub':'Podržani formati: .xml, .kdm (SMPTE ST 430-1)',
    'kdm.addToList':'Dodaj u listu filmova','kdm.filmTitle':'Naziv filma',
    'kdm.projector':'Projektor','kdm.validFrom':'Vrijedi od','kdm.validTo':'Vrijedi do',
    'kdm.duration':'Trajanje ključa','kdm.remaining':'Preostalo',
    'kdm.today':'Danas','kdm.history':'Historija skeniranih KDM-ova',
    'kdm.clearHistory':'Obriši historiju',
    'settings.title':'Podešavanja','settings.lang':'Jezik / Language',
    'settings.theme':'Tema','settings.export':'Izvoz podataka',
    'settings.license':'Licenca','settings.licKey':'Ključ:',
    'settings.machineId':'ID računara:','settings.active':'✔ Aktivna',
    'theme.dark':'Tamna','theme.light':'Svijetla',
    'theme.cinema':'Cinema','theme.blue':'Blue Steel',
    'modal.addFilm':'Dodaj Film','modal.editFilm':'Uredi Film',
    'key.locked':'Zakljucan','key.unlocked':'Otkljucan',
    'key.unlimited':'Otkljucan film — vrijedi NEOGRANIČENO',
    'btn.cancel':'Otkaži','btn.save':'Sačuvaj',
    'status.ok':'U REDU','status.warn':'UPOZORENJE','status.crit':'KRITIČNO',
    'status.exp':'ISTEKAO','status.unlim':'NEOGRANICEN','status.locked':'ZAKLJUCAN',
    'status.archive':'ARHIVA',
    'days':'dana','day':'dan','today':'DANAS','tomorrow':'SUTRA',
    'expired':'Istekao','daysLeft':'dana',
    'unlimited':'Neograniceno','locked':'Zakljucan','unlimited_key':'Neogr.',
  },
  en: {
    'nav.dashboard':'Dashboard','nav.films':'Films','nav.archive':'Archive',
    'nav.kdm':'KDM Validator','nav.settings':'Settings',
    'sidebar.sub':'Cinema KC Bar',
    'dash.title':'Dashboard','dash.recent':'Keys expiring soon',
    'stat.active':'Active films','stat.unlocked':'Unlocked keys',
    'stat.warning':'Warnings (≤2 days)','stat.expired':'Expired keys',
    'stat.unlimited':'Unlimited','stat.archive':'In archive',
    'films.title':'Films','films.search':'Search films...',
    'films.add':'Add Film','films.empty':'No films yet. Add the first one.',
    'filter.all':'All','filter.warning':'Warning',
    'filter.expired':'Expired','filter.ok':'OK',
    'archive.title':'Archive','archive.sub':'Films with expired keys or manually archived',
    'archive.empty':'Archive is empty.',
    'col.title':'Film Title','col.format':'Format','col.key':'Key',
    'col.from':'From','col.to':'To','col.duration':'Duration',
    'col.remaining':'Remaining','col.downloaded':'Downloaded',
    'col.ingested':'Ingested','col.status':'Status','col.note':'Note',
    'kdm.title':'KDM Validator','kdm.sub':'Load a KDM XML file to check the key and projector',
    'kdm.open':'Open KDM File','kdm.drop':'Click "Open KDM File" or drag XML/KDM here',
    'kdm.dropSub':'Supported formats: .xml, .kdm (SMPTE ST 430-1)',
    'kdm.addToList':'Add to film list','kdm.filmTitle':'Film title',
    'kdm.projector':'Projector','kdm.validFrom':'Valid from','kdm.validTo':'Valid to',
    'kdm.duration':'Key duration','kdm.remaining':'Remaining',
    'kdm.today':'Today','kdm.history':'Scanned KDM History',
    'kdm.clearHistory':'Clear history',
    'settings.title':'Settings','settings.lang':'Language / Jezik',
    'settings.theme':'Theme','settings.export':'Export data',
    'settings.license':'License','settings.licKey':'Key:',
    'settings.machineId':'Machine ID:','settings.active':'✔ Active',
    'theme.dark':'Dark','theme.light':'Light',
    'theme.cinema':'Cinema','theme.blue':'Blue Steel',
    'modal.addFilm':'Add Film','modal.editFilm':'Edit Film',
    'key.locked':'Locked','key.unlocked':'Unlocked',
    'key.unlimited':'Unlocked film — UNLIMITED validity',
    'btn.cancel':'Cancel','btn.save':'Save',
    'status.ok':'OK','status.warn':'WARNING','status.crit':'CRITICAL',
    'status.exp':'EXPIRED','status.unlim':'UNLIMITED','status.locked':'LOCKED',
    'status.archive':'ARCHIVE',
    'days':'days','day':'day','today':'TODAY','tomorrow':'TOMORROW',
    'expired':'Expired','daysLeft':'days',
    'unlimited':'Unlimited','locked':'Locked','unlimited_key':'Unlim.',
  }
};

let lang = 'sr';
let films = [];
let editIndex = -1;
let currentFilter = 'all';
let currentKdm = null;

// ── Helpers ────────────────────────────────────────────────────
const t = (key) => (I18N[lang] || I18N.sr)[key] || key;
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const el = (id) => document.getElementById(id);

function applyI18n() {
  $$('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = t(el.dataset.placeholderI18n || key);
    } else {
      el.textContent = t(key);
    }
  });
  $$('[data-placeholder-i18n]').forEach(el => {
    el.placeholder = t(el.dataset.placeholderI18n);
  });
}

function daysBetween(from, to) {
  return Math.round((new Date(to) - new Date(from)) / 86400000);
}

function parseDate(str) {
  if (!str) return null;
  const [d,m,y] = str.split('.').map(Number);
  if (d && m && y) return new Date(y, m-1, d);
  return new Date(str);
}

function daysUntil(film) {
  if (!film.kljucOtkljucan || film.bezOgranicenja) return 99999;
  const to = parseDate(film.isticaKljuca);
  if (!to) return 99999;
  return Math.round((to - new Date()) / 86400000);
}

function filmStatus(film) {
  if (film.uArhivi)          return 'archive';
  if (!film.kljucOtkljucan)  return 'locked';
  if (film.bezOgranicenja)   return 'unlimited';
  const d = daysUntil(film);
  if (d < 0)  return 'expired';
  if (d <= 1) return 'critical';
  if (d <= 2) return 'warning';
  return 'ok';
}

function statusBadge(film) {
  const st = filmStatus(film);
  const map = {
    ok:       ['badge-ok',     t('status.ok')],
    warning:  ['badge-warn',   t('status.warn')],
    critical: ['badge-crit',   t('status.crit')],
    expired:  ['badge-exp',    t('status.exp')],
    unlimited:['badge-unlim',  t('status.unlim')],
    locked:   ['badge-locked', t('status.locked')],
    archive:  ['badge-locked', t('status.archive')],
  };
  const [cls, label] = map[st] || ['badge-locked', st];
  return `<span class="status-badge ${cls}">${label}</span>`;
}

function remainingText(film) {
  if (!film.kljucOtkljucan) return '<span class="text2">—</span>';
  if (film.bezOgranicenja)   return `<span style="color:var(--purple)">∞</span>`;
  const d = daysUntil(film);
  if (d < 0)  return `<span style="color:var(--red)">${t('expired')} ${-d}d</span>`;
  if (d === 0) return `<span style="color:var(--red);font-weight:700">${t('today')}</span>`;
  if (d === 1) return `<span style="color:#f97316;font-weight:700">${t('tomorrow')}</span>`;
  if (d <= 2)  return `<span style="color:var(--amber);font-weight:700">${d} ${t('days')}</span>`;
  if (d <= 7)  return `<span style="color:var(--amber)">${d} ${t('days')}</span>`;
  return `<span style="color:var(--green)">${d} ${t('days')}</span>`;
}

function boolHtml(val) {
  return val
    ? `<span class="bool-yes">✔ ${t('key.unlocked').split(' ')[0] === 'U' ? 'Da' : 'Yes'}</span>`
    : `<span class="bool-no">✘ ${lang==='sr'?'Ne':'No'}</span>`;
}

function showToast(msg, type='success') {
  const t = el('toast');
  t.textContent = msg;
  t.className = `toast ${type}`;
  t.style.display = 'block';
  setTimeout(() => { t.style.display = 'none'; }, 3000);
}

// ── Navigation ─────────────────────────────────────────────────
function navigate(page) {
  $$('.nav-item').forEach(a => a.classList.remove('active'));
  $$('.page').forEach(p => p.classList.remove('active'));
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  el(`page-${page}`)?.classList.add('active');

  if (page === 'dashboard') renderDashboard();
  if (page === 'films')     renderFilms();
  if (page === 'archive')   renderArchive();
  if (page === 'settings')  renderSettings();
  if (page === 'kdm')       renderKdmHistory();
}

// ── Films table ────────────────────────────────────────────────
function getFilteredFilms() {
  const q = el('searchInput')?.value.toLowerCase() || '';
  return films.filter(f => {
    if (f.uArhivi) return false;
    if (q && !f.naziv.toLowerCase().includes(q)) return false;
    const st = filmStatus(f);
    if (currentFilter === 'warning') return ['warning','critical','expired'].includes(st);
    if (currentFilter === 'expired') return st === 'expired';
    if (currentFilter === 'ok')      return st === 'ok' || st === 'unlimited';
    return true;
  });
}

function renderFilms() {
  const list = getFilteredFilms();
  const tbody = el('filmsBody');
  el('filmsEmpty').style.display = list.length ? 'none' : 'block';
  if (!list.length) { tbody.innerHTML = ''; updateFooter(); return; }

  tbody.innerHTML = list.map((f, i) => {
    const realIdx = films.indexOf(f);
    const st = filmStatus(f);
    const stCls = {ok:'st-ok',warning:'st-warn',critical:'st-crit',expired:'st-exp',
                   unlimited:'st-unlim',locked:'st-locked'}[st] || '';
    const kTxt = !f.kljucOtkljucan ? `<span style="color:var(--text3)">🔒 ${t('locked')}</span>`
               : f.bezOgranicenja  ? `<span style="color:var(--purple)">∞ ${t('unlimited_key')}</span>`
                                   : `<span style="color:var(--green)">🔓 ${t('key.unlocked')}</span>`;
    const traj = !f.kljucOtkljucan ? '—'
               : f.bezOgranicenja  ? '∞'
               : (f.datumOd && f.isticaKljuca)
                 ? daysBetween(parseDate(f.datumOd), parseDate(f.isticaKljuca)) + 'd'
                 : '—';
    return `<tr class="${stCls}" data-idx="${realIdx}">
      <td><strong>${f.naziv}</strong></td>
      <td><span style="color:${f.format.includes('4K')?'var(--purple)':'var(--accent2)'};font-weight:600">${f.format}</span></td>
      <td>${kTxt}</td>
      <td style="color:var(--text2)">${(!f.kljucOtkljucan||f.bezOgranicenja)?'—':(f.datumOd||'—')}</td>
      <td style="color:var(--text2)">${(!f.kljucOtkljucan||f.bezOgranicenja)?'—':(f.isticaKljuca||'—')}</td>
      <td style="color:var(--text2)">${traj}</td>
      <td>${remainingText(f)}</td>
      <td>${boolHtml(f.filmSkinut)}</td>
      <td>${boolHtml(f.filmInjestovan)}</td>
      <td>${statusBadge(f)}</td>
      <td style="color:var(--text3);max-width:150px;overflow:hidden;text-overflow:ellipsis">${f.napomena||''}</td>
      <td>
        <div class="row-actions">
          <button class="btn-icon" onclick="openEditFilm(${realIdx})" title="Uredi">✎</button>
          <button class="btn-icon" onclick="archiveFilm(${realIdx})" title="Arhiviraj">📁</button>
          <button class="btn-icon del" onclick="deleteFilm(${realIdx})" title="Obriši">✕</button>
        </div>
      </td>
    </tr>`;
  }).join('');
  updateFooter();
}

function updateFooter() {
  const active = films.filter(f => !f.uArhivi).length;
  const warn   = films.filter(f => !f.uArhivi && ['warning','critical'].includes(filmStatus(f))).length;
  const exp    = films.filter(f => !f.uArhivi && filmStatus(f)==='expired').length;
  el('tableFooter').textContent =
    `${lang==='sr'?'Aktivnih':'Active'}: ${active}  |  ${lang==='sr'?'Upozorenja':'Warnings'}: ${warn}  |  ${lang==='sr'?'Isteklih':'Expired'}: ${exp}`;
}

function renderArchive() {
  const list = films.filter(f => f.uArhivi);
  el('archiveEmpty').style.display = list.length ? 'none' : 'block';
  if (!list.length) { el('archiveBody').innerHTML = ''; return; }
  el('archiveBody').innerHTML = list.map((f,i) => {
    const realIdx = films.indexOf(f);
    return `<tr class="st-locked" data-idx="${realIdx}">
      <td><strong>${f.naziv}</strong></td>
      <td>${f.format}</td>
      <td>${f.kljucOtkljucan?(f.bezOgranicenja?t('unlimited'):t('key.unlocked')):t('locked')}</td>
      <td style="color:var(--text3)">${f.datumOd||'—'}</td>
      <td style="color:var(--text3)">${f.isticaKljuca||'—'}</td>
      <td><span class="status-badge badge-locked">${t('status.archive')}</span></td>
      <td style="color:var(--text3)">${f.napomena||''}</td>
      <td>
        <div class="row-actions">
          <button class="btn-icon" onclick="restoreFilm(${realIdx})" title="${lang==='sr'?'Vrati':'Restore'}">↩</button>
          <button class="btn-icon del" onclick="deleteFilm(${realIdx})" title="${lang==='sr'?'Obriši':'Delete'}">✕</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

// ── Dashboard ──────────────────────────────────────────────────
function renderDashboard() {
  const active   = films.filter(f=>!f.uArhivi);
  const unlocked = active.filter(f=>f.kljucOtkljucan && !f.bezOgranicenja);
  const warning  = active.filter(f=>['warning','critical'].includes(filmStatus(f)));
  const expired  = active.filter(f=>filmStatus(f)==='expired');
  const unlimited= active.filter(f=>f.bezOgranicenja);
  const archive  = films.filter(f=>f.uArhivi);

  el('statTotal').textContent     = active.length;
  el('statUnlocked').textContent  = unlocked.length;
  el('statWarning').textContent   = warning.length;
  el('statExpired').textContent   = expired.length;
  el('statUnlimited').textContent = unlimited.length;
  el('statArchive').textContent   = archive.length;

  // Date
  const now = new Date();
  el('dashDate').textContent = now.toLocaleDateString(lang==='sr'?'sr-BA':'en-GB',
    { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  // Alert banner
  const banner = el('alertBanner');
  if (expired.length > 0) {
    banner.className = 'alert-banner';
    banner.style.display = 'block';
    el('alertText').textContent = `❌  ${expired.length} ${lang==='sr'?'film(a) ima istekao ključ':'film(s) have expired key'}: ${expired.map(f=>f.naziv).join(', ')}`;
  } else if (warning.length > 0) {
    banner.className = 'alert-banner amber';
    banner.style.display = 'block';
    el('alertText').textContent = `⚠  ${warning.length} ${lang==='sr'?'ključ(eva) uskoro ističe':'key(s) expiring soon'}: ${warning.map(f=>`${f.naziv} (${daysUntil(f)}d)`).join(', ')}`;
  } else {
    banner.style.display = 'none';
  }

  // Update nav badge
  const totalWarn = warning.length + expired.length;
  const badge = el('badgeWarning');
  badge.style.display = totalWarn > 0 ? 'flex' : 'none';
  badge.textContent = totalWarn;
  const archBadge = el('badgeArchive');
  archBadge.style.display = archive.length > 0 ? 'flex' : 'none';
  archBadge.textContent = archive.length;

  // Expiring soon cards
  const expiring = active
    .filter(f => f.kljucOtkljucan && !f.bezOgranicenja && daysUntil(f) >= 0 && daysUntil(f) <= 14)
    .sort((a,b) => daysUntil(a) - daysUntil(b))
    .slice(0, 6);

  const container = el('dashExpiring');
  if (!expiring.length) {
    container.innerHTML = `<div style="color:var(--text3);font-size:13px;padding:16px 0">
      ✔  ${lang==='sr'?'Nema filmova sa ključevima koji uskoro ističu.':'No films with expiring keys.'}
    </div>`;
    return;
  }
  container.innerHTML = expiring.map(f => {
    const d = daysUntil(f);
    const color = d <= 1 ? 'var(--red)' : d <= 2 ? '#f97316' : 'var(--amber)';
    return `<div class="dash-card" onclick="navigate('films')">
      <div class="dash-card-dot" style="background:${color}"></div>
      <div>
        <div class="dash-card-title">${f.naziv}</div>
        <div class="dash-card-sub">${f.format} · ${f.isticaKljuca}</div>
      </div>
      <div class="dash-card-remaining" style="color:${color}">
        ${d===0?t('today'):d===1?t('tomorrow'):d+'d'}
      </div>
    </div>`;
  }).join('');
}

// ── Film CRUD ──────────────────────────────────────────────────
function openAddFilm() {
  editIndex = -1;
  el('modalTitle').textContent = t('modal.addFilm');
  el('fNaziv').value = '';
  el('fFormat').value = '2K Scope';
  el('fOtkljucan').checked = false;
  el('fBezOgr').checked = false;
  el('fOd').value = '';
  el('fDo').value = '';
  el('fSkinut').checked = false;
  el('fInjestovan').checked = false;
  el('fNapomena').value = '';
  updateModalFields();
  el('filmModal').style.display = 'flex';
  el('fNaziv').focus();
}

function openEditFilm(idx) {
  editIndex = idx;
  const f = films[idx];
  el('modalTitle').textContent = t('modal.editFilm');
  el('fNaziv').value = f.naziv || '';
  el('fFormat').value = f.format || '2K Scope';
  el('fOtkljucan').checked = !!f.kljucOtkljucan;
  el('fBezOgr').checked = !!f.bezOgranicenja;

  if (f.datumOd) {
    const [d,m,y] = f.datumOd.split('.');
    el('fOd').value = y && m && d ? `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}` : '';
  } else el('fOd').value = '';

  if (f.isticaKljuca) {
    const [d,m,y] = f.isticaKljuca.split('.');
    el('fDo').value = y && m && d ? `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}` : '';
  } else el('fDo').value = '';

  el('fSkinut').checked = !!f.filmSkinut;
  el('fInjestovan').checked = !!f.filmInjestovan;
  el('fNapomena').value = f.napomena || '';
  updateModalFields();
  el('filmModal').style.display = 'flex';
}

function closeModal() {
  el('filmModal').style.display = 'none';
}

function saveFilm() {
  const naziv = el('fNaziv').value.trim();
  if (!naziv) { el('fNaziv').focus(); return; }

  const fmtDate = (v) => {
    if (!v) return '';
    const d = new Date(v);
    return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
  };

  const film = {
    naziv,
    format: el('fFormat').value,
    kljucOtkljucan: el('fOtkljucan').checked,
    bezOgranicenja: el('fBezOgr').checked,
    datumOd:     fmtDate(el('fOd').value),
    isticaKljuca: fmtDate(el('fDo').value),
    filmSkinut:    el('fSkinut').checked,
    filmInjestovan: el('fInjestovan').checked,
    napomena: el('fNapomena').value.trim(),
    uArhivi: editIndex >= 0 ? (films[editIndex].uArhivi || false) : false,
  };

  if (editIndex >= 0) films[editIndex] = film;
  else films.push(film);

  saveFilms();
  closeModal();
  renderFilms();
  renderDashboard();
  showToast(editIndex >= 0
    ? (lang==='sr'?'Film ažuriran':'Film updated')
    : (lang==='sr'?'Film dodan':'Film added'));
}

async function archiveFilm(idx) {
  films[idx].uArhivi = true;
  await saveFilms();
  renderFilms();
  renderDashboard();
  showToast(lang==='sr'?'Film premješten u arhivu':'Film moved to archive');
}

async function restoreFilm(idx) {
  films[idx].uArhivi = false;
  await saveFilms();
  renderArchive();
  renderDashboard();
  showToast(lang==='sr'?'Film vraćen u aktivne':'Film restored');
}

async function deleteFilm(idx) {
  if (!confirm(lang==='sr'?`Obrisati film "${films[idx].naziv}"?`:`Delete film "${films[idx].naziv}"?`)) return;
  films.splice(idx, 1);
  await saveFilms();
  renderFilms();
  renderArchive();
  renderDashboard();
}

async function saveFilms() {
  await window.api.filmsSave(films);
}

function updateModalFields() {
  const otk = el('fOtkljucan').checked;
  const boj = el('fBezOgr').checked;
  el('fOtkljucanLabel').textContent = otk ? t('key.unlocked') : t('key.locked');
  el('fieldOd').style.opacity = (!otk || boj) ? '0.4' : '1';
  el('fieldDo').style.opacity = (!otk || boj) ? '0.4' : '1';
  el('fieldOd').style.pointerEvents = (!otk || boj) ? 'none' : 'auto';
  el('fieldDo').style.pointerEvents = (!otk || boj) ? 'none' : 'auto';
  updateDuration();
}

function updateDuration() {
  const od = el('fOd').value, doo = el('fDo').value;
  const div = el('durationDisplay');
  if (el('fBezOgr').checked) { div.textContent = t('unlimited'); div.style.color='var(--purple)'; return; }
  if (!el('fOtkljucan').checked) { div.textContent = ''; return; }
  if (!od || !doo) { div.textContent = ''; return; }
  const days = daysBetween(new Date(od), new Date(doo));
  if (days < 0) { div.style.color='var(--red)'; div.textContent = lang==='sr'?'Datum "Do" mora biti nakon datuma "Od"!':'"To" date must be after "From" date!'; }
  else { div.style.color='var(--green)'; div.textContent = `${lang==='sr'?'Trajanje':'Duration'}: ${days} ${t('days')} — ${el('fOd').value.split('-').reverse().join('.')} → ${el('fDo').value.split('-').reverse().join('.')}`; }
}

// ── KDM ───────────────────────────────────────────────────────
async function openKDM() {
  const result = await window.api.kdmOpen();
  if (!result) return;
  currentKdm = result;
  displayKdm(result);
  addKdmHistory(result);
}

function displayKdm(kdm) {
  el('kdmEmpty').style.display = 'none';
  el('kdmResult').style.display = 'block';

  el('kdmTitle').textContent     = kdm.title     || '—';
  el('kdmProjector').textContent = kdm.projector || '—';
  el('kdmFrom').textContent      = kdm.validFrom || '—';
  el('kdmTo').textContent        = kdm.validTo   || '—';

  const now   = new Date();
  const from  = parseDate(kdm.validFrom);
  const to    = parseDate(kdm.validTo);

  let status = 'ok', statusText = '', statusColor = 'var(--green)';

  if (from && to) {
    const totalDays = daysBetween(from, to);
    const elapsedDays = daysBetween(from, now);
    const remaining = Math.round((to - now) / 86400000);

    el('kdmDuration').textContent = `${totalDays} ${t('days')}`;

    if (remaining < 0) {
      status='expired'; statusColor='var(--red)';
      statusText = lang==='sr'?`Ključ je istekao prije ${-remaining} dana`:`Key expired ${-remaining} days ago`;
      el('kdmRemaining').innerHTML = `<span style="color:var(--red);font-weight:700">${lang==='sr'?'ISTEKAO':'EXPIRED'}</span>`;
    } else if (remaining===0) {
      status='critical'; statusColor='var(--red)';
      statusText = lang==='sr'?'Ključ ističe DANAS!':'Key expires TODAY!';
      el('kdmRemaining').innerHTML = `<span style="color:var(--red);font-weight:700">${t('today')}</span>`;
    } else if (remaining<=2) {
      status='warning'; statusColor='var(--amber)';
      statusText = lang==='sr'?`Ključ ističe za ${remaining} dan(a)!`:`Key expires in ${remaining} day(s)!`;
      el('kdmRemaining').innerHTML = `<span style="color:var(--amber);font-weight:700">${remaining} ${t('days')}</span>`;
    } else if (now < from) {
      status='future'; statusColor='var(--purple)';
      statusText = lang==='sr'?`Ključ počinje za ${-remaining} dana`:`Key starts in ${-remaining} days`;
      el('kdmRemaining').textContent = `${Math.round((from-now)/86400000)} ${t('days')}`;
    } else {
      statusText = lang==='sr'?`Ključ vrijedi još ${remaining} dana`:`Key valid for ${remaining} more days`;
      el('kdmRemaining').innerHTML = `<span style="color:var(--green);font-weight:700">${remaining} ${t('days')}</span>`;
    }

    // Timeline
    const pct = Math.max(0, Math.min(100, (elapsedDays / totalDays) * 100));
    el('kdmTimelineFill').style.width = pct + '%';
    el('kdmTimelineNow').style.left = pct + '%';
    el('kdmTimelineFrom').textContent = kdm.validFrom;
    el('kdmTimelineTo').textContent   = kdm.validTo;
    el('kdmTimelineFill').style.background =
      status==='expired'  ? 'var(--red)' :
      status==='warning'  ? 'var(--amber)' :
      `linear-gradient(90deg, var(--accent), var(--green))`;
  } else {
    el('kdmDuration').textContent  = '—';
    el('kdmRemaining').textContent = '—';
  }

  el('kdmStatusDot').style.background = statusColor;
  el('kdmStatusText').textContent = statusText;
  el('kdmStatusText').style.color = statusColor;
}

function addKdmHistory(kdm) {
  let history = JSON.parse(localStorage.getItem('kdmHistory')||'[]');
  history.unshift({ ...kdm, scannedAt: new Date().toISOString() });
  history = history.slice(0, 20);
  localStorage.setItem('kdmHistory', JSON.stringify(history));
  renderKdmHistory();
}

function renderKdmHistory() {
  const history = JSON.parse(localStorage.getItem('kdmHistory')||'[]');
  const cont = el('kdmHistory');
  if (!history.length) {
    cont.innerHTML = `<div style="color:var(--text3);font-size:12px">${lang==='sr'?'Nema skeniranih KDM-ova.':'No scanned KDMs.'}</div>`;
    return;
  }
  cont.innerHTML = history.map(h => {
    const to = parseDate(h.validTo);
    const remaining = to ? Math.round((to - new Date()) / 86400000) : null;
    const color = remaining === null ? 'var(--text3)'
                : remaining < 0 ? 'var(--red)'
                : remaining <= 2 ? 'var(--amber)'
                : 'var(--green)';
    return `<div class="kdm-history-item">
      <div class="kdm-history-dot" style="background:${color}"></div>
      <div>
        <div class="kdm-history-title">${h.title||'—'}</div>
        <div style="font-size:11px;color:var(--text3)">${h.projector||'—'}</div>
      </div>
      <div class="kdm-history-dates">
        ${h.validFrom||'—'} → ${h.validTo||'—'}
        ${remaining!==null ? `<span style="color:${color};font-weight:700;margin-left:8px">${remaining<0?'Istekao':remaining+'d'}</span>` : ''}
      </div>
    </div>`;
  }).join('');
}

// ── Settings ────────────────────────────────────────────────────
function renderSettings() {
  window.api.licenseMachineId().then(mid => {
    el('settingsMachineId').textContent = mid;
  });
  window.api.configGet('license.key','').then(k => {
    el('settingsLicKey').textContent = k || '—';
  });

  // Sync toggles
  $$('#langToggle .toggle-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.val === lang);
  });
  $$('#themePicker .theme-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === currentTheme);
  });
}

// ── Theme ────────────────────────────────────────────────────
let currentTheme = 'dark';

function setTheme(theme) {
  currentTheme = theme;
  document.body.className = theme === 'dark' ? '' : `theme-${theme}`;
  window.api.configSet('ui.theme', theme);
  $$('#themePicker .theme-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === theme);
  });
}

// ── Export ──────────────────────────────────────────────────────
async function exportPDF() {
  const { jsPDF } = window.jspdf || {};
  if (!jsPDF) { alert('jsPDF not available'); return; }

  const result = await window.api.saveDialog({
    title: 'Izvezi PDF',
    defaultPath: `Valter_${new Date().toLocaleDateString('sr-BA').replace(/\./g,'-')}.pdf`,
    filters: [{ name:'PDF', extensions:['pdf'] }]
  });
  if (result.canceled) return;

  const doc = new jsPDF('landscape','mm','a4');
  const W = 297, pageH = 210;

  // Header
  doc.setFillColor(15,23,42);
  doc.rect(0,0,W,20,'F');
  doc.setFillColor(212,175,55);
  doc.rect(0,0,2,20,'F');
  doc.setFillColor(37,99,235);
  doc.rect(0,20,W,0.7,'F');
  doc.setTextColor(96,165,250);
  doc.setFontSize(16); doc.setFont('helvetica','bold');
  doc.text('VALTER', 8, 9);
  doc.setFontSize(8); doc.setFont('helvetica','normal');
  doc.setTextColor(80,110,170);
  doc.text('Program za evidenciju filmova i kljuceva za bioskop — KC Bar', 8, 15);
  doc.setTextColor(60,90,140);
  doc.text(new Date().toLocaleString('sr-BA'), W-8, 9, {align:'right'});

  // Table
  let y = 26;
  const headers = [t('col.title'),t('col.format'),t('col.key'),t('col.from'),t('col.to'),t('col.duration'),t('col.remaining'),t('col.downloaded'),t('col.ingested'),t('col.status')];
  const colW = [52,17,20,19,19,18,20,14,14,22];
  const rowH = 7;

  // Header row
  doc.setFillColor(25,38,70);
  doc.rect(0,y,W,rowH,'F');
  doc.setFillColor(37,99,235); doc.rect(0,y+rowH-0.5,W,0.5,'F');
  doc.setTextColor(130,165,220); doc.setFontSize(6); doc.setFont('helvetica','bold');
  let cx = 2;
  headers.forEach((h,i) => { doc.text(h.toUpperCase(), cx, y+4.5); cx += colW[i]; });
  y += rowH;

  // Data rows
  const activeFilms = films.filter(f=>!f.uArhivi);
  doc.setFontSize(7); doc.setFont('helvetica','normal');
  let alt = false;
  for (const f of activeFilms) {
    if (y + rowH > pageH - 10) { doc.addPage('a4','landscape'); y = 10; }
    const st = filmStatus(f);
    const bgMap = {ok:[240,253,244],warning:[254,252,232],critical:[255,247,237],expired:[254,242,242],unlimited:[250,245,255],locked:[248,250,252]};
    const bg = bgMap[st]||[248,250,252];
    if (alt) bg[0]=Math.max(0,bg[0]-5);
    doc.setFillColor(...bg);
    doc.rect(0,y,W,rowH,'F');
    const accMap = {ok:[34,197,94],warning:[234,179,8],critical:[249,115,22],expired:[239,68,68],unlimited:[168,85,247],locked:[148,163,184]};
    const acc = accMap[st]||[148,163,184];
    doc.setFillColor(...acc); doc.rect(0,y,1.5,rowH,'F');
    doc.setFillColor(210,220,235); doc.rect(0,y+rowH-0.2,W,0.2,'F');

    const d = daysUntil(f);
    const pre = !f.kljucOtkljucan?'—':f.bezOgranicenja?'Neogr.':d<0?`Isteklo ${-d}d`:d===0?'DANAS':d===1?'SUTRA':`${d}d`;
    const kl  = !f.kljucOtkljucan?'Zakljucan':f.bezOgranicenja?'Neogr.':'Otkljucan';
    const traj= !f.kljucOtkljucan?'—':f.bezOgranicenja?'∞':(f.datumOd&&f.isticaKljuca?`${daysBetween(parseDate(f.datumOd),parseDate(f.isticaKljuca))}d`:'—');

    const stLabel = {ok:'U REDU',warning:'UPOZ.',critical:'KRIT.',expired:'ISTEKAO',unlimited:'NEOGR.',locked:'ZAKLJ.'}[st];
    const vals = [f.naziv,f.format,kl,f.datumOd||'—',f.isticaKljuca||'—',traj,pre,f.filmSkinut?'Da':'Ne',f.filmInjestovan?'Da':'Ne',stLabel];

    cx = 2;
    vals.forEach((v,i) => {
      if (i===9) { doc.setTextColor(...acc); doc.setFont('helvetica','bold'); }
      else if (i===7||i===8) { doc.setTextColor(v==='Da'?21:185,v==='Da'?128:28,v==='Da'?61:28); doc.setFont('helvetica','bold'); }
      else if (i===0) { doc.setTextColor(15,23,42); doc.setFont('helvetica','bold'); }
      else { doc.setTextColor(51,65,85); doc.setFont('helvetica','normal'); }
      const text = doc.splitTextToSize(String(v), colW[i]-1);
      doc.text(text[0]||'', cx, y+4.5);
      cx += colW[i];
    });
    y += rowH; alt = !alt;
  }

  // Footer
  doc.setFillColor(241,245,249); doc.rect(0,pageH-8,W,8,'F');
  doc.setFillColor(200,215,235); doc.rect(0,pageH-8,W,0.3,'F');
  doc.setTextColor(120,145,185); doc.setFontSize(6); doc.setFont('helvetica','normal');
  doc.text('Valter — Program za evidenciju filmova i kljuceva za bioskop — KC Bar', 4, pageH-3);
  doc.text(new Date().toLocaleString('sr-BA'), W-4, pageH-3, {align:'right'});

  const buf = doc.output('arraybuffer');
  await window.api.fileWrite(result.filePath, Buffer.from(buf).toString('binary'));
  showToast('PDF sačuvan!', 'success');
  window.api.openPath(result.filePath);
}

async function exportCSV() {
  const result = await window.api.saveDialog({
    title: 'Izvezi CSV',
    defaultPath: `Valter_${new Date().toLocaleDateString('sr-BA').replace(/\./g,'-')}.csv`,
    filters: [{ name:'CSV', extensions:['csv'] }]
  });
  if (result.canceled) return;
  let csv = '\ufeff'; // BOM
  csv += [t('col.title'),t('col.format'),t('col.key'),'Bez ogr.',t('col.from'),t('col.to'),'Trajanje','Preostalo',t('col.downloaded'),t('col.ingested'),'Arhiva',t('col.note')].join(';') + '\n';
  for (const f of films) {
    const d = daysUntil(f);
    csv += [
      `"${f.naziv}"`, f.format,
      f.kljucOtkljucan?(lang==='sr'?'Da':'Yes'):(lang==='sr'?'Ne':'No'),
      f.bezOgranicenja?(lang==='sr'?'Da':'Yes'):(lang==='sr'?'Ne':'No'),
      f.datumOd||'', f.isticaKljuca||'',
      f.bezOgranicenja?'Neogr.':(f.datumOd&&f.isticaKljuca?daysBetween(parseDate(f.datumOd),parseDate(f.isticaKljuca))+'':'—'),
      f.bezOgranicenja?'Neogr.':d<0?`Isteklo ${-d}d`:d+'d',
      f.filmSkinut?(lang==='sr'?'Da':'Yes'):(lang==='sr'?'Ne':'No'),
      f.filmInjestovan?(lang==='sr'?'Da':'Yes'):(lang==='sr'?'Ne':'No'),
      f.uArhivi?(lang==='sr'?'Da':'Yes'):(lang==='sr'?'Ne':'No'),
      `"${f.napomena||''}"`
    ].join(';') + '\n';
  }
  await window.api.fileWrite(result.filePath, csv);
  showToast('CSV sačuvan!', 'success');
}

// ── Licence Screen ─────────────────────────────────────────────
async function checkLicense() {
  const ok = await window.api.licenseCheck();
  if (ok) { showApp(); return; }

  el('licenseScreen').style.display = 'flex';
  const mid = await window.api.licenseMachineId();
  el('machineIdDisplay').textContent = mid;

  el('licenseKeyInput').addEventListener('input', e => {
    let v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g,'');
    // Auto-format
    const bare = v.replace(/-/g,'');
    let fmt = '';
    for (let i=0;i<bare.length&&i<25;i++) {
      if (i===5||i===10||i===15||i===20) fmt+='-';
      fmt+=bare[i];
    }
    e.target.value = fmt;
    const valid = /^VALTR-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(fmt);
    el('activateBtn').disabled = !valid;
    el('licenseStatus').textContent = fmt.length===0?'':valid?'✔  Ključ je validan':'✕  Ključ nije validan. Provjerite unos.';
    el('licenseStatus').className = 'license-status ' + (fmt.length===0?'':valid?'status-ok':'status-err');
  });

  el('activateBtn').addEventListener('click', async () => {
    const key = el('licenseKeyInput').value.trim();
    const result = await window.api.licenseActivate(key);
    if (result === 0) {
      el('licenseStatus').textContent = '✔  Aktivacija uspješna!';
      el('licenseStatus').className = 'license-status status-ok';
      setTimeout(() => showApp(), 1000);
    } else {
      el('licenseStatus').textContent = '✕  Greška. Provjerite ključ.';
      el('licenseStatus').className = 'license-status status-err';
    }
  });
}

function showApp() {
  el('licenseScreen').style.display = 'none';
  el('app').style.display = 'block';
}

// ── Init ───────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  // Load config
  lang         = await window.api.configGet('ui.language','sr');
  currentTheme = await window.api.configGet('ui.theme','dark');
  setTheme(currentTheme);
  applyI18n();

  // Load films
  films = await window.api.filmsLoad();

  // Nav
  $$('.nav-item').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      navigate(a.dataset.page);
    });
  });

  // Window controls
  el('btnClose').addEventListener('click',    () => window.api.close());
  el('btnMinimize').addEventListener('click', () => window.api.minimize());
  el('btnMaximize').addEventListener('click', () => window.api.maximize());

  // Film actions
  el('btnAddFilm').addEventListener('click',  openAddFilm);
  el('modalClose').addEventListener('click',  closeModal);
  el('modalCancel').addEventListener('click', closeModal);
  el('modalSave').addEventListener('click',   saveFilm);
  el('filmModal').addEventListener('click', e => { if(e.target===el('filmModal')) closeModal(); });

  // Modal field events
  el('fOtkljucan').addEventListener('change', updateModalFields);
  el('fBezOgr').addEventListener('change',    updateModalFields);
  el('fOd').addEventListener('change',        updateDuration);
  el('fDo').addEventListener('change',        updateDuration);

  // Search & filter
  el('searchInput').addEventListener('input', renderFilms);
  $$('.chip').forEach(c => {
    c.addEventListener('click', () => {
      $$('.chip').forEach(x => x.classList.remove('chip-active'));
      c.classList.add('chip-active');
      currentFilter = c.dataset.filter;
      renderFilms();
    });
  });

  // KDM
  el('btnOpenKDM').addEventListener('click', openKDM);
  el('kdmEmpty').addEventListener('click',   openKDM);
  el('btnClearKdmHistory').addEventListener('click', () => {
    localStorage.removeItem('kdmHistory');
    renderKdmHistory();
  });
  el('btnKdmImport').addEventListener('click', () => {
    if (!currentKdm) return;
    openAddFilm();
    setTimeout(() => {
      el('fNaziv').value = currentKdm.title || '';
      if (currentKdm.validFrom) {
        const [d,m,y] = currentKdm.validFrom.split('.');
        if (d&&m&&y) el('fOd').value = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
      }
      if (currentKdm.validTo) {
        const [d,m,y] = currentKdm.validTo.split('.');
        if (d&&m&&y) el('fDo').value = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
      }
      el('fOtkljucan').checked = true;
      updateModalFields();
    }, 50);
  });

  // Settings — lang
  $$('#langToggle .toggle-btn').forEach(b => {
    b.addEventListener('click', () => {
      lang = b.dataset.val;
      window.api.configSet('ui.language', lang);
      $$('#langToggle .toggle-btn').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      applyI18n();
      navigate(document.querySelector('.nav-item.active')?.dataset.page || 'dashboard');
      renderDashboard();
    });
  });

  // Settings — theme
  $$('#themePicker .theme-btn').forEach(b => {
    b.addEventListener('click', () => setTheme(b.dataset.theme));
  });

  // Export buttons
  el('btnExportPDF').addEventListener('click', exportPDF);
  el('btnExportCSV').addEventListener('click', exportCSV);
  el('btnExportXLS').addEventListener('click', exportCSV); // CSV opens in Excel

  // Start
  await checkLicense();
  navigate('dashboard');
});

// Make functions global for inline onclick
window.openEditFilm  = openEditFilm;
window.archiveFilm   = archiveFilm;
window.restoreFilm   = restoreFilm;
window.deleteFilm    = deleteFilm;
window.navigate      = navigate;
