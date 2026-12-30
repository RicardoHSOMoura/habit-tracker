import { isValidDate } from './dates'
import { emptyData, type AppData, type Habit, type Schedule } from './habits'

export const STORAGE_KEY = 'habitos-diarios'

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function fail(message: string): never {
  throw new Error(message)
}

function parseSchedules(value: unknown, createdOn: string, where: string): Schedule[] {
  if (!Array.isArray(value) || value.length === 0) fail(`${where}: programação ausente.`)
  const schedules = value.map((s: unknown): Schedule => {
    if (!isObject(s) || !isValidDate(s.from)) fail(`${where}: programação com data inválida.`)
    const days = s.weekdays
    if (
      !Array.isArray(days) ||
      days.length === 0 ||
      new Set(days).size !== days.length ||
      !days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    ) {
      fail(`${where}: dias da semana inválidos.`)
    }
    return { from: s.from, weekdays: [...(days as number[])].sort((a, b) => a - b) }
  })
  const ordered = schedules.every((s, i) => i === 0 || schedules[i - 1]!.from < s.from)
  if (schedules[0]!.from !== createdOn || !ordered) fail(`${where}: programação fora de ordem.`)
  return schedules
}

function parseHabit(value: unknown, index: number): Habit {
  const where = `Hábito ${index + 1}`
  if (!isObject(value)) fail(`${where}: formato inválido.`)
  const { id, name, createdOn, schedules, done } = value
  if (typeof id !== 'string' || !id) fail(`${where}: identificador ausente.`)
  if (typeof name !== 'string' || !name.trim()) fail(`${where}: nome ausente.`)
  if (!isValidDate(createdOn)) fail(`${where}: data de criação inválida.`)
  if (!Array.isArray(done) || !done.every(isValidDate)) fail(`${where}: dias marcados inválidos.`)
  return {
    id,
    name: name.trim(),
    createdOn,
    schedules: parseSchedules(schedules, createdOn, where),
    done: [...new Set(done)].sort(),
  }
}

/** Valida o conteúdo inteiro; lança um erro legível se algo estiver errado. */
export function parseData(text: string): AppData {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    fail('O conteúdo não é um JSON válido.')
  }
  if (!isObject(raw) || !Array.isArray(raw.habits)) fail('O conteúdo não é um backup deste aplicativo.')
  if (raw.version !== 1) fail('Versão de dados não reconhecida.')
  const habits = raw.habits.map(parseHabit)
  if (new Set(habits.map((h) => h.id)).size !== habits.length) fail('Há hábitos com identificador repetido.')
  return { version: 1, habits }
}

export type LoadResult =
  | { ok: true; data: AppData }
  | { ok: false; error: string; raw: string | null }

export function loadData(): LoadResult {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
    return { ok: true, data: raw === null ? emptyData() : parseData(raw) }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e), raw }
  }
}

/** Devolve false se o navegador recusou a gravação. */
export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
