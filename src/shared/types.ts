export type SessionType = 'work' | 'shortBreak' | 'longBreak'

export type TimerStatus = 'idle' | 'running' | 'paused'

export interface Settings {
  workDuration: number       // minutes
  shortBreakDuration: number // minutes
  longBreakDuration: number  // minutes
  sessionsBeforeLongBreak: number
  soundEnabled: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  soundEnabled: true,
}

export interface TimerState {
  status: TimerStatus
  sessionType: SessionType
  sessionNumber: number      // current work session index (1-based)
  remaining: number          // seconds remaining
  total: number              // total seconds for this session
}

export interface DailyStats {
  date: string               // YYYY-MM-DD
  completedPomodoros: number
  totalFocusMinutes: number
}

export interface IpcChannels {
  // renderer → main
  'timer:start': void
  'timer:pause': void
  'timer:reset': void
  'timer:skip': void
  'settings:get': void
  'settings:set': Settings
  'stats:get': void
  'popup:action': 'start' | 'skip'
  // main → renderer
  'timer:state': TimerState
  'settings:data': Settings
  'stats:data': DailyStats
}
