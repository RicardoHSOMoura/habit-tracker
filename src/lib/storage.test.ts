import { afterEach, describe, expect, it, vi } from 'vitest'
import { createHabit, emptyData, type AppData } from './habits'
import { loadData, parseData, saveData } from './storage'

const data: AppData = {
  version: 1,
  habits: [{ ...createHabit('a', 'Ler', [1, 3], '2026-12-20'), done: ['2026-12-21'] }],
}
const withHabit = (patch: object) => JSON.stringify({ version: 1, habits: [{ ...data.habits[0], ...patch }] })

afterEach(() => vi.unstubAllGlobals())

describe('parseData', () => {
  it('aceita o que o aplicativo exporta', () => {
    expect(parseData(JSON.stringify(data))).toEqual(data)
  })
  it.each([
    ['texto solto', 'oi'],
    ['outro JSON', '{"a":1}'],
    ['versão desconhecida', '{"version":2,"habits":[]}'],
    ['nome vazio', withHabit({ name: ' ' })],
    ['data impossível', withHabit({ done: ['2026-02-30'] })],
    ['dia da semana inválido', withHabit({ schedules: [{ from: '2026-12-20', weekdays: [7] }] })],
    ['sem programação', withHabit({ schedules: [] })],
    ['início divergente', withHabit({ schedules: [{ from: '2026-12-25', weekdays: [1] }] })],
    ['ids repetidos', JSON.stringify({ version: 1, habits: [data.habits[0], data.habits[0]] })],
  ])('recusa %s', (_, text) => {
    expect(() => parseData(text)).toThrow()
  })
})

describe('localStorage', () => {
  it('começa vazio', () => {
    vi.stubGlobal('localStorage', { getItem: () => null })
    expect(loadData()).toEqual({ ok: true, data: emptyData() })
  })
  it('preserva o conteúdo corrompido e informa o erro', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{quebrado' })
    expect(loadData()).toMatchObject({ ok: false, raw: '{quebrado' })
  })
  it('informa quando não consegue salvar', () => {
    vi.stubGlobal('localStorage', { setItem: () => { throw new Error('cheio') } })
    expect(saveData(data)).toBe(false)
  })
})
