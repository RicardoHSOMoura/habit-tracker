import { describe, expect, it } from 'vitest'
import { createHabit, editHabit, toggleDay, type Habit } from './habits'
import { countRange, dayState, formatRate, habitStats } from './stats'

const ALL = [0, 1, 2, 3, 4, 5, 6]
const today = '2026-12-29' // terça-feira
const habit = (createdOn: string, days = ALL, done: string[] = []): Habit => ({
  ...createHabit('a', 'Ler', days, createdOn),
  done,
})

describe('contagem', () => {
  it('hoje sem marcação é pendente e não reduz a taxa', () => {
    const h = habit('2026-12-28', ALL, ['2026-12-28'])
    expect(habitStats(h, today).all).toEqual({ expected: 2, done: 1, missed: 0, pending: 1, rate: 1 })
  })
  it('não há taxa sem dias avaliados', () => {
    expect(habitStats(habit(today), today).all.rate).toBeNull()
    expect(formatRate(null)).toBe('—')
  })
  it('ignora dias não programados, mesmo se marcados', () => {
    // seg/qua/sex; 23 = qua, 24 = qui, 25 = sex, 28 = seg
    const h = habit('2026-12-23', [1, 3, 5], ['2026-12-23', '2026-12-24'])
    expect(dayState(h, '2026-12-24', today)).toBe('off')
    expect(habitStats(h, today).all).toEqual({ expected: 3, done: 1, missed: 2, pending: 0, rate: 1 / 3 })
  })
  it('separa semana, mês e total na virada do ano', () => {
    const h = habit('2026-12-20', ALL, ['2026-12-31', '2027-01-01'])
    const s = habitStats(h, '2027-01-02')
    expect(s.week).toMatchObject({ expected: 6, done: 2, missed: 3, pending: 1 })
    expect(s.month).toMatchObject({ expected: 2, done: 1, missed: 0, pending: 1 })
    expect(s.all).toMatchObject({ expected: 14, done: 2, missed: 11, pending: 1 })
  })
  it('conta 29 de fevereiro', () => {
    expect(countRange(habit('2028-02-01'), '2028-02-01', '2028-03-01').missed).toBe(29)
  })
  it('só mostra 100% quando nada foi perdido', () => {
    expect(formatRate(1)).toBe('100%')
    expect(formatRate(9999 / 10000)).toBe('99,9%')
    expect(formatRate(2 / 3)).toBe('66,6%')
    expect(formatRate(0.29)).toBe('29%')
  })
})

describe('mudança de programação', () => {
  it('preserva o passado e vale a partir de hoje', () => {
    const h = editHabit(habit('2026-12-27'), 'Ler', [1], today)
    expect(dayState(h, '2026-12-27', today)).toBe('missed')
    expect(dayState(h, today, today)).toBe('off')
    expect(dayState(h, '2027-01-04', '2027-01-04')).toBe('pending')
  })
  it('duas edições no mesmo dia não acumulam histórico', () => {
    const original = habit('2026-12-27')
    const once = editHabit(original, 'Ler', [1], today)
    expect(editHabit(once, 'Ler', [2], today).schedules).toHaveLength(2)
    expect(editHabit(once, 'Ler', ALL, today).schedules).toEqual(original.schedules)
  })
  it('editar no dia da criação substitui a programação', () => {
    expect(editHabit(habit(today), 'Ler', [2], today).schedules).toEqual([{ from: today, weekdays: [2] }])
  })
})

describe('marcação', () => {
  it('marca e desmarca dias passados', () => {
    const h = toggleDay(habit('2026-12-20'), '2026-12-21', today)
    expect(h.done).toEqual(['2026-12-21'])
    expect(toggleDay(h, '2026-12-21', today).done).toEqual([])
  })
  it('recusa futuro, antes da criação e dia não programado', () => {
    const h = habit('2026-12-20', [1])
    for (const d of ['2026-12-14', '2027-01-04', '2026-12-22']) expect(toggleDay(h, d, today)).toBe(h)
  })
})
