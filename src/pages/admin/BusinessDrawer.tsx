import { useState, type FormEvent, type ReactNode } from 'react'
import {
  useAdminVillage,
  useBanVillage,
  useUnbanVillage,
  useUpdateSubscription,
  type AdminVillageDetail,
  type SubscriptionPlan,
  type SubscriptionStatus,
} from '@/api/admin'
import { Button, Chip, Drawer, Field } from '@/components/ui'
import { errorDetail } from '@/lib/api'
import {
  BUSINESS_TYPE,
  formatDate,
  fromDateInput,
  houseTitle,
  MEMBER_ROLE,
  PLAN,
  STATUS,
  toDateInput,
} from './labels'

const BAN_REASON_MIN = 3

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 font-pixel text-[10px] text-ink">{title}</h3>
      {children}
    </section>
  )
}

function SubscriptionForm({ village }: { village: AdminVillageDetail }) {
  const current = village.subscription
  const [plan, setPlan] = useState<SubscriptionPlan>(current?.plan ?? 'start')
  const [status, setStatus] = useState<SubscriptionStatus>(current?.status ?? 'active')
  const [until, setUntil] = useState(current ? toDateInput(current.current_period_end) : '')
  const save = useUpdateSubscription()

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate({
      id: village.id,
      body: { plan, status, current_period_end: fromDateInput(until) },
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {current ? (
        <p className="text-sm text-muted">
          Сейчас: {PLAN[current.plan]}, {STATUS[current.status].label.toLowerCase()} до{' '}
          {formatDate(current.current_period_end)}
        </p>
      ) : (
        <p className="text-sm text-muted">Подписки ещё нет — сохраните, чтобы завести.</p>
      )}
      <label className="mh-label" htmlFor="sub-plan">
        Тариф
      </label>
      <select
        id="sub-plan"
        className="mh-input"
        value={plan}
        onChange={(event) => setPlan(event.target.value as SubscriptionPlan)}
      >
        {(Object.keys(PLAN) as SubscriptionPlan[]).map((key) => (
          <option key={key} value={key}>
            {PLAN[key]}
          </option>
        ))}
      </select>
      <label className="mh-label" htmlFor="sub-status">
        Статус
      </label>
      <select
        id="sub-status"
        className="mh-input"
        value={status}
        onChange={(event) => setStatus(event.target.value as SubscriptionStatus)}
      >
        {(Object.keys(STATUS) as SubscriptionStatus[]).map((key) => (
          <option key={key} value={key}>
            {STATUS[key].label}
          </option>
        ))}
      </select>
      <Field
        label="Оплачено до"
        type="date"
        required
        value={until}
        onChange={(event) => setUntil(event.target.value)}
      />
      {save.isError && (
        <p role="alert" className="mh-error">
          {errorDetail(save.error, 'Не удалось сохранить подписку.')}
        </p>
      )}
      {save.isSuccess && (
        <p role="status" className="mh-hint">
          Подписка сохранена.
        </p>
      )}
      <Button type="submit" variant="wood" loading={save.isPending} disabled={!until}>
        Сохранить подписку
      </Button>
    </form>
  )
}

function BanBlock({ village }: { village: AdminVillageDetail }) {
  const [reason, setReason] = useState('')
  const ban = useBanVillage()
  const unban = useUnbanVillage()
  const tooShort = reason.trim().length < BAN_REASON_MIN

  if (village.banned_at) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm">
          <Chip tone="red">Заблокирован</Chip> с {formatDate(village.banned_at)}
        </p>
        <p className="text-sm text-muted">Причина: {village.ban_reason}</p>
        {unban.isError && (
          <p role="alert" className="mh-error">
            {errorDetail(unban.error, 'Не удалось разблокировать.')}
          </p>
        )}
        <Button
          variant="light"
          loading={unban.isPending}
          onClick={() => unban.mutate({ id: village.id, body: null })}
        >
          Разблокировать
        </Button>
      </div>
    )
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    ban.mutate({ id: village.id, body: reason.trim() })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        Владелец и его люди перестанут открывать деревню, пока её не разблокируют.
      </p>
      <Field
        label="Причина блокировки"
        value={reason}
        maxLength={300}
        hint="Её увидят администраторы. Не короче 3 символов."
        onChange={(event) => setReason(event.target.value)}
      />
      {ban.isError && (
        <p role="alert" className="mh-error">
          {errorDetail(ban.error, 'Не удалось заблокировать.')}
        </p>
      )}
      <Button type="submit" variant="danger" loading={ban.isPending} disabled={tooShort}>
        Заблокировать
      </Button>
    </form>
  )
}

/** Business card: owner, people, houses, subscription and ban — all in one side panel. */
export function BusinessDrawer({
  villageId,
  onClose,
}: {
  villageId: string | null
  onClose: () => void
}) {
  const detail = useAdminVillage(villageId)
  const village = detail.data

  return (
    <Drawer open={villageId !== null} onClose={onClose} title={village?.name ?? 'Бизнес'}>
      {detail.isError ? (
        <p role="alert" className="mh-error">
          Не удалось загрузить бизнес.
        </p>
      ) : !village ? (
        <p role="status" className="text-sm text-muted">
          Загружаем…
        </p>
      ) : (
        <>
          <p className="mb-5 text-sm text-muted">
            {BUSINESS_TYPE[village.business_type]}
            {village.city && ` · ${village.city}`} · с {formatDate(village.created_at)}
          </p>

          <Section title="Владелец">
            <p className="font-semibold">{village.owner.name || '—'}</p>
            <a className="text-sm text-forest underline" href={`mailto:${village.owner.email}`}>
              {village.owner.email}
            </a>
          </Section>

          <Section title={`Люди · ${village.members.length}`}>
            <ul className="flex flex-col gap-2">
              {village.members.map((member) => (
                <li
                  key={member.user_id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span>
                    {member.name || member.email}
                    {member.name && (
                      <span className="block text-xs text-muted">{member.email}</span>
                    )}
                  </span>
                  <Chip tone="gold">{MEMBER_ROLE[member.role]}</Chip>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Дома">
            <div className="flex flex-wrap gap-2">
              {village.houses.map((key) => (
                <Chip key={key}>{houseTitle(key)}</Chip>
              ))}
            </div>
          </Section>

          <Section title="Подписка">
            <SubscriptionForm key={JSON.stringify(village.subscription)} village={village} />
          </Section>

          <Section title="Блокировка">
            <BanBlock key={village.banned_at ?? 'open'} village={village} />
          </Section>
        </>
      )}
    </Drawer>
  )
}
