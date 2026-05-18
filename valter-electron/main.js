const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path  = require('path');
const fs    = require('fs');
const os    = require('os');
const Store = require('electron-store');
const xml2js = require('xml2js');
const crypto = require('crypto');

// ── Data store ────────────────────────────────────────────────
const store = new Store({ name: 'valter-data' });
const cfg   = new Store({ name: 'valter-config' });

// ── License helpers ───────────────────────────────────────────
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SEED1 = 0x7A3FC92E, SEED2 = 0xB4D1F865,
      SEED3 = 0x3E8A1D4F, SEED4 = 0xC2F09B31;

function encodePart(v) {
  let r = '';
  for (let i = 0; i < 5; i++) { r += CHARS[v % CHARS.length]; v = Math.floor(v / CHARS.length); }
  return r;
}
function checksum(p1, p2, p3) {
  let h = SEED1 >>> 0;
  for (const c of (p1+p2+p3)) {
    h = (Math.imul(h,33) ^ c.charCodeAt(0)) >>> 0;
    h = (h ^ SEED3) >>> 0;
  }
  return (h ^ SEED2) >>> 0;
}
function isValidKey(key) {
  const k = (key||'').trim().toUpperCase().replace(/\s/g,'');
  const p = k.split('-');
  if (p.length !== 5 || p[0] !== 'VALTR') return false;
  for (let i = 1; i < 5; i++) {
    if (p[i].length !== 5) return false;
    if ([...p[i]].some(c => !CHARS.includes(c))) return false;
  }
  return p[4] === encodePart(checksum(p[1],p[2],p[3]));
}
function machineId() {
  const ifaces = os.networkInterfaces();
  let mac = '';
  for (const n of Object.values(ifaces))
    for (const i of n)
      if (!i.internal && i.mac && i.mac !== '00:00:00:00:00:00') { mac = i.mac; break; }
  const raw = os.hostname() + '|' + mac + '|' + os.platform() + '|' + os.arch();
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0,16).toUpperCase();
}
function computeBinding(key, mid) {
  let h1 = SEED4 >>> 0, h2 = (SEED1 ^ SEED3) >>> 0;
  for (const c of (key+'|'+mid)) {
    h1 = (Math.imul(h1,33) ^ c.charCodeAt(0)) >>> 0; h1 = (h1 ^ SEED2) >>> 0;
    h2 = (Math.imul(h2, 9) ^ c.charCodeAt(0)) >>> 0; h2 = (h2 ^ SEED3) >>> 0;
  }
  return encodePart(h1) + '-' + encodePart(h2);
}
function isActivated() {
  const key     = cfg.get('license.key','');
  const binding = cfg.get('license.binding','');
  if (!isValidKey(key)) return false;
  return binding === computeBinding(key, machineId());
}
function activate(key) {
  if (!isValidKey(key)) return 1;
  const binding = computeBinding(key.trim().toUpperCase().replace(/\s/g,''), machineId());
  cfg.set('license.key', key.trim().toUpperCase().replace(/\s/g,''));
  cfg.set('license.binding', binding);
  return 0;
}

// ── Window ────────────────────────────────────────────────────
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 820,
    minWidth: 1100, minHeight: 650,
    frame: false,          // custom titlebar
    titleBarStyle: 'hidden',
    backgroundColor: '#0c1020',
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration:  false
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// ── IPC handlers ──────────────────────────────────────────────

// Window controls
ipcMain.on('win-close',    () => win.close());
ipcMain.on('win-minimize', () => win.minimize());
ipcMain.on('win-maximize', () => win.isMaximized() ? win.unmaximize() : win.maximize());

// License
ipcMain.handle('license-check',    ()       => isActivated());
ipcMain.handle('license-activate', (_, key) => activate(key));
ipcMain.handle('license-machine-id', ()     => machineId());

// Films data
ipcMain.handle('films-load', ()       => store.get('films', []));
ipcMain.handle('films-save', (_, arr) => { store.set('films', arr); return true; });

// Config
ipcMain.handle('config-get', (_, key, def) => cfg.get(key, def));
ipcMain.handle('config-set', (_, key, val) => { cfg.set(key, val); return true; });

// KDM parse
ipcMain.handle('kdm-open', async () => {
  const result = await dialog.showOpenDialog(win, {
    title: 'Otvori KDM fajl',
    filters: [{ name: 'KDM', extensions: ['xml','kdm'] }, { name: 'Svi fajlovi', extensions: ['*'] }],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths.length) return null;
  const xml = fs.readFileSync(result.filePaths[0], 'utf8');
  return parseKDM(xml);
});

function parseKDM(xml) {
  let title='', validFrom='', validTo='', projector='', issuer='';
  // Regex-based extraction (robust against namespace variations)
  const extract = (tag) => {
    const m = xml.match(new RegExp(`<[^>]*:?${tag}[^>]*>([^<]+)<`));
    return m ? m[1].trim() : '';
  };
  title      = extract('ContentTitleText') || extract('AnnotationText') || '';
  validFrom  = extract('ContentKeysNotValidBefore') || extract('NotValidBefore') || '';
  validTo    = extract('ContentKeysNotValidAfter')  || extract('NotValidAfter')  || '';

  // Projector from X509IssuerName or DeviceListDescription
  const issuerMatch = xml.match(/<[^>]*X509IssuerName[^>]*>\s*([^<]+)</);
  if (issuerMatch) {
    const cn = issuerMatch[1].match(/CN=([^,]+)/i);
    projector = cn ? cn[1].trim() : issuerMatch[1].trim();
  }
  const devMatch = xml.match(/<[^>]*DeviceListDescription[^>]*>\s*([^<]+)</);
  if (devMatch) projector = devMatch[1].trim() || projector;

  const fmtDate = (s) => {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d)) return s;
    return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
  };

  return { title, validFrom: fmtDate(validFrom), validTo: fmtDate(validTo), projector };
}

// Save dialog helpers
ipcMain.handle('save-dialog', async (_, opts) => {
  const result = await dialog.showSaveDialog(win, opts);
  return result;
});
ipcMain.handle('file-write', (_, filePath, content) => {
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
});
ipcMain.handle('open-path', (_, p) => shell.openPath(p));
