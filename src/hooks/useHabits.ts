import { useEffect, useRef, useState } from 'react'
import { createHabit, editHabit, emptyData, toggleDay, type AppData, type Habit } from '../lib/habits'
import { loadData, saveData, STORAGE_KEY, type LoadResult } from '../lib/storage'

// crypto.randomUUID só existe em HTTPS/localhost; isto também funciona pela rede local.
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function useHabits(today: string) {
  const [loaded, setLoaded] = useState<LoadResult>(loadData)
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef(loaded)

  const show = (result: LoadResult) => {
    latest.current = result
    setLoaded(result)
  }

  // Mantém abas abertas ao mesmo tempo em sincronia.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) show(loadData())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const replaceAll = (data: AppData) => {
    show({ ok: true, data })
    setSaveFailed(!saveData(data))
  }

  const update = (change: (habits: Habit[]) => Habit[]) => {
    // Com dados ilegíveis, nada é gravado até o usuário decidir o que fazer.
    if (!latest.current.ok) return
    replaceAll({ version: 1, habits: change(latest.current.data.habits) })
  }

  const updateOne = (id: string, change: (habit: Habit) => Habit) =>
    update((habits) => habits.map((h) => (h.id === id ? change(h) : h)))

  return {
    loaded,
    saveFailed,
    replaceAll,
    reset: () => replaceAll(emptyData()),
    add: (name: string, weekdays: number[]) =>
      update((habits) => [...habits, createHabit(newId(), name, weekdays, today)]),
    edit: (id: string, name: string, weekdays: number[]) =>
      updateOne(id, (h) => editHabit(h, name, weekdays, today)),
    remove: (id: string) => update((habits) => habits.filter((h) => h.id !== id)),
    toggle: (id: string, date: string) => updateOne(id, (h) => toggleDay(h, date, today)),
  }
}
