import { useEffect, useState } from 'react'
import { toDateStr } from '../lib/dates'

/** Data local de hoje, atualizada à meia-noite e ao voltar para o aplicativo. */
export function useToday(): string {
  const [today, setToday] = useState(() => toDateStr(new Date()))
  useEffect(() => {
    const refresh = () => setToday(toDateStr(new Date()))
    const timer = setInterval(refresh, 15_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}
