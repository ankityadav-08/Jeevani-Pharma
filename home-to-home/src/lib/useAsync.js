import { useEffect, useState } from 'react'

export function useAsync(fn, deps = []) {
  const [state, set] = useState({ data: null, loading: true, error: '' })
  useEffect(() => {
    let alive = true
    set((s) => ({ ...s, loading: true }))
    Promise.resolve().then(fn).then(
      (data) => alive && set({ data, loading: false, error: '' }),
      (e) => alive && set({ data: null, loading: false, error: e?.message || 'Something went wrong' })
    )
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}
