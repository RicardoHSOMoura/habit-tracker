import { describeWeekdays, format } from '../lib/dates'
import { currentWeekdays, type Habit } from '../lib/habits'
import { formatRate, habitStats, type Counts } from '../lib/stats'
import { MonthCalendar } from './MonthCalendar'

type Props = {
  habit: Habit
  today: string
  onToggle: (date: string) => void
  onEdit: () => void
  onRemove: () => void
}

export function HabitDetail({ habit, today, onToggle, onEdit, onRemove }: Props) {
  const stats = habitStats(habit, today)
  const periods = [stats.week, stats.month, stats.all]
  const rows: [string, (c: Counts) => number][] = [
    ['Previstos', (c) => c.expected],
    ['Feitos', (c) => c.done],
    ['Perdidos', (c) => c.missed],
    ['Pendentes', (c) => c.pending],
  ]

  const confirmRemove = () => {
    if (window.confirm(`Excluir "${habit.name}" e todo o seu histórico? Isso não pode ser desfeito.`)) onRemove()
  }

  return (
    <main>
      <a href="#/" className="back">← Painel</a>
      <div className="page-head">
        <div>
          <h1>{habit.name}</h1>
          <p className="muted">
            {describeWeekdays(currentWeekdays(habit))} · criado em {format(habit.createdOn, { dateStyle: 'long' })}
          </p>
        </div>
        <div className="actions">
          <button type="button" onClick={onEdit}>Editar</button>
          <button type="button" className="danger" onClick={confirmRemove}>Excluir</button>
        </div>
      </div>

      <section className="card">
        <h2>Contagem</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Dias</th>
              <th scope="col">Esta semana</th>
              <th scope="col">Este mês</th>
              <th scope="col">Desde o início</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {periods.map((c, i) => <td key={i}>{value(c)}</td>)}
              </tr>
            ))}
            <tr className="rate">
              <th scope="row">Taxa</th>
              {periods.map((c, i) => <td key={i}>{formatRate(c.rate)}</td>)}
            </tr>
          </tbody>
        </table>
        <p className="muted small">
          Taxa = feitos ÷ (feitos + perdidos). O dia de hoje só entra na taxa depois de marcado ou quando terminar.
        </p>
      </section>

      <MonthCalendar habit={habit} today={today} onToggle={onToggle} />
    </main>
  )
}
