import { app, ipcMain, Menu, Notification, Tray, nativeImage, NativeImage } from 'electron'
import path from 'path'
import { PomodoroTimer } from './timer'
import { getSettings, setSettings, getStats, addPomodoro } from './store'
import {
  createMainWindow,
  createSettingsWindow,
  createPopupWindow,
  closePopupWindow,
  focusOrCreateMainWindow,
  getMainWindow,
  getPopupWindow,
} from './windows'
import { Settings, SessionType, TimerState } from '../shared/types'

// ─── Singleton lock ───────────────────────────────────────────────────────────
if (!app.requestSingleInstanceLock()) {
  app.quit()
  process.exit(0)
}

app.on('second-instance', () => focusOrCreateMainWindow())

// ─── State ────────────────────────────────────────────────────────────────────
let tray: Tray | null = null
let currentSettings = getSettings()

// ─── Timer ───────────────────────────────────────────────────────────────────
const timer = new PomodoroTimer(
  currentSettings,
  (state: TimerState) => {
    // Broadcast to all renderer windows
    broadcastTimerState(state)
    updateTrayTitle(state)
  },
  (completed: SessionType) => {
    handleSessionEnd(completed)
  }
)

function broadcastTimerState(state: TimerState) {
  for (const win of [getMainWindow(), getPopupWindow()]) {
    if (win && !win.isDestroyed()) {
      win.webContents.send('timer:state', state)
    }
  }
}

function updateTrayTitle(state: TimerState) {
  if (!tray) return
  const mins = Math.floor(state.remaining / 60)
  const secs = state.remaining % 60
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const icon = state.sessionType === 'work' ? '🍅' : '☕'
  tray.setTitle(`${icon} ${timeStr}`)
  updateTrayMenu(state)
}

function sessionLabel(type: SessionType): string {
  switch (type) {
    case 'work': return '作業セッション'
    case 'shortBreak': return '短い休憩'
    case 'longBreak': return '長い休憩'
  }
}

function handleSessionEnd(completed: SessionType) {
  if (completed === 'work') {
    addPomodoro(currentSettings.workDuration)
    broadcastStats()
  }

  // macOS native notification
  if (Notification.isSupported()) {
    const nextState = timer.getState()
    new Notification({
      title: 'Pomodoro Timer',
      body: `${sessionLabel(completed)}が終わりました！\n次: ${sessionLabel(nextState.sessionType)}`,
      sound: currentSettings.soundEnabled ? 'default' : undefined,
    }).show()
  }

  // ポップアップを開く（既に開いていれば再利用）
  const popup = createPopupWindow()
  const sendState = () => {
    if (!popup.isDestroyed()) {
      popup.webContents.send('timer:state', timer.getState())
    }
  }
  if (popup.webContents.isLoading()) {
    popup.webContents.once('did-finish-load', sendState)
  } else {
    sendState()
  }
  popup.show()
  popup.focus()

  // 休憩セッションは自動スタート
  if (completed === 'work') {
    timer.start()
  }
  // 休憩終了後は自動スタートしない → ユーザーが popup から開始する
}

function broadcastStats() {
  const win = getMainWindow()
  const stats = getStats()
  if (win && !win.isDestroyed()) {
    win.webContents.send('stats:data', stats)
  }
}

// ─── Tray ─────────────────────────────────────────────────────────────────────
function buildTrayIcon(): NativeImage {
  const image = nativeImage.createEmpty()
  // Fallback: return empty image; real icon can be added via resources/tray.png
  try {
    return nativeImage.createFromPath(
      path.join(app.getAppPath(), 'resources/tray.png')
    )
  } catch {
    return image
  }
}

function updateTrayMenu(state: TimerState) {
  if (!tray) return
  const isRunning = state.status === 'running'
  const menu = Menu.buildFromTemplate([
    { label: 'Pomodoro Timer', enabled: false },
    { type: 'separator' },
    {
      label: isRunning ? '一時停止' : '開始',
      click: () => isRunning ? timer.pause() : timer.start(),
    },
    {
      label: 'リセット',
      click: () => timer.reset(),
    },
    {
      label: 'スキップ',
      click: () => timer.skip(),
    },
    { type: 'separator' },
    {
      label: 'ウィンドウを表示',
      click: () => focusOrCreateMainWindow(),
    },
    { type: 'separator' },
    {
      label: '終了',
      click: () => app.quit(),
    },
  ])
  tray.setContextMenu(menu)
}

function createTray() {
  const icon = buildTrayIcon()
  tray = new Tray(icon)
  tray.setToolTip('Pomodoro Timer')
  updateTrayTitle(timer.getState())
  tray.on('click', () => focusOrCreateMainWindow())
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────
ipcMain.on('timer:start', () => timer.start())
ipcMain.on('timer:pause', () => timer.pause())
ipcMain.on('timer:reset', () => timer.reset())
ipcMain.on('timer:skip', () => timer.skip())

ipcMain.on('settings:get', (event) => {
  event.reply('settings:data', getSettings())
})

ipcMain.on('settings:set', (_event, settings: Settings) => {
  setSettings(settings)
  currentSettings = settings
  timer.updateSettings(settings)
  // Broadcast updated state
  broadcastTimerState(timer.getState())
})

ipcMain.on('stats:get', (event) => {
  event.reply('stats:data', getStats())
})

ipcMain.on('popup:action', (_event, action: 'start' | 'skip') => {
  closePopupWindow()
  if (action === 'start') {
    timer.start()
  } else {
    timer.skip()
  }
})

// Request current timer state (called on window load)
ipcMain.on('timer:getState', (event) => {
  event.reply('timer:state', timer.getState())
})

// ─── App lifecycle ─────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createTray()
  createMainWindow()

  // macOS: register ⌘, for preferences
  const menu = Menu.buildFromTemplate([
    {
      label: app.name,
      submenu: [
        {
          label: '設定...',
          accelerator: 'CmdOrCtrl+,',
          click: () => createSettingsWindow(),
        },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'ウィンドウ',
      submenu: [
        { role: 'minimize' },
        { role: 'close' },
      ],
    },
  ])
  Menu.setApplicationMenu(menu)
})

// Keep app alive when all windows closed (menu bar app)
app.on('window-all-closed', () => {
  // Do NOT quit — keep running as menu bar app
})

app.on('activate', () => {
  focusOrCreateMainWindow()
})
