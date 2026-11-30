import type { RouteObject } from 'react-router-dom'
import { GuestOnly, RequireAuth } from '@/components/guards'
import { CabinetPage } from '@/pages/cabinet/CabinetPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage'
import { HousePage } from '@/pages/village/HousePage'
import { VillageLayout } from '@/pages/village/VillageLayout'
import { VillageOverview } from '@/pages/village/VillageOverview'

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
        <CabinetPage />
      </RequireAuth>
    ),
  },
  {
    path: '/onboarding',
    element: (
      <RequireAuth>
        <OnboardingPage />
      </RequireAuth>
    ),
  },
  {
    path: '/v/:villageId',
    element: (
      <RequireAuth>
        <VillageLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <VillageOverview /> },
      { path: ':houseKey', element: <HousePage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]
