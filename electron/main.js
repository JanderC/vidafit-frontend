const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const url = require('url');

let mainWindow;
let kioskWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, '../public/icon.png'),
    title: 'VIDA FIT - Sistema de Gestión'
  });

  const startUrl = process.env.ELECTRON_START_URL || url.format({
    pathname: path.join(__dirname, '../build/index.html'),
    protocol: 'file:',
    slashes: true
  });

  mainWindow.loadURL(startUrl);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createKioskWindow() {
  kioskWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    frame: false,
    fullscreen: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, '../public/icon.png'),
    title: 'VIDA FIT - Check-In'
  });

  const kioskUrl = process.env.ELECTRON_START_URL 
    ? `${process.env.ELECTRON_START_URL}#/kiosk`
    : url.format({
        pathname: path.join(__dirname, '../build/index.html'),
        protocol: 'file:',
        slashes: true,
        hash: '/kiosk'
      });

  kioskWindow.loadURL(kioskUrl);

  kioskWindow.on('closed', () => {
    kioskWindow = null;
  });

  return kioskWindow;
}

app.on('ready', () => {
  createMainWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createMainWindow();
  }
});

ipcMain.on('open-kiosk', () => {
  if (!kioskWindow) {
    createKioskWindow();
  } else {
    kioskWindow.focus();
  }
});

ipcMain.on('close-kiosk', () => {
  if (kioskWindow) {
    kioskWindow.close();
  }
});