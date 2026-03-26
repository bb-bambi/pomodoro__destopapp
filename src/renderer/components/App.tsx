import { useEffect, useState } from 'react'
import type { DailyStats, TimerState } from '../../shared/types'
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

  useEffect(() => {
    // Request initial state
    window.api.timerGetState()
    window.api.statsGet()

    const offTimer = window.api.onTimerState(setTimerState)
    const offStats = window.api.onStatsData(setStats)

    return () => {
      offTimer()
      offStats()
    }
  }, [])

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
      </div>

      {/* Stats bar */}
      <StatsBar stats={stats} />
    </div>
  )
}
