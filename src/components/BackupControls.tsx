import { useRef, useState } from 'react'
import type { AppData } from '../lib/habits'
import { parseData } from '../lib/storage'

export function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type Props = {
  /** Ausente quando os dados salvos não puderam ser lidos. */
  data?: AppData
  today: string
  onImport: (data: AppData) => void
}

export function BackupControls({ data, today, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  const importFile = async (file: File) => {
    try {
      const next = parseData(await file.text())
      const question = `Substituir todos os dados atuais pelo backup, com ${next.habits.length} hábito(s)?`
      if (!window.confirm(question)) return
      onImport(next)
      setMessage({ text: 'Backup importado.', error: false })
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e)
      setMessage({ text: `Não foi possível importar. ${reason}`, error: true })
    }
  }

  return (
    <div className="backup">
      <div className="actions">
        {data && (
          <button type="button" onClick={() => download(JSON.stringify(data, null, 2), `habitos-${today}.json`)}>
            Exportar backup
          </button>
        )}
        <button type="button" onClick={() => input.current?.click()}>Importar backup</button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void importFile(file)
          }}
        />
      </div>
      {message && <p className={message.error ? 'error' : 'muted'} role="status">{message.text}</p>}
    </div>
  )
}
