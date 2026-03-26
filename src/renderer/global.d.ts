import type { Settings, TimerState, DailyStats } from '../shared/types'

declare global {
  interface Window {
    api: {
      timerStart: () => void
      timerPause: () => void
      timerReset: () => void
      timerSkip: () => void
      timerGetState: () => void
      settingsGet: () => void
      settingsSet: (settings: Settings) => void
      statsGet: () => void
      popupAction: (action: 'start' | 'skip') => void
      onTimerState: (cb: (state: TimerState) => void) => () => void
      onSettingsData: (cb: (settings: Settings) => void) => void
      onStatsData: (cb: (stats: DailyStats) => void) => () => void
    }
  }
}
