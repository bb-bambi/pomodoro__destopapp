import { useEffect, useState } from 'react'
import type { Settings, TimerState } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/types'

const INITIAL_STATE: TimerState = {
  status: 'idle',
  sessionType: 'work',
  sessionNumber: 1,
  remaining: DEFAULT_SETTINGS.workDuration * 60,
  total: DEFAULT_SETTINGS.workDuration * 60,
}

const WORK_DURATIONS = [5, 15, 25]

export default function PopupApp() {
  const [nextState, setNextState] = useState<TimerState>(INITIAL_STATE)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)

  useEffect(() => {
    window.api.settingsGet()
    window.api.onSettingsData(setSettings)
    const off = window.api.onTimerState((state) => {
      setNextState(state)
    })
    return off
  }, [])

  const handleWorkDuration = (minutes: number) => {
    const updated = { ...settings, workDuration: minutes }
    setSettings(updated)
    window.api.settingsSet(updated)
  }

  const sessionLabel = (type: TimerState['sessionType']) => {
    switch (type) {
      case 'work': return '作業セッション'
      case 'shortBreak': return '短い休憩'
      case 'longBreak': return '長い休憩'
    }
  }

  const emoji = (type: TimerState['sessionType']) => {
    switch (type) {
      case 'work': return '🍅'
      case 'shortBreak': return '☕'
      case 'longBreak': return '🌿'
    }
  }

  const accentColor = (type: TimerState['sessionType']) => {
    switch (type) {
      case 'work': return 'text-red-500'
      case 'shortBreak': return 'text-green-500'
      case 'longBreak': return 'text-blue-500'
    }
  }

  const btnColor = (type: TimerState['sessionType']) => {
    switch (type) {
      case 'work': return 'bg-red-500 hover:bg-red-600 active:bg-red-700'
      case 'shortBreak': return 'bg-green-500 hover:bg-green-600 active:bg-green-700'
      case 'longBreak': return 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'
    }
  }

  const mins = Math.round(nextState.total / 60)

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
      {/* Drag region */}
      <div className="titlebar-drag h-8" />

      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8">
        {/* Icon + message */}
        <div className="text-5xl">{emoji(nextState.sessionType)}</div>
        <div className="text-center">
          <p className="text-base font-semibold">時間です！</p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            次のセッション:
            <span className={`font-semibold ml-1 ${accentColor(nextState.sessionType)}`}>
              {sessionLabel(nextState.sessionType)} ({mins}分)
            </span>
          </p>
        </div>

        {/* 作業セッションの場合は時間選択ボタンを表示 */}
        {nextState.sessionType === 'work' && (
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
        )}

        {/* Actions */}
        <div className="flex gap-3 no-drag">
          <button
            onClick={() => window.api.popupAction('start')}
            className={`px-6 py-2 rounded-full text-white text-sm font-medium
                        transition-colors ${btnColor(nextState.sessionType)}`}
          >
            ▶ 開始
          </button>
          <button
            onClick={() => window.api.popupAction('skip')}
            className="px-5 py-2 rounded-full text-sm font-medium
                       bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300
                       hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            スキップ
          </button>
        </div>
      </div>
    </div>
  )
}
