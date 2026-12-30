import type { ReactNode } from 'react'
import { format } from '../lib/dates'
import type { Habit } from '../lib/habits'
import { canToggle, dayState, STATE_LABEL, type DayState } from '../lib/stats'

export const STATE_MARK: Record<DayState, string> = {
  done: '✓',
  missed: '✕',
  pending: '○',
  off: '–',
  before: '',
  future: '',
}

type Props = {
  habit: Habit
  date: string
  today: string
  onToggle: (date: string) => void
  children: ReactNode
}

export function DayButton({ habit, date, today, onToggle, children }: Props) {
  const state = dayState(habit, date, today)
  const label = `${habit.name}, ${format(date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${STATE_LABEL[state]}`
  return (
    <button
      type="button"
      className={`day day-${state}${date === today ? ' day-today' : ''}`}
      disabled={!canToggle(habit, date, today)}
      aria-pressed={state === 'done'}
      aria-label={label}
      title={label}
      onClick={() => onToggle(date)}
    >
      <span className="day-label">{children}</span>
      <span className="day-mark">{STATE_MARK[state]}</span>
    </button>
  )
}
