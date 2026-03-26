import type { DailyStats } from '../../shared/types'

interface Props {
  stats: DailyStats
}

export default function StatsBar({ stats }: Props) {
  return (
    <div className="no-drag flex items-center justify-center gap-4 px-6 py-3
                    border-t border-zinc-100 dark:border-zinc-800
                    text-xs text-zinc-400 dark:text-zinc-500">
      <span>🍅 本日 {stats.completedPomodoros} ポモドーロ</span>
      <span>·</span>
      <span>⏱ 集中時間 {stats.totalFocusMinutes} 分</span>
    </div>
  )
}
