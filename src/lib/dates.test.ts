import { describe, expect, it } from 'vitest'
import { addDays, addMonths, daysOfMonth, isValidDate, startOfWeek, toDateStr } from './dates'

describe('dates', () => {
  it('usa a data local, inclusive perto da meia-noite', () => {
    expect(toDateStr(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(toDateStr(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })
  it('vira mês e ano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
    expect(addMonths('2026-12-31', 1)).toBe('2027-01-01')
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-01')
  })
  it('trata anos bissextos', () => {
    expect(daysOfMonth('2028-02-10')).toHaveLength(29)
    expect(daysOfMonth('2026-02-10')).toHaveLength(28)
    expect(isValidDate('2028-02-29')).toBe(true)
    expect(isValidDate('2026-02-29')).toBe(false)
  })
  it('começa a semana na segunda', () => {
    expect(startOfWeek('2026-12-29')).toBe('2026-12-28')
    expect(startOfWeek('2026-12-28')).toBe('2026-12-28')
    expect(startOfWeek('2027-01-03')).toBe('2026-12-28')
  })
  it('recusa datas malformadas', () => {
    for (const v of ['2026-13-01', '2026-1-1', '', null, 20260101]) expect(isValidDate(v)).toBe(false)
  })
})
