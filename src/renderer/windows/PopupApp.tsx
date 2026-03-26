import { useEffect, useState } from 'react'
import type { Settings, TimerState } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/types'

const INITIAL_STATE: TimerState = {
  status: 'idle',
  sessionType: 'shortBreak',
  sessionNumber: 1,
  remaining: DEFAULT_SETTINGS.shortBreakDuration * 60,
  total: DEFAULT_SETTINGS.shortBreakDuration * 60,
}

const WORK_DURATIONS = [5, 15, 25]

export default function PopupApp() {
  const [state, setState] = useState<TimerState>(INITIAL_STATE)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)

  useEffect(() => {
    window.api.settingsGet()
    window.api.onSettingsData(setSettings)
    const off = window.api.onTimerState(setState)
    return off
  }, [])

  const handleWorkDuration = (minutes: number) => {
    const updated = { ...settings, workDuration: minutes }
    setSettings(updated)
    window.api.settingsSet(updated)
  }

  const mins = Math.floor(state.remaining / 60)
  const secs = state.remaining % 60
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const progress = state.total > 0 ? (state.total - state.remaining) / state.total : 0

  const isBreak = state.sessionType === 'shortBreak' || state.sessionType === 'longBreak'
  const isWorkIdle = state.sessionType === 'work' && state.status === 'idle'

  // ── 休憩中の画面 ──────────────────────────────────────────────
  if (isBreak) {
    return (
      <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
        <div className="titlebar-drag h-8" />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8">
          <div className="text-6xl">
            {state.sessionType === 'longBreak' ? '🌿' : '☕'}
          </div>

          <div className="text-center">
            <p className={`text-sm font-semibold uppercase tracking-wide
              ${state.sessionType === 'longBreak' ? 'text-blue-500' : 'text-green-500'}`}>
              {state.sessionType === 'longBreak' ? '長い休憩' : '短い休憩'}
            </p>
            <p className="text-8xl font-thin tabular-nums tracking-tight mt-4">
              {timeStr}
            </p>
          </div>

          {/* プログレスバー */}
          <div className="w-64 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000
                ${state.sessionType === 'longBreak' ? 'bg-blue-500' : 'bg-green-500'}`}
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          {/* スキップボタン */}
          <button
            onClick={() => window.api.popupAction('skip')}
            className="no-drag px-6 py-2 rounded-full text-sm font-medium
                       bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400
                       hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            スキップ
          </button>
        </div>
      </div>
    )
  }

  // ── 作業セッション開始待ち画面 ────────────────────────────────
  if (isWorkIdle) {
    return (
      <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
        <div className="titlebar-drag h-8" />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8">
          <div className="text-6xl">🍅</div>

          <div className="text-center">
            <p className="text-base font-semibold">休憩終了！</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              次の作業セッションを開始しましょう
            </p>
          </div>

          {/* 時間選択 */}
          <div className="no-drag flex gap-3">
            {WORK_DURATIONS.map((min) => (
              <button
                key={min}
                onClick={() => handleWorkDuration(min)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors
                  ${settings.workDuration === min
                    ? 'bg-red-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
              >
                {min}分
              </button>
            ))}
          </div>

          {/* 開始ボタン */}
          <button
            onClick={() => window.api.popupAction('start')}
            className="no-drag px-8 py-2.5 rounded-full text-white text-sm font-medium
                       bg-red-500 hover:bg-red-600 active:bg-red-700 transition-colors"
          >
            ▶ 開始
          </button>
        </div>
      </div>
    )
  }

  // ── フォールバック（通常は表示されない）──────────────────────
  return <div className="h-screen bg-white dark:bg-zinc-900" />
}
