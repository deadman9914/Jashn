import { createContext, useCallback, useContext, useState } from 'react'

const Ctx = createContext(() => {})
export const useToast = () => useContext(Ctx)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const toast = useCallback((text, bad = false) => {
    const id = Math.random().toString(36).slice(2)
    setItems((p) => [...p, { id, text, bad }])
    setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), 3800)
  }, [])
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="toasts" aria-live="polite">{items.map((t) => <div key={t.id} className={'toast' + (t.bad ? ' bad' : '')}>{t.text}</div>)}</div>
    </Ctx.Provider>
  )
}
