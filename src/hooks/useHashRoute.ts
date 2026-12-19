import { useEffect, useState } from 'react'

export type RouteName = 'dashboard' | 'practice' | 'quiz' | 'results' | 'cv' | 'history'

export interface Route {
  name: RouteName
  attemptId?: string
}

export function parseRoute(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '')
  if (clean === 'practice') return { name: 'practice' }
  if (clean === 'quiz') return { name: 'quiz' }
  if (clean === 'cv') return { name: 'cv' }
  if (clean === 'history') return { name: 'history' }
  if (clean === 'results' || clean.startsWith('results/')) {
    const attemptId = clean.split('/')[1]
    return { name: 'results', attemptId: attemptId || undefined }
  }
  return { name: 'dashboard' }
}

export function navigate(hash: string): void {
  if (typeof window === 'undefined') return
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  window.location.hash = hash
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parseRoute(typeof window === 'undefined' ? '' : window.location.hash),
  )

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
