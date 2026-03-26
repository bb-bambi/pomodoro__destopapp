import { BrowserWindow, app, shell } from 'electron'
import path from 'path'

const isDev = process.env.NODE_ENV === 'development'
const RENDERER_URL = 'http://localhost:5173'

function loadPage(win: BrowserWindow, page: string): void {
  if (isDev) {
    win.loadURL(`${RENDERER_URL}/${page}.html`)
  } else {
    win.loadFile(path.join(app.getAppPath(), 'dist/renderer', `${page}.html`))
  }
}

let mainWindow: BrowserWindow | null = null
let settingsWindow: BrowserWindow | null = null
let popupWindow: BrowserWindow | null = null

export function getMainWindow() { return mainWindow }
export function getSettingsWindow() { return settingsWindow }
export function getPopupWindow() { return popupWindow }

export function createMainWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 300,
    minWidth: 360,
    minHeight: 280,
    resizable: false,
    show: false,
    backgroundColor: '#ffffff',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  mainWindow.webContents.once('dom-ready', () => {
    mainWindow?.center()
    mainWindow?.show()
    mainWindow?.focus()
    if (isDev) {
      mainWindow?.webContents.openDevTools({ mode: 'detach' })
    }
  })

  loadPage(mainWindow, 'index')

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  return mainWindow
}

export function createSettingsWindow(): BrowserWindow {
  if (settingsWindow) {
    settingsWindow.focus()
    return settingsWindow
  }

  settingsWindow = new BrowserWindow({
    width: 420,
    height: 380,
    resizable: false,
    titleBarStyle: 'hiddenInset',
    minimizable: false,
    maximizable: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  loadPage(settingsWindow, 'settings')

  settingsWindow.on('closed', () => {
    settingsWindow = null
  })

  return settingsWindow
}

export function createPopupWindow(): BrowserWindow {
  if (popupWindow) {
    popupWindow.focus()
    return popupWindow
  }

  popupWindow = new BrowserWindow({
    fullscreen: true,
    resizable: false,
    alwaysOnTop: true,
    titleBarStyle: 'hidden',
    minimizable: false,
    maximizable: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  popupWindow.setAlwaysOnTop(true, 'screen-saver')
  loadPage(popupWindow, 'popup')

  popupWindow.on('closed', () => {
    popupWindow = null
  })

  return popupWindow
}

export function closePopupWindow(): void {
  if (popupWindow) {
    popupWindow.close()
    popupWindow = null
  }
}

export function focusOrCreateMainWindow(): void {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
    mainWindow.show()
  } else {
    createMainWindow()
  }
}
