import type { TimerState } from '../../shared/types'

interface Props {
  state: TimerState
}

export default function TimerDisplay({ state }: Props) {
  const mins = Math.floor(state.remaining / 60)
  const secs = state.remaining % 60
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`

  const progress = state.total > 0
    ? (state.total - state.remaining) / state.total
    : 0

  const progressColor = () => {
    switch (state.sessionType) {
      case 'work': return 'bg-red-500'
      case 'shortBreak': return 'bg-green-500'
      case 'longBreak': return 'bg-blue-500'
    }
  }

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* Time */}
      <span className="text-6xl font-thin tabular-nums tracking-tight">
        {timeStr}
      </span>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${progressColor()}`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  )
}
