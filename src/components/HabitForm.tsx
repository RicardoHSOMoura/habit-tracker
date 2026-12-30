import { useEffect, useRef, useState, type FormEvent } from 'react'
import { WEEKDAYS } from '../lib/dates'
import { currentWeekdays, type Habit } from '../lib/habits'

type Props = {
  habit?: Habit
  onSave: (name: string, weekdays: number[]) => void
  onClose: () => void
}

export function HabitForm({ habit, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(habit?.name ?? '')
  const [weekdays, setWeekdays] = useState(habit ? currentWeekdays(habit) : WEEKDAYS.map((d) => d.value))
  const [error, setError] = useState('')

  useEffect(() => {
    const el = dialog.current!
    if (!el.open) el.showModal()
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError('Dê um nome ao hábito.')
    if (weekdays.length === 0) return setError('Escolha ao menos um dia da semana.')
    onSave(name, weekdays)
    onClose()
  }

  const toggle = (day: number) =>
    setWeekdays((days) => (days.includes(day) ? days.filter((d) => d !== day) : [...days, day]))

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="form-title">
      <form onSubmit={submit} noValidate>
        <h2 id="form-title">{habit ? 'Editar hábito' : 'Novo hábito'}</h2>
        <label className="field">
          Nome
          <input type="text" value={name} maxLength={80} autoFocus placeholder="Ex.: Ler 20 minutos" onChange={(e) => setName(e.target.value)} />
        </label>
        <fieldset>
          <legend>Dias da semana</legend>
          <div className="weekdays">
            {WEEKDAYS.map((d) => (
              <label key={d.value} title={d.long}>
                <input type="checkbox" checked={weekdays.includes(d.value)} onChange={() => toggle(d.value)} />
                <span>{d.short}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {habit && <p className="muted small">Mudanças nos dias valem a partir de hoje. O histórico anterior não muda.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions end">
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary">Salvar</button>
        </div>
      </form>
    </dialog>
  )
}
