import type { DateStr } from './dates'
import { canToggle } from './stats'

export type Schedule = { from: DateStr; weekdays: number[] }

export type Habit = {
  id: string
  name: string
  createdOn: DateStr
  /** Histórico em ordem crescente; a primeira entrada começa em createdOn. */
  schedules: Schedule[]
  done: DateStr[]
}

export type AppData = { version: 1; habits: Habit[] }

export const emptyData = (): AppData => ({ version: 1, habits: [] })

const sorted = (days: number[]) => [...new Set(days)].sort((a, b) => a - b)

export function createHabit(id: string, name: string, weekdays: number[], today: DateStr): Habit {
  return {
    id,
    name: name.trim(),
    createdOn: today,
    schedules: [{ from: today, weekdays: sorted(weekdays) }],
    done: [],
  }
}

export const currentWeekdays = (habit: Habit): number[] => habit.schedules.at(-1)?.weekdays ?? []

/** Uma nova programação vale a partir de hoje; os dias passados não mudam. */
export function editHabit(habit: Habit, name: string, weekdays: number[], today: DateStr): Habit {
  const next = sorted(weekdays)
  const renamed = { ...habit, name: name.trim() }
  if (next.join() === currentWeekdays(habit).join()) return renamed
  const from = today > habit.createdOn ? today : habit.createdOn
  const past = habit.schedules.filter((s) => s.from < from)
  const unchanged = past.at(-1)?.weekdays.join() === next.join()
  return { ...renamed, schedules: unchanged ? past : [...past, { from, weekdays: next }] }
}

export function toggleDay(habit: Habit, date: DateStr, today: DateStr): Habit {
  if (!canToggle(habit, date, today)) return habit
  const done = habit.done.includes(date)
    ? habit.done.filter((d) => d !== date)
    : [...habit.done, date].sort()
  return { ...habit, done }
}
