/** Data de calendário local no formato AAAA-MM-DD. Comparável como texto. */
export type DateStr = string

const pad = (n: number, size = 2) => String(n).padStart(size, '0')

export function toDateStr(d: Date): DateStr {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// A aritmética usa UTC só como calendário neutro: assim o horário de verão não
// faz nenhum dia ter 23 ou 25 horas.
function toUtc(date: DateStr): Date {
  return new Date(`${date}T00:00:00Z`)
}

const fromUtc = (d: Date): DateStr => d.toISOString().slice(0, 10)

export function isValidDate(value: unknown): value is DateStr {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = toUtc(value)
  return !Number.isNaN(d.getTime()) && fromUtc(d) === value
}

export function addDays(date: DateStr, n: number): DateStr {
  const d = toUtc(date)
  d.setUTCDate(d.getUTCDate() + n)
  return fromUtc(d)
}

/** 0 = domingo … 6 = sábado */
export const weekdayOf = (date: DateStr): number => toUtc(date).getUTCDay()

/** Segunda-feira da semana que contém a data. */
export const startOfWeek = (date: DateStr): DateStr => addDays(date, -((weekdayOf(date) + 6) % 7))

export const startOfMonth = (date: DateStr): DateStr => `${date.slice(0, 7)}-01`

export function addMonths(date: DateStr, n: number): DateStr {
  const d = toUtc(startOfMonth(date))
  d.setUTCMonth(d.getUTCMonth() + n)
  return fromUtc(d)
}

export function daysBetween(from: DateStr, to: DateStr): DateStr[] {
  const out: DateStr[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

export const daysOfMonth = (date: DateStr): DateStr[] =>
  daysBetween(startOfMonth(date), addDays(addMonths(date, 1), -1))

export function format(date: DateStr, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'UTC' }).format(toUtc(date))
}

/** Ordem de exibição: segunda a domingo. */
export const WEEKDAYS = [
  { value: 1, short: 'seg', long: 'segunda-feira' },
  { value: 2, short: 'ter', long: 'terça-feira' },
  { value: 3, short: 'qua', long: 'quarta-feira' },
  { value: 4, short: 'qui', long: 'quinta-feira' },
  { value: 5, short: 'sex', long: 'sexta-feira' },
  { value: 6, short: 'sáb', long: 'sábado' },
  { value: 0, short: 'dom', long: 'domingo' },
]

export function describeWeekdays(weekdays: number[]): string {
  if (weekdays.length === 7) return 'todos os dias'
  return WEEKDAYS.filter((d) => weekdays.includes(d.value)).map((d) => d.short).join(', ')
}
