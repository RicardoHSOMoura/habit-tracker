import { useState } from 'react'
import { addMonths, daysOfMonth, format, startOfMonth, WEEKDAYS, weekdayOf } from '../lib/dates'
import type { Habit } from '../lib/habits'
import { STATE_LABEL, type DayState } from '../lib/stats'
import { DayButton, STATE_MARK } from './DayButton'

const LEGEND: DayState[] = ['done', 'missed', 'pending', 'off']

type Props = { habit: Habit; today: string; onToggle: (date: string) => void }

export function MonthCalendar({ habit, today, onToggle }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(today))
  const days = daysOfMonth(month)
  const offset = (weekdayOf(month) + 6) % 7

  return (
    <section className="card">
      <div className="calendar-head">
        <button type="button" aria-label="Mês anterior" disabled={month <= startOfMonth(habit.createdOn)} onClick={() => setMonth(addMonths(month, -1))}>‹</button>
        <h2 aria-live="polite">{format(month, { month: 'long', year: 'numeric' })}</h2>
        <button type="button" aria-label="Próximo mês" disabled={month >= startOfMonth(today)} onClick={() => setMonth(addMonths(month, 1))}>›</button>
      </div>
      <div className="calendar">
        {WEEKDAYS.map((d) => <div key={d.value} className="calendar-weekday" aria-hidden="true">{d.short}</div>)}
        {days.map((date, i) => (
          <div key={date} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
            <DayButton habit={habit} date={date} today={today} onToggle={onToggle}>{Number(date.slice(8))}</DayButton>
          </div>
        ))}
      </div>
      <p className="legend muted small">
        {LEGEND.map((s) => <span key={s}>{STATE_MARK[s]} {STATE_LABEL[s]}</span>)}
      </p>
      <p className="muted small">Clique em um dia para marcar ou corrigir.</p>
    </section>
  )
}
