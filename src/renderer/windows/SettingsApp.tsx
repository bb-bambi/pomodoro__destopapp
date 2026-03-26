import { useEffect, useState } from 'react'
import type { Settings } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/types'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800">
      <span className="text-sm text-zinc-700 dark:text-zinc-300">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function NumInput({
  value,
  min,
  max,
  onChange,
  unit = '分',
}: {
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  unit?: string
}) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const v = Number(e.target.value)
          if (v >= min && v <= max) onChange(v)
        }}
        className="w-16 text-center text-sm border border-zinc-300 dark:border-zinc-600
                   rounded-md py-1 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100
                   focus:outline-none focus:ring-2 focus:ring-red-400"
      />
      <span className="text-xs text-zinc-400">{unit}</span>
    </div>
  )
}

export default function SettingsApp() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    window.api.settingsGet()
    window.api.onSettingsData((s) => setSettings(s))
  }, [])

  const update = (key: keyof Settings, value: number | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const save = () => {
    window.api.settingsSet(settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
      {/* Title bar drag region */}
      <div className="titlebar-drag h-8" />

      <div className="flex-1 px-6 overflow-y-auto">
        <h1 className="text-base font-semibold mb-2">設定</h1>

        <Row label="作業セッション時間">
          <div className="flex gap-2">
            {[5, 15, 25].map((min) => (
              <button
                key={min}
                onClick={() => update('workDuration', min)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors
                  ${settings.workDuration === min
                    ? 'bg-red-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
              >
                {min}分
              </button>
            ))}
          </div>
        </Row>
        <Row label="短い休憩時間">
          <NumInput value={settings.shortBreakDuration} min={1} max={60}
            onChange={(v) => update('shortBreakDuration', v)} />
        </Row>
        <Row label="長い休憩時間">
          <NumInput value={settings.longBreakDuration} min={1} max={60}
            onChange={(v) => update('longBreakDuration', v)} />
        </Row>
        <Row label="長い休憩までのセッション数">
          <NumInput value={settings.sessionsBeforeLongBreak} min={1} max={10}
            onChange={(v) => update('sessionsBeforeLongBreak', v)} unit="回" />
        </Row>
        <Row label="サウンド通知">
          <button
            onClick={() => update('soundEnabled', !settings.soundEnabled)}
            className={`relative inline-flex h-5 w-9 rounded-full transition-colors
              ${settings.soundEnabled ? 'bg-red-500' : 'bg-zinc-300 dark:bg-zinc-600'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow
                transition-transform ${settings.soundEnabled ? 'translate-x-4' : ''}`}
            />
          </button>
        </Row>
      </div>

      <div className="px-6 py-4 flex justify-end gap-3">
        <button
          onClick={save}
          className="px-5 py-2 rounded-full bg-red-500 hover:bg-red-600 active:bg-red-700
                     text-white text-sm font-medium transition-colors"
        >
          {saved ? '✓ 保存しました' : '保存'}
        </button>
      </div>
    </div>
  )
}
