import { useEffect, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Navigate, useLocation } from 'react-router-dom'
import { ME_KEY, useMe } from '@/api/auth'
import { SESSION_EXPIRED_EVENT } from '@/lib/api'
import { returnPath } from '@/lib/returnPath'
import { CurrentUserContext } from '@/lib/currentUser'

function FullPageLoader() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-cream">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-meadow border-t-forest" />
      <span className="sr-only">Загрузка</span>
    </div>
  )
}

function FullPageError() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-8 text-center">
      <p className="max-w-sm text-sm text-gray-700">
        Не удалось связаться с сервером. Проверьте соединение и обновите страницу.
      </p>
    </div>
  )
}

/** Drops the cached user when the API reports the session is gone. */
export function SessionWatcher() {
  const queryClient = useQueryClient()
  useEffect(() => {
    const onExpired = () => queryClient.setQueryData(ME_KEY, null)
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [queryClient])
  return null
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { data: user, isPending, isError } = useMe()
  const location = useLocation()
  if (isPending) return <FullPageLoader />
  if (isError) return <FullPageError />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <CurrentUserContext.Provider value={user}>{children}</CurrentUserContext.Provider>
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useMe()
  const location = useLocation()
  if (isPending) return <FullPageLoader />
  // Same target as the login form, so the two redirects never race each other.
  if (user) return <Navigate to={returnPath(location.state)} replace />
  return <>{children}</>
}
