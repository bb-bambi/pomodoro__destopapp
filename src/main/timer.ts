import { SessionType, TimerState, TimerStatus, Settings } from '../shared/types'

type StateChangeCallback = (state: TimerState) => void
type SessionEndCallback = (completed: SessionType) => void

export class PomodoroTimer {
  private settings: Settings
  private state: TimerState
  private interval: NodeJS.Timeout | null = null
  private onStateChange: StateChangeCallback
  private onSessionEnd: SessionEndCallback

  constructor(
    settings: Settings,
    onStateChange: StateChangeCallback,
    onSessionEnd: SessionEndCallback
  ) {
    this.settings = settings
    this.onStateChange = onStateChange
    this.onSessionEnd = onSessionEnd
    this.state = this.buildInitialState('work', 1)
  }

  private buildInitialState(sessionType: SessionType, sessionNumber: number): TimerState {
    const total = this.getDurationSeconds(sessionType)
    return {
      status: 'idle',
      sessionType,
      sessionNumber,
      remaining: total,
      total,
    }
  }

  private getDurationSeconds(sessionType: SessionType): number {
    switch (sessionType) {
      case 'work':
        return this.settings.workDuration * 60
      case 'shortBreak':
        return this.settings.shortBreakDuration * 60
      case 'longBreak':
        return this.settings.longBreakDuration * 60
    }
  }

  getState(): TimerState {
    return { ...this.state }
  }

  updateSettings(settings: Settings): void {
    this.settings = settings
    // Only rebuild if idle
    if (this.state.status === 'idle') {
      this.state = this.buildInitialState(this.state.sessionType, this.state.sessionNumber)
      this.onStateChange(this.getState())
    }
  }

  start(): void {
    if (this.state.status === 'running') return
    this.state.status = 'running'
    this.onStateChange(this.getState())
    this.interval = setInterval(() => this.tick(), 1000)
  }

  pause(): void {
    if (this.state.status !== 'running') return
    this.clearInterval()
    this.state.status = 'paused'
    this.onStateChange(this.getState())
  }

  reset(): void {
    this.clearInterval()
    this.state = this.buildInitialState(this.state.sessionType, this.state.sessionNumber)
    this.onStateChange(this.getState())
  }

  skip(): void {
    this.clearInterval()
    const completed = this.state.sessionType
    this.advanceSession(false)
    this.onSessionEnd(completed)
  }

  private tick(): void {
    this.state.remaining -= 1
    if (this.state.remaining <= 0) {
      this.state.remaining = 0
      this.clearInterval()
      const completed = this.state.sessionType
      this.advanceSession(true)
      this.onSessionEnd(completed)
    } else {
      this.onStateChange(this.getState())
    }
  }

  private advanceSession(natural: boolean): void {
    const { sessionType, sessionNumber } = this.state
    let nextType: SessionType
    let nextNumber = sessionNumber

    if (sessionType === 'work') {
      if (natural) {
        nextNumber = sessionNumber
      }
      const isLongBreak = sessionNumber % this.settings.sessionsBeforeLongBreak === 0
      nextType = isLongBreak ? 'longBreak' : 'shortBreak'
    } else {
      // After any break, start next work session
      nextType = 'work'
      nextNumber = sessionNumber + 1
    }

    const total = this.getDurationSeconds(nextType)
    this.state = {
      status: 'idle',
      sessionType: nextType,
      sessionNumber: nextNumber,
      remaining: total,
      total,
    }
    this.onStateChange(this.getState())
  }

  private clearInterval(): void {
    if (this.interval) {
      clearInterval(this.interval)
      this.interval = null
    }
  }
}
