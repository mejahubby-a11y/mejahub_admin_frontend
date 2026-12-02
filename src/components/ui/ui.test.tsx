import { useState } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Logo, LogoMark } from '@/components/Logo'
import {
  art,
  Avatar,
  businessArt,
  Button,
  buttonClass,
  Card,
  Checkbox,
  Chip,
  Drawer,
  ElderSays,
  EmptyState,
  Field,
  hasHouseSprite,
  houseArt,
  houseSprite,
  initials,
  PasswordField,
  pixelArt,
  Signboard,
  Stepper,
  Switch,
  Tabs,
  villageSprite,
  WoodPanel,
} from '@/components/ui'

describe('Button', () => {
  it('defaults to a primary type=button', () => {
    render(<Button>Сохранить</Button>)
    const button = screen.getByRole('button', { name: 'Сохранить' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.className).toBe('mh-btn')
    expect(button).not.toHaveAttribute('aria-busy')
  })

  it('renders variants, sizes, block and loading', () => {
    const onClick = vi.fn()
    render(
      <>
        <Button variant="wood" size="sm">
          a
        </Button>
        <Button variant="light" size="lg" block className="mt-2">
          b
        </Button>
        <Button variant="danger" loading onClick={onClick}>
          c
        </Button>
        <Button variant="ghost">d</Button>
      </>
    )
    expect(screen.getByRole('button', { name: 'a' }).className).toBe(
      'mh-btn mh-btn--wood mh-btn--sm'
    )
    expect(screen.getByRole('button', { name: 'b' }).className).toBe(
      'mh-btn mh-btn--light mh-btn--lg mh-btn--block mt-2'
    )
    const loading = screen.getByRole('button', { name: 'c' })
    expect(loading).toBeDisabled()
    expect(loading).toHaveAttribute('aria-busy', 'true')
    expect(loading.className).toContain('mh-btn--danger')
    expect(screen.getByRole('button', { name: 'd' }).className).toContain('mh-btn--ghost')
  })

  it('gives the same classes to links', () => {
    expect(buttonClass()).toBe('mh-btn')
    expect(buttonClass({ variant: 'light', block: true })).toBe(
      'mh-btn mh-btn--light mh-btn--block'
    )
  })
})

describe('Field', () => {
  it('links label, hint and error to the input', () => {
    const { rerender } = render(<Field label="Название" hint="Как на вывеске" />)
    const input = screen.getByLabelText('Название')
    expect(input).toHaveAccessibleDescription('Как на вывеске')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(screen.getByText('Как на вывеске').className).toBe('mh-hint')

    rerender(<Field label="Название" hint="Как на вывеске" error="Нужно название" />)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Нужно название')
    expect(screen.getByText('Нужно название').className).toBe('mh-error')
  })

  it('keeps a given id and renders aside, trailing and below slots', () => {
    render(
      <Field
        id="city"
        label="Город"
        aside={<a href="#x">?</a>}
        trailing={<span>км</span>}
        below={<i>метр</i>}
      />
    )
    expect(screen.getByLabelText('Город')).toHaveAttribute('id', 'city')
    expect(screen.getByLabelText('Город').className).toBe('mh-input pr-14')
    expect(screen.getByText('км')).toBeInTheDocument()
    expect(screen.getByText('метр')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '?' })).toBeInTheDocument()
  })

  it('password field shows and hides the password with the eye', async () => {
    const user = userEvent.setup()
    render(<PasswordField label="Пароль" defaultValue="секрет" />)
    const input = screen.getByLabelText('Пароль')
    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Показать пароль' }))
    expect(input).toHaveAttribute('type', 'text')
    const hide = screen.getByRole('button', { name: 'Скрыть пароль' })
    expect(hide).toHaveAttribute('aria-pressed', 'true')

    await user.click(hide)
    expect(input).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Показать пароль' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })
})

describe('surfaces', () => {
  it('renders card, chips and avatars', () => {
    render(
      <Card data-testid="card" className="p-4">
        <Chip>3</Chip>
        <Chip tone="forest">f</Chip>
        <Chip tone="gold">g</Chip>
        <Chip tone="red" className="ml-1">
          !
        </Chip>
        <Avatar name="Ольга Минская" fallback="o@example.com" size="sm" />
        <Avatar name="" fallback="igor@example.com" />
        <Avatar name="Денис" fallback="d@example.com" image={pixelArt.traveller} />
      </Card>
    )
    const card = screen.getByTestId('card')
    expect(card.className).toBe('mh-card p-4')
    expect(screen.getByText('3').className).toBe('mh-chip')
    expect(screen.getByText('f').className).toBe('mh-chip mh-chip--forest')
    expect(screen.getByText('g').className).toBe('mh-chip mh-chip--gold')
    expect(screen.getByText('!').className).toBe('mh-chip mh-chip--red ml-1')
    expect(screen.getByText('ОМ').className).toBe('mh-avatar mh-avatar--sm')
    expect(screen.getByText('IG').className).toBe('mh-avatar')
    const portrait = card.querySelector<HTMLElement>('[style]')!
    expect(portrait.style.backgroundImage).toContain(pixelArt.traveller)
    expect(portrait).toBeEmptyDOMElement()
  })

  it('wood panel: tones, thin frame and element', () => {
    const { container } = render(
      <>
        <WoodPanel data-testid="a">Форма</WoodPanel>
        <WoodPanel as="aside" tone="parchment" thin className="p-1" aria-label="Журнал">
          Журнал
        </WoodPanel>
      </>
    )
    expect(screen.getByTestId('a').tagName).toBe('DIV')
    expect(screen.getByTestId('a').className).toBe('mh-wood')
    const side = screen.getByRole('complementary', { name: 'Журнал' })
    expect(side.className).toBe('mh-wood mh-wood--parchment mh-wood--thin p-1')
    expect(container.querySelectorAll('.mh-wood')).toHaveLength(2)
  })

  it('builds initials', () => {
    expect(initials('  Денис   Гришанков ', 'x')).toBe('ДГ')
    expect(initials('Яна', 'x')).toBe('ЯН')
    expect(initials('', 'owner@example.com')).toBe('OW')
  })

  it('renders an empty state with and without art and action', () => {
    const { container, rerender } = render(
      <EmptyState art={art.meadow} title="Пусто" action={<Button>Построить</Button>}>
        Текст
      </EmptyState>
    )
    expect(container.querySelector('img')).toHaveAttribute('src', art.meadow)
    expect(screen.getByRole('heading', { name: 'Пусто' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Построить' })).toBeInTheDocument()

    rerender(<EmptyState title="Пусто" />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.queryByText('Текст')).toBeNull()
  })

  it('signboard with chapter, icon and posts; plain title', () => {
    const { rerender, container } = render(
      <Signboard chapter="Глава 1" title="Первая деревня" icon={<b>☘</b>} posts level={1} />
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Первая деревня' })).toBeInTheDocument()
    expect(screen.getByText('Глава 1')).toBeInTheDocument()
    expect(screen.getByText('☘')).toBeInTheDocument()
    expect(container.firstElementChild!.className).toBe('mh-signboard mh-signboard--posts')

    rerender(<Signboard title="Журнал" className="mt-2" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Журнал' })).toBeInTheDocument()
    expect(screen.queryByText('Глава 1')).toBeNull()
    expect(container.querySelector('.mh-signboard-icon')).toBeNull()
    expect(container.firstElementChild!.className).toBe('mh-signboard mt-2')
  })

  it('logo: leaf-gate mark, dark and light tones, optional tagline', () => {
    const { container, rerender } = render(<Logo />)
    expect(container.querySelector('img')).toHaveAttribute('src', pixelArt.logo)
    expect(screen.getByText('MejaHub').className).toContain('text-forest-deep')
    expect(screen.getByText('Помощник владельца')).toBeInTheDocument()

    rerender(<Logo tone="light" tagline="" />)
    expect(screen.getByText('MejaHub').className).toContain('text-[#fff6dc]')
    expect(screen.queryByText('Помощник владельца')).toBeNull()

    rerender(<Logo tone="light" tagline="Кабинет" />)
    expect(screen.getByText('Кабинет').className).toContain('text-[#f6dfb5]')

    rerender(<LogoMark className="h-8 w-8" />)
    expect(container.querySelector('img')!.className).toContain('h-8 w-8')
  })
})

describe('controls', () => {
  it('switch flips and respects disabled', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [on, setOn] = useState(false)
      return <Switch checked={on} onChange={setOn} label="Склад" />
    }
    render(
      <>
        <Harness />
        <Switch checked onChange={() => {}} label="Каталог" disabled />
      </>
    )
    const toggle = screen.getByRole('switch', { name: 'Склад' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('switch', { name: 'Каталог' })).toBeDisabled()
  })

  it('checkbox toggles through its label', async () => {
    const user = userEvent.setup()
    render(
      <Checkbox className="my-2">
        Принимаю <a href="#rules">правила</a>
      </Checkbox>
    )
    const box = screen.getByRole('checkbox', { name: 'Принимаю правила' })
    expect(box.closest('label')!.className).toBe('mh-check my-2')
    await user.click(screen.getByText(/Принимаю/))
    expect(box).toBeChecked()
  })

  it('tabs select and show counts', async () => {
    const onChange = vi.fn()
    render(
      <Tabs
        label="Люди"
        value="members"
        onChange={onChange}
        items={[
          { key: 'members', label: 'Участники', count: 3 },
          { key: 'invites', label: 'Приглашения' },
        ]}
      />
    )
    expect(screen.getByRole('tab', { name: /Участники\s*3/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    await userEvent.setup().click(screen.getByRole('tab', { name: 'Приглашения' }))
    expect(onChange).toHaveBeenCalledWith('invites')
  })

  it('stepper marks done, current and upcoming steps; wood tone', () => {
    const { rerender } = render(<Stepper steps={['Аккаунт', 'Деревня', 'Дома']} current={1} />)
    expect(screen.getByRole('list', { name: 'Шаги' }).className).toBe('mh-stepper')
    expect(screen.getByText('1 Аккаунт ✓').className).toBe('mh-step mh-step--done')
    expect(screen.getByText('2 Деревня')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('2 Деревня').className).toBe('mh-step mh-step--on')
    expect(screen.getByText('3 Дома').className).toBe('mh-step')

    rerender(<Stepper steps={['Аккаунт', 'Деревня']} current={0} tone="wood" label="Путь" />)
    expect(screen.getByRole('list', { name: 'Путь' }).className).toBe('mh-stepper mh-stepper--wood')
  })

  it('drawer closes by button, backdrop and Escape; renders nothing when closed', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(
      <Drawer open onClose={onClose} title="Заказ №1042" footer={<Button>Готово</Button>}>
        Позиции
      </Drawer>
    )
    expect(screen.getByRole('dialog', { name: 'Заказ №1042' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Закрыть' }))
    await user.click(screen.getByTestId('drawer-backdrop'))
    await user.keyboard('{Escape}')
    await user.keyboard('a')
    expect(onClose).toHaveBeenCalledTimes(3)

    rerender(
      <Drawer open={false} onClose={onClose} title="Заказ №1042">
        Позиции
      </Drawer>
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('drawer without footer', () => {
    render(
      <Drawer open onClose={() => {}} title="Пригласить">
        Форма
      </Drawer>
    )
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })
})

describe('ElderSays', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const LINE = 'Сначала заведём тебе ключ от Межи.'
  const sprite = (container: HTMLElement) => container.querySelector('.mh-elder-sprite')!
  const typedText = (container: HTMLElement) =>
    container.querySelector('.mh-elder-line > [aria-hidden]')!.textContent

  it('types the line while talking, then idles and blinks', () => {
    vi.useFakeTimers()
    const { container } = render(<ElderSays text={LINE} />)
    // Screen readers get the whole line at once.
    expect(screen.getByRole('complementary', { name: 'Староста' })).toHaveTextContent(LINE)
    expect(typedText(container)).toBe('')
    expect(container.querySelector('.mh-caret')).not.toBeNull()
    expect(sprite(container)).toHaveAttribute('data-frame', '4')

    act(() => vi.advanceTimersByTime(40 * 13))
    expect(typedText(container)).toBe(LINE.slice(0, 3))
    expect(['0', '1', '2', '3']).toContain(sprite(container).getAttribute('data-frame'))

    act(() => vi.advanceTimersByTime(40 * 20))
    expect(typedText(container)).toBe(LINE)
    expect(container.querySelector('.mh-caret')).toBeNull()

    // Idle: one frame per 120ms; frames 27–29 of every 30 are a blink.
    const seen = new Set<string>()
    for (let i = 0; i < 30; i += 1) {
      act(() => vi.advanceTimersByTime(120))
      seen.add(sprite(container).getAttribute('data-frame')!)
    }
    expect([...seen].sort()).toEqual(['4', '5', '6'])
  })

  it('starts over for a new line', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<ElderSays text="Привет!" />)
    act(() => vi.advanceTimersByTime(2000))
    expect(typedText(container)).toBe('Привет!')
    rerender(<ElderSays text="Дальше — дома." />)
    expect(typedText(container)).toBe('')
  })

  it('shows the line at once without typing and can be closed', async () => {
    const onClose = vi.fn()
    const { container } = render(
      <ElderSays
        text={LINE}
        typing={false}
        who="Совет старосты"
        onClose={onClose}
        className="mb-4"
      />
    )
    expect(typedText(container)).toBe(LINE)
    expect(container.firstElementChild!.className).toBe('mh-elder mh-elder--closable mb-4')
    expect(screen.getByText('Совет старосты')).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Скрыть подсказку' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('respects reduced motion: full line, still face, no timers', () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }))
    )
    const { container } = render(<ElderSays text={LINE} />)
    expect(typedText(container)).toBe(LINE)
    act(() => vi.advanceTimersByTime(5000))
    expect(sprite(container)).toHaveAttribute('data-frame', '4')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('animates when reduced motion is not requested', () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false }))
    )
    const { container } = render(<ElderSays text={LINE} />)
    expect(typedText(container)).toBe('')
  })
})

describe('art', () => {
  it('maps business types and houses, with a fallback house', () => {
    expect(businessArt.food).not.toBe(businessArt.shop)
    expect(businessArt.other).toBe(art.meadow)
    expect(houseArt('orders')).not.toBe(houseArt('cash'))
    expect(houseArt('shipments')).toBe(houseArt('catalog'))
  })

  it('pixel sprites: villages per type, houses with a construction-site fallback', () => {
    expect(new Set(Object.values(villageSprite)).size).toBe(5)
    expect(houseSprite('recipes')).not.toBe(houseSprite('pantry'))
    expect(houseSprite('shipments')).toBe(pixelArt.constructionSite)
    expect(hasHouseSprite('orders')).toBe(true)
    expect(hasHouseSprite('shipments')).toBe(false)
  })
})
