import { useState, type FormEvent } from 'react'
import { clsx } from 'clsx'
import {
  PAGE_SIZE,
  useAdminVillages,
  type AdminVillage,
  type BanFilter,
  type SubscriptionStatus,
  type VillageQuery,
} from '@/api/admin'
import { Button, Card, Chip, Tabs } from '@/components/ui'
import { BusinessDrawer } from './BusinessDrawer'
import { BUSINESS_TYPE, formatDate, PLAN, STATUS } from './labels'

type View = 'businesses' | 'subscriptions'

const BAN_FILTERS: { key: BanFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Работают' },
  { key: 'banned', label: 'Заблокированы' },
]

const SUBSCRIPTION_FILTERS: { key: SubscriptionStatus | ''; label: string }[] = [
  { key: '', label: 'Все' },
  ...(Object.keys(STATUS) as SubscriptionStatus[]).map((key) => ({
    key,
    label: STATUS[key].label,
  })),
]

function FilterChips<K extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string
  items: { key: K; label: string }[]
  value: K
  onChange: (key: K) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={item.key === value}
          onClick={() => onChange(item.key)}
          className={clsx(
            'mh-chip cursor-pointer',
            item.key === value ? 'mh-chip--forest' : 'mh-chip--gold'
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

function SubscriptionChip({ village }: { village: AdminVillage }) {
  if (!village.subscription) return <Chip tone="red">Нет подписки</Chip>
  const status = STATUS[village.subscription.status]
  return <Chip tone={status.tone}>{status.label}</Chip>
}

function BanChip({ village }: { village: AdminVillage }) {
  return village.banned_at ? <Chip tone="red">Заблокирован</Chip> : <Chip>Работает</Chip>
}

/** Every business on the platform: search, filters, paging; a row opens the business card. */
export function BusinessesPage() {
  const [view, setView] = useState<View>('businesses')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState<VillageQuery>({
    q: '',
    status: 'all',
    subscription: '',
    offset: 0,
  })
  const [openId, setOpenId] = useState<string | null>(null)
  const list = useAdminVillages(query)

  const update = (changes: Partial<VillageQuery>) =>
    setQuery((current) => ({ ...current, offset: 0, ...changes }))
  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    update({ q: search })
  }

  const total = list.data?.total ?? 0
  const villages = list.data?.villages ?? []
  const first = total === 0 ? 0 : query.offset + 1
  const last = Math.min(query.offset + PAGE_SIZE, total)

  return (
    <section aria-labelledby="businesses-title" className="mh-wood">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="businesses-title" className="font-pixel text-lg leading-relaxed text-ink">
            Бизнесы на Меже
          </h1>
          <p className="text-sm text-muted">Деревни владельцев, их подписки и блокировки.</p>
        </div>
        <form role="search" onSubmit={onSearch} className="flex w-full max-w-md gap-2">
          <label htmlFor="admin-search" className="sr-only">
            Поиск по названию, городу или владельцу
          </label>
          <input
            id="admin-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Название, город, почта владельца"
            className="mh-input"
          />
          <Button type="submit" variant="wood">
            Найти
          </Button>
        </form>
      </div>

      <Tabs<View>
        label="Разделы"
        value={view}
        onChange={(next) => {
          setView(next)
          update({ status: 'all', subscription: '' })
        }}
        items={[
          { key: 'businesses', label: 'Бизнесы' },
          { key: 'subscriptions', label: 'Подписки' },
        ]}
      />

      <div className="mt-4 mb-4">
        {view === 'businesses' ? (
          <FilterChips
            label="Состояние бизнеса"
            items={BAN_FILTERS}
            value={query.status}
            onChange={(status) => update({ status })}
          />
        ) : (
          <FilterChips
            label="Статус подписки"
            items={SUBSCRIPTION_FILTERS}
            value={query.subscription}
            onChange={(subscription) => update({ subscription })}
          />
        )}
      </div>

      {list.isError ? (
        <p role="alert" className="mh-error">
          Не удалось загрузить бизнесы. Обновите страницу.
        </p>
      ) : list.isPending ? (
        <p role="status" className="text-sm text-muted">
          Загружаем бизнесы…
        </p>
      ) : villages.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">Ничего не нашлось.</Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-parchment font-pixel text-[9px] text-muted">
              <tr>
                <th className="px-4 py-3">Бизнес</th>
                {view === 'businesses' ? (
                  <>
                    <th className="px-4 py-3">Владелец</th>
                    <th className="px-4 py-3">Люди</th>
                    <th className="px-4 py-3">Подписка</th>
                    <th className="px-4 py-3">Состояние</th>
                  </>
                ) : (
                  <>
                    <th className="px-4 py-3">Тариф</th>
                    <th className="px-4 py-3">Статус</th>
                    <th className="px-4 py-3">Оплачено до</th>
                    <th className="px-4 py-3">Состояние</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {villages.map((village) => (
                <tr key={village.id} className="border-t-2 border-dashed border-sand">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setOpenId(village.id)}
                      className="text-left font-bold text-forest-deep hover:underline"
                    >
                      {village.name}
                    </button>
                    <span className="block text-xs text-muted">
                      {BUSINESS_TYPE[village.business_type]}
                      {village.city && ` · ${village.city}`}
                    </span>
                  </td>
                  {view === 'businesses' ? (
                    <>
                      <td className="px-4 py-3">
                        <span className="block">{village.owner.name || '—'}</span>
                        <span className="block text-xs text-muted">{village.owner.email}</span>
                      </td>
                      <td className="px-4 py-3">{village.member_count}</td>
                      <td className="px-4 py-3">
                        <SubscriptionChip village={village} />
                      </td>
                      <td className="px-4 py-3">
                        <BanChip village={village} />
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3">
                        {village.subscription ? PLAN[village.subscription.plan] : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <SubscriptionChip village={village} />
                      </td>
                      <td className="px-4 py-3">
                        {village.subscription
                          ? formatDate(village.subscription.current_period_end)
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <BanChip village={village} />
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>
          {first}–{last} из {total}
        </span>
        <div className="flex gap-2">
          <Button
            variant="light"
            size="sm"
            disabled={query.offset === 0}
            onClick={() => setQuery((q) => ({ ...q, offset: Math.max(0, q.offset - PAGE_SIZE) }))}
          >
            ◀ Назад
          </Button>
          <Button
            variant="light"
            size="sm"
            disabled={last >= total}
            onClick={() => setQuery((q) => ({ ...q, offset: q.offset + PAGE_SIZE }))}
          >
            Дальше ▶
          </Button>
        </div>
      </div>

      <BusinessDrawer villageId={openId} onClose={() => setOpenId(null)} />
    </section>
  )
}
