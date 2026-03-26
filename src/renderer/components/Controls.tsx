import type { TimerState } from '../../shared/types'

interface Props {
  state: TimerState
}

export default function Controls({ state }: Props) {
  const isRunning = state.status === 'running'

  const primaryAction = () => isRunning
    ? window.api.timerPause()
    : window.api.timerStart()

  const primaryLabel = isRunning ? '⏸ 一時停止' : '▶ 開始'

  const primaryColor = () => {
    switch (state.sessionType) {
      case 'work': return 'bg-red-500 hover:bg-red-600 active:bg-red-700'
      case 'shortBreak': return 'bg-green-500 hover:bg-green-600 active:bg-green-700'
      case 'longBreak': return 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'
    }
  }

  return (
    <div className="no-drag flex items-center gap-3">
      {/* Primary: start / pause */}
      <button
        onClick={primaryAction}
        className={`px-6 py-2 rounded-full text-white text-sm font-medium transition-colors ${primaryColor()}`}
      >
        {primaryLabel}
      </button>

      {/* Reset */}
      <button
        onClick={() => window.api.timerReset()}
        className="px-4 py-2 rounded-full text-zinc-500 dark:text-zinc-400 text-sm font-medium
                   bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700
                   transition-colors"
        title="リセット"
      >
        ↺
      </button>

      {/* Skip */}
      <button
        onClick={() => window.api.timerSkip()}
        className="px-4 py-2 rounded-full text-zinc-500 dark:text-zinc-400 text-sm font-medium
                   bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700
                   transition-colors"
        title="スキップ"
      >
        ⏭
      </button>
    </div>
  )
}
