import { useState } from 'react'
import { useHouseCatalog, useSaveHouses, type House, type Village } from '@/api/villages'
import { Badge, Button, Card, Drawer, houseArt, Toggle } from '@/components/ui'
import { errorDetail } from '@/lib/api'

/** Owner turns houses on and off after onboarding. Always-on houses stay locked. */
export function HousesDrawer({
  open,
  onClose,
  village,
  houses,
}: {
  open: boolean
  onClose: () => void
  village: Village
  houses: House[]
}) {
  const catalog = useHouseCatalog(open ? village.business_type : null)
  const save = useSaveHouses(village.id)
  const [draft, setDraft] = useState<Set<string> | null>(null)
  const enabled = draft ?? new Set(houses.map((house) => house.key))

  const toggle = (key: string, on: boolean) => {
    const next = new Set(enabled)
    if (on) next.add(key)
    else next.delete(key)
    setDraft(next)
  }

  const close = () => {
    setDraft(null)
    save.reset()
    onClose()
  }

  const onSave = () => save.mutate([...enabled], { onSuccess: close })

  return (
    <Drawer
      open={open}
      onClose={close}
      title="Дома деревни"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-3">
          {save.isError && (
            <span role="alert" className="mr-auto text-sm text-terracotta">
              {errorDetail(save.error, 'Не удалось сохранить дома. Попробуйте ещё раз.')}
            </span>
          )}
          <Button variant="secondary" onClick={close}>
            Отмена
          </Button>
          <Button onClick={onSave} loading={save.isPending} disabled={draft === null}>
            Сохранить
          </Button>
        </div>
      }
    >
      <p className="mb-4 text-sm text-gray-600">
        Включите дом, и он появится в меню деревни. Выключенный дом можно вернуть в любой момент.
      </p>
      {catalog.isError ? (
        <p role="alert" className="rounded-xl bg-terracotta-soft p-4 text-sm text-terracotta">
          Не удалось загрузить список домов. Закройте панель и попробуйте ещё раз.
        </p>
      ) : catalog.data ? (
        <ul className="space-y-3">
          {catalog.data.map((house) => (
            <li key={house.key}>
              <Card className="flex items-center gap-3 p-3">
                <img src={houseArt(house.key)} alt="" className="h-10 w-10 object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-heading font-bold text-forest-deep">
                    {house.title}
                    {house.always && <Badge tone="neutral">База</Badge>}
                    {!house.always && house.recommended && <Badge>Рекомендовано</Badge>}
                  </p>
                  <p className="text-xs text-gray-600">{house.description}</p>
                </div>
                <Toggle
                  checked={house.always || enabled.has(house.key)}
                  disabled={house.always}
                  label={house.title}
                  onChange={(on) => toggle(house.key, on)}
                />
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="text-sm text-gray-500">
          Загружаем дома…
        </p>
      )}
    </Drawer>
  )
}
