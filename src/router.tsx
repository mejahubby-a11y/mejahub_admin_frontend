import type { RouteObject } from 'react-router-dom'
import { GuestOnly, RequireAuth } from '@/components/guards'
import { AdminShell } from '@/pages/admin/AdminShell'
import { BusinessesPage } from '@/pages/admin/BusinessesPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const routes: RouteObject[] = [
  {
    path: '/login',
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminShell>
          <BusinessesPage />
        </AdminShell>
      </RequireAuth>
    ),
  },
  { path: '*', element: <NotFoundPage /> },
]
