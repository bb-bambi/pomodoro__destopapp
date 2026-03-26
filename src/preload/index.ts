import { contextBridge, ipcRenderer } from 'electron'
import type { Settings, TimerState, DailyStats } from '../shared/types'

contextBridge.exposeInMainWorld('api', {
  // Timer controls
  timerStart: () => ipcRenderer.send('timer:start'),
  timerPause: () => ipcRenderer.send('timer:pause'),
  timerReset: () => ipcRenderer.send('timer:reset'),
  timerSkip: () => ipcRenderer.send('timer:skip'),
  timerGetState: () => ipcRenderer.send('timer:getState'),

  // Settings
  settingsGet: () => ipcRenderer.send('settings:get'),
  settingsSet: (settings: Settings) => ipcRenderer.send('settings:set', settings),

  // Stats
  statsGet: () => ipcRenderer.send('stats:get'),

  // Popup action
  popupAction: (action: 'start' | 'skip') => ipcRenderer.send('popup:action', action),

  // Listeners
  onTimerState: (cb: (state: TimerState) => void) => {
    const handler = (_: unknown, state: TimerState) => cb(state)
    ipcRenderer.on('timer:state', handler)
    return () => ipcRenderer.removeListener('timer:state', handler)
  },
  onSettingsData: (cb: (settings: Settings) => void) => {
    const handler = (_: unknown, settings: Settings) => cb(settings)
    ipcRenderer.once('settings:data', handler)
  },
  onStatsData: (cb: (stats: DailyStats) => void) => {
    const handler = (_: unknown, stats: DailyStats) => cb(stats)
    ipcRenderer.on('stats:data', handler)
    return () => ipcRenderer.removeListener('stats:data', handler)
  },
})
