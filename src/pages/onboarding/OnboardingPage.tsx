import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLogout } from '@/api/auth'
import { useBuildVillage, useHouseCatalog } from '@/api/villages'
import { AuthFooter } from '@/components/AuthFooter'
import { LogoMark } from '@/components/Logo'
import { Badge, Button, Stepper, type BusinessType } from '@/components/ui'
import { errorDetail } from '@/lib/api'
import { businessTypeOption, extraHousesLabel } from './businessTypes'
import { HousesStep } from './HousesStep'
import { NAME_MAX, VillageStep } from './VillageStep'

type Step = 'village' | 'houses'

export function OnboardingPage() {
  const navigate = useNavigate()
  const logout = useLogout()
  const build = useBuildVillage()

  const [step, setStep] = useState<Step>('village')
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [type, setType] = useState<BusinessType | null>(null)
  const [nameTouched, setNameTouched] = useState(false)
  // Houses are seeded from the catalog once per chosen type; user toggles survive «Назад».
  const [houses, setHouses] = useState<{ type: BusinessType; keys: Set<string> } | null>(null)
  const [createdId, setCreatedId] = useState<string | null>(null)

  const catalog = useHouseCatalog(step === 'houses' ? type : null)

  const trimmedName = name.trim()
  const nameError = nameTouched && !trimmedName ? 'Нужно название деревни' : undefined
  const canContinue = trimmedName.length > 0 && trimmedName.length <= NAME_MAX && type !== null

  const enabled =
    houses && houses.type === type
      ? houses.keys
      : new Set((catalog.data ?? []).filter((h) => h.recommended).map((h) => h.key))

  const toggleHouse = (key: string, on: boolean) => {
    const next = new Set(enabled)
    if (on) next.add(key)
    else next.delete(key)
    setHouses({ type: type as BusinessType, keys: next })
  }

  const goNext = () => {
    setNameTouched(true)
    if (canContinue) setStep('houses')
  }

  const onBuild = () => {
    build.mutate(
      {
        draft: {
          name: trimmedName,
          city: city.trim(),
          business_type: type as BusinessType,
          houses: [...enabled],
        },
        existingId: createdId,
        onCreated: setCreatedId,
      },
      { onSuccess: () => navigate('/', { replace: true }) }
    )
  }

  const onLogout = () =>
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })

  const extras = type ? businessTypeOption(type).extras.length : 0

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-white px-6 py-3">
        <span className="flex items-center gap-2 font-heading text-lg font-bold text-forest-deep">
          <LogoMark className="h-8 w-8" /> MejaHub
        </span>
        <Stepper steps={['Аккаунт', 'Деревня', 'Дома']} current={step === 'village' ? 1 : 2} />
        <Button variant="ghost" size="sm" onClick={onLogout}>
          Выйти
        </Button>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {step === 'village' ? (
          <VillageStep
            name={name}
            city={city}
            type={type}
            nameError={nameError}
            onName={setName}
            onCity={setCity}
            onType={setType}
          />
        ) : catalog.isError ? (
          <p role="alert" className="rounded-xl bg-terracotta-soft p-4 text-terracotta">
            Не удалось загрузить список домов. Обновите страницу.
          </p>
        ) : catalog.data ? (
          <HousesStep
            villageName={trimmedName}
            type={type as BusinessType}
            catalog={catalog.data}
            enabled={enabled}
            onToggle={toggleHouse}
          />
        ) : (
          <p role="status" className="text-gray-500">
            Загружаем дома…
          </p>
        )}
      </main>

      {/* Static, not sticky: it must never cover the last cards. */}
      <div className="border-t border-hairline bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          {step === 'village' ? (
            <Button variant="secondary" onClick={() => navigate('/')}>
              ← В кабинет
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setStep('village')}>
              ← Назад
            </Button>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {build.isError && (
              <span role="alert" className="text-sm text-terracotta">
                {errorDetail(build.error, 'Не удалось построить деревню. Попробуйте ещё раз.')}
              </span>
            )}
            {step === 'village' ? (
              <>
                {type && (
                  <Badge>
                    Выбрано: {businessTypeOption(type).title}
                    {type !== 'other' && ` · ${extraHousesLabel(extras)}`}
                  </Badge>
                )}
                <Button size="lg" onClick={goNext} disabled={type === null}>
                  Дальше: дома →
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                onClick={onBuild}
                loading={build.isPending}
                disabled={!catalog.data}
              >
                {build.isPending ? 'Строим…' : 'Построить деревню →'}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="px-6 pb-4">
        <div className="mx-auto max-w-6xl">
          <AuthFooter />
        </div>
      </div>
    </div>
  )
}
