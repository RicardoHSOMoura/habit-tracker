import { addDays, daysBetween, describeWeekdays, format, WEEKDAYS, weekdayOf } from '../lib/dates'
import { currentWeekdays, type Habit } from '../lib/habits'
import { dayState, formatRate, habitStats } from '../lib/stats'
import { DayButton } from './DayButton'

type Props = {
  habits: Habit[]
  today: string
  onToggle: (id: string, date: string) => void
  onAdd: () => void
}

export function Dashboard({ habits, today, onToggle, onAdd }: Props) {
  const states = habits.map((h) => dayState(h, today, today))
  const done = states.filter((s) => s === 'done').length
  const expected = done + states.filter((s) => s === 'pending').length

  return (
    <main>
      <div className="page-head">
        <div>
          <h1>Hoje</h1>
          <p className="muted">{format(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        {habits.length > 0 && <button type="button" className="primary" onClick={onAdd}>Novo hábito</button>}
      </div>

      {habits.length === 0 ? (
        <section className="card empty">
          <h2>Nenhum hábito ainda</h2>
          <p className="muted">Crie o primeiro e comece a marcar os dias.</p>
          <button type="button" className="primary" onClick={onAdd}>Criar primeiro hábito</button>
        </section>
      ) : (
        <>
          <section className="card summary" aria-live="polite">
            {expected === 0 ? (
              <p>Nenhum hábito programado para hoje.</p>
            ) : (
              <>
                <p><strong>{done} de {expected}</strong> {done === 1 ? 'feito' : 'feitos'}</p>
                <progress max={expected} value={done} aria-label="Progresso de hoje" />
              </>
            )}
          </section>
          <ul className="habits">
            {habits.map((habit) => (
              <HabitRow key={habit.id} habit={habit} today={today} onToggle={(date) => onToggle(habit.id, date)} />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

function HabitRow({ habit, today, onToggle }: { habit: Habit; today: string; onToggle: (date: string) => void }) {
  const state = dayState(habit, today, today)
  const { month, all } = habitStats(habit, today)
  return (
    <li className="card habit">
      <label className="check">
        <input
          type="checkbox"
          checked={state === 'done'}
          disabled={state !== 'done' && state !== 'pending'}
          onChange={() => onToggle(today)}
          aria-label={`${habit.name}: feito hoje`}
        />
      </label>
      <div className="habit-name">
        <a href={`#/habito/${encodeURIComponent(habit.id)}`}>{habit.name}</a>
        <span className="muted small">
          {describeWeekdays(currentWeekdays(habit))}
          {state === 'off' && ' · não programado hoje'}
        </span>
      </div>
      <div className="strip" role="group" aria-label={`Últimos 7 dias de ${habit.name}`}>
        {daysBetween(addDays(today, -6), today).map((date) => (
          <DayButton key={date} habit={habit} date={date} today={today} onToggle={onToggle}>
            {WEEKDAYS.find((d) => d.value === weekdayOf(date))!.short}
          </DayButton>
        ))}
      </div>
      <dl className="figures">
        <div><dt>no mês</dt><dd>{formatRate(month.rate)}</dd></div>
        <div><dt>dias feitos</dt><dd>{all.done}</dd></div>
      </dl>
    </li>
  )
}
