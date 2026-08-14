import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { router } from './router'
import { useLock } from './store/lock'
import { useFinance } from './store/finance'
import { useSync } from './store/sync'
import { PinScreen } from './lock/PinScreen'

export default function App() {
  const { hasPin, locked, checkSetup } = useLock()
  const { loaded, load } = useFinance()

  useEffect(() => {
    checkSetup()
    // Hydrate local data, then start sync (pulls remote so this device catches up).
    load().then(() => useSync.getState().init())
  }, [checkSetup, load])

  // Pull again when the user returns to the tab or reconnects — this is what makes
  // a lançamento feito no celular aparecer no PC assim que ele volta ao foco.
  useEffect(() => {
    const trigger = () => {
      if (document.visibilityState === 'visible') void useSync.getState().syncNow()
    }
    const onOnline = () => void useSync.getState().syncNow()
    document.addEventListener('visibilitychange', trigger)
    window.addEventListener('focus', trigger)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', trigger)
      window.removeEventListener('focus', trigger)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  // Still resolving PIN existence / hydrating the DB.
  if (hasPin === null || !loaded) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border-hi)] border-t-accent" />
      </div>
    )
  }

  // A PIN is optional (enabled from Settings). Once set, the app locks on load.
  if (locked) return <PinScreen />

  return <RouterProvider router={router} />
}
