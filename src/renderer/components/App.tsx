import { useEffect, useState } from 'react'
import type { DailyStats, Settings, TimerState } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/types'
import TimerDisplay from './TimerDisplay'
import Controls from './Controls'
import StatsBar from './StatsBar'

const INITIAL_STATE: TimerState = {
  status: 'idle',
  sessionType: 'work',
  sessionNumber: 1,
  remaining: DEFAULT_SETTINGS.workDuration * 60,
  total: DEFAULT_SETTINGS.workDuration * 60,
}

const INITIAL_STATS: DailyStats = {
  date: new Date().toISOString().split('T')[0],
  completedPomodoros: 0,
  totalFocusMinutes: 0,
}

export default function App() {
  const [timerState, setTimerState] = useState<TimerState>(INITIAL_STATE)
  const [stats, setStats] = useState<DailyStats>(INITIAL_STATS)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)

  useEffect(() => {
    window.api.timerGetState()
    window.api.statsGet()
    window.api.settingsGet()

    const offTimer = window.api.onTimerState(setTimerState)
    const offStats = window.api.onStatsData(setStats)
    window.api.onSettingsData(setSettings)

    return () => {
      offTimer()
      offStats()
    }
  }, [])

  const handleWorkDuration = (minutes: number) => {
    const updated = { ...settings, workDuration: minutes }
    setSettings(updated)
    window.api.settingsSet(updated)
  }

  const sessionLabel = () => {
    switch (timerState.sessionType) {
      case 'work': return `作業セッション #${timerState.sessionNumber}`
      case 'shortBreak': return '短い休憩'
      case 'longBreak': return '長い休憩'
    }
  }

  const sessionColor = () => {
    switch (timerState.sessionType) {
      case 'work': return 'text-red-500 dark:text-red-400'
      case 'shortBreak': return 'text-green-500 dark:text-green-400'
      case 'longBreak': return 'text-blue-500 dark:text-blue-400'
    }
  }

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
      {/* Drag region / title bar */}
      <div className="titlebar-drag h-8 flex items-center px-20">
        <span className={`text-xs font-semibold tracking-wide uppercase ${sessionColor()} no-drag`}>
          {sessionLabel()}
        </span>
      </div>

      {/* Timer */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
        <TimerDisplay state={timerState} />
        <Controls state={timerState} />
        {/* Work duration selector — 作業セッション中のみ表示 */}
        {timerState.sessionType === 'work' && timerState.status !== 'running' && (
          <div className="no-drag flex gap-2 mt-1">
            {[5, 15, 25].map((min) => (
              <button
                key={min}
                onClick={() => handleWorkDuration(min)}
                className={`px-4 py-1 rounded-full text-xs font-medium transition-colors
                  ${settings.workDuration === min
                    ? 'bg-red-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
              >
                {min}分
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stats bar */}
      <StatsBar stats={stats} />
    </div>
  )
}
