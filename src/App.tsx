import { useEffect, useState } from 'react'
import { BackupControls, download } from './components/BackupControls'
import { Dashboard } from './components/Dashboard'
import { HabitDetail } from './components/HabitDetail'
import { HabitForm } from './components/HabitForm'
import { useHabits } from './hooks/useHabits'
import { useToday } from './hooks/useToday'

function useSelectedId(): string | null {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const match = /^#\/habito\/([^/]+)$/.exec(hash)
  if (!match) return null
  try {
    return decodeURIComponent(match[1]!)
  } catch {
    return null
  }
}

export default function App() {
  const today = useToday()
  const store = useHabits(today)
  const selectedId = useSelectedId()
  const [form, setForm] = useState<'new' | 'edit' | null>(null)
  const { loaded } = store

  if (!loaded.ok) {
    const { raw } = loaded
    const startOver = () => {
      if (window.confirm('Apagar os dados salvos e começar do zero? Isso não pode ser desfeito.')) store.reset()
    }
    return (
      <div className="app">
        <main>
          <section className="card">
            <h1>Não foi possível ler seus dados</h1>
            <p className="error">{loaded.error}</p>
            <p>Nada foi apagado. Baixe uma cópia do conteúdo salvo antes de continuar.</p>
            <div className="actions">
              {raw !== null && (
                <button type="button" className="primary" onClick={() => download(raw, `habitos-danificado-${today}.json`)}>
                  Baixar cópia
                </button>
              )}
              <button type="button" className="danger" onClick={startOver}>Começar do zero</button>
            </div>
            <BackupControls today={today} onImport={store.replaceAll} />
          </section>
        </main>
      </div>
    )
  }

  const { habits } = loaded.data
  const selected = habits.find((h) => h.id === selectedId)

  return (
    <div className="app">
      {store.saveFailed && (
        <p className="banner" role="alert">
          O navegador não conseguiu salvar a última alteração. Exporte um backup antes de fechar esta página.
        </p>
      )}
      {selected ? (
        <HabitDetail
          key={selected.id}
          habit={selected}
          today={today}
          onToggle={(date) => store.toggle(selected.id, date)}
          onEdit={() => setForm('edit')}
          onRemove={() => {
            store.remove(selected.id)
            window.location.hash = '#/'
          }}
        />
      ) : (
        <Dashboard habits={habits} today={today} onToggle={store.toggle} onAdd={() => setForm('new')} />
      )}
      <footer>
        <BackupControls data={loaded.data} today={today} onImport={store.replaceAll} />
        <p className="muted small">Seus dados ficam somente neste navegador.</p>
      </footer>
      {form === 'new' && <HabitForm onSave={store.add} onClose={() => setForm(null)} />}
      {form === 'edit' && selected && (
        <HabitForm habit={selected} onSave={(n, d) => store.edit(selected.id, n, d)} onClose={() => setForm(null)} />
      )}
    </div>
  )
}
