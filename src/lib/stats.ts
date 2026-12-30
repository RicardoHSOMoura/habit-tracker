import { daysBetween, startOfMonth, startOfWeek, weekdayOf, type DateStr } from './dates'
import type { Habit } from './habits'

export type DayState = 'done' | 'missed' | 'pending' | 'off' | 'before' | 'future'

export type Counts = {
  expected: number
  done: number
  missed: number
  pending: number
  /** 0 a 1, ou null quando ainda não há dia avaliado. */
  rate: number | null
}

export const STATE_LABEL: Record<DayState, string> = {
  done: 'feito',
  missed: 'perdido',
  pending: 'pendente',
  off: 'não programado',
  before: 'antes da criação',
  future: 'futuro',
}

export function dayState(habit: Habit, date: DateStr, today: DateStr): DayState {
  if (date < habit.createdOn) return 'before'
  if (date > today) return 'future'
  const schedule = habit.schedules.findLast((s) => s.from <= date)
  if (!schedule?.weekdays.includes(weekdayOf(date))) return 'off'
  if (habit.done.includes(date)) return 'done'
  return date === today ? 'pending' : 'missed'
}

export function canToggle(habit: Habit, date: DateStr, today: DateStr): boolean {
  const state = dayState(habit, date, today)
  return state === 'done' || state === 'missed' || state === 'pending'
}

export function countRange(habit: Habit, from: DateStr, today: DateStr): Counts {
  const start = from > habit.createdOn ? from : habit.createdOn
  const counts = { done: 0, missed: 0, pending: 0 }
  for (const date of daysBetween(start, today)) {
    const state = dayState(habit, date, today)
    if (state === 'done' || state === 'missed' || state === 'pending') counts[state]++
  }
  const evaluated = counts.done + counts.missed
  return {
    ...counts,
    expected: evaluated + counts.pending,
    rate: evaluated === 0 ? null : counts.done / evaluated,
  }
}

export function habitStats(habit: Habit, today: DateStr) {
  return {
    week: countRange(habit, startOfWeek(today), today),
    month: countRange(habit, startOfMonth(today), today),
    all: countRange(habit, habit.createdOn, today),
  }
}

/** Trunca em uma casa, para que 100% só apareça quando nenhum dia foi perdido. */
export function formatRate(rate: number | null): string {
  if (rate === null) return '—'
  const percent = Math.floor(rate * 1000 + 1e-9) / 10
  return `${percent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}
