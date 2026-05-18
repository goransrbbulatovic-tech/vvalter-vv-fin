const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Window
  close:    () => ipcRenderer.send('win-close'),
  minimize: () => ipcRenderer.send('win-minimize'),
  maximize: () => ipcRenderer.send('win-maximize'),

  // License
  licenseCheck:    () => ipcRenderer.invoke('license-check'),
  licenseActivate: (key) => ipcRenderer.invoke('license-activate', key),
  licenseMachineId: () => ipcRenderer.invoke('license-machine-id'),

  // Films
  filmsLoad: () => ipcRenderer.invoke('films-load'),
  filmsSave: (arr) => ipcRenderer.invoke('films-save', arr),

  // Config
  configGet: (key, def) => ipcRenderer.invoke('config-get', key, def),
  configSet: (key, val) => ipcRenderer.invoke('config-set', key, val),

  // KDM
  kdmOpen: () => ipcRenderer.invoke('kdm-open'),

  // File
  saveDialog: (opts) => ipcRenderer.invoke('save-dialog', opts),
  fileWrite:  (path, content) => ipcRenderer.invoke('file-write', path, content),
  openPath:   (path) => ipcRenderer.invoke('open-path', path),
});
