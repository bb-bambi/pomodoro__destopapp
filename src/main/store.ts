import ElectronStore from 'electron-store'
import { Settings, DEFAULT_SETTINGS, DailyStats } from '../shared/types'

interface StoreSchema {
  settings: Settings
  stats: DailyStats
}

const store = new ElectronStore<StoreSchema>({
  defaults: {
    settings: DEFAULT_SETTINGS,
    stats: {
      date: new Date().toISOString().split('T')[0],
      completedPomodoros: 0,
      totalFocusMinutes: 0,
    },
  },
})

export function getSettings(): Settings {
  return store.get('settings')
}

export function setSettings(settings: Settings): void {
  store.set('settings', settings)
}

export function getStats(): DailyStats {
  const stats = store.get('stats')
  const today = new Date().toISOString().split('T')[0]
  if (stats.date !== today) {
    const fresh: DailyStats = { date: today, completedPomodoros: 0, totalFocusMinutes: 0 }
    store.set('stats', fresh)
    return fresh
  }
  return stats
}

export function addPomodoro(focusMinutes: number): DailyStats {
  const stats = getStats()
  const updated: DailyStats = {
    ...stats,
    completedPomodoros: stats.completedPomodoros + 1,
    totalFocusMinutes: stats.totalFocusMinutes + focusMinutes,
  }
  store.set('stats', updated)
  return updated
}
