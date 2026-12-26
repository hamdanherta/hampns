const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hampnsDesktop', {
  isDesktopApp: true,
  platform: process.platform,
  getAppInfo: () => ipcRenderer.invoke('hampns:get-app-info'),
  saveJsonFile: (fileName, content) =>
    ipcRenderer.invoke('hampns:save-json-file', { fileName, content }),
  saveBinaryFile: (fileName, base64Data, ext) =>
    ipcRenderer.invoke('hampns:save-binary-file', { fileName, base64Data, ext }),
  showNotification: (title, body) => ipcRenderer.invoke('hampns:show-notification', { title, body }),
  downloadAndInstallUpdate: (url, fileName) =>
    ipcRenderer.invoke('hampns:download-and-install-update', { url, fileName }),
  onUpdateProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('hampns:update-progress', listener);
    return () => ipcRenderer.removeListener('hampns:update-progress', listener);
  },
});

