import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  art,
  Avatar,
  Badge,
  businessArt,
  Button,
  Card,
  Drawer,
  EmptyState,
  Field,
  houseArt,
  initials,
  Stepper,
  Tabs,
  Toggle,
} from '@/components/ui'

describe('Button', () => {
  it('defaults to a primary type=button', () => {
    render(<Button>Сохранить</Button>)
    const button = screen.getByRole('button', { name: 'Сохранить' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.className).toContain('bg-forest')
    expect(button).not.toHaveAttribute('aria-busy')
  })

  it('renders variants, sizes, block and loading', () => {
    const onClick = vi.fn()
    render(
      <>
        <Button variant="secondary" size="sm">
          a
        </Button>
        <Button variant="ghost" size="lg" block>
          b
        </Button>
        <Button variant="danger" loading onClick={onClick}>
          c
        </Button>
      </>
    )
    expect(screen.getByRole('button', { name: 'a' }).className).toContain('border-hairline')
    expect(screen.getByRole('button', { name: 'b' }).className).toContain('w-full')
    const loading = screen.getByRole('button', { name: 'c' })
    expect(loading).toBeDisabled()
    expect(loading).toHaveAttribute('aria-busy', 'true')
    expect(loading.className).toContain('text-terracotta')
  })
})

describe('Field', () => {
  it('links label, hint and error to the input', () => {
    const { rerender } = render(<Field label="Название" hint="Как на вывеске" />)
    const input = screen.getByLabelText('Название')
    expect(input).toHaveAccessibleDescription('Как на вывеске')
    expect(input).not.toHaveAttribute('aria-invalid')

    rerender(<Field label="Название" hint="Как на вывеске" error="Нужно название" />)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Нужно название')
  })

  it('keeps a given id and renders aside and trailing slots', () => {
    render(<Field id="city" label="Город" aside={<a href="#x">?</a>} trailing={<span>км</span>} />)
    expect(screen.getByLabelText('Город')).toHaveAttribute('id', 'city')
    expect(screen.getByLabelText('Город').className).toContain('pr-24')
    expect(screen.getByText('км')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '?' })).toBeInTheDocument()
  })
})

describe('surfaces', () => {
  it('renders card, badges and avatars', () => {
    render(
      <Card data-testid="card">
        <Badge>3</Badge>
        <Badge tone="forest">f</Badge>
        <Badge tone="neutral">n</Badge>
        <Badge tone="accent">!</Badge>
        <Avatar name="Ольга Минская" fallback="o@example.com" size="sm" />
        <Avatar name="" fallback="igor@example.com" />
      </Card>
    )
    expect(screen.getByTestId('card').className).toContain('rounded-2xl')
    expect(screen.getByText('3').className).toContain('bg-meadow')
    expect(screen.getByText('!').className).toContain('text-terracotta')
    expect(screen.getByText('ОМ').className).toContain('h-7')
    expect(screen.getByText('IG').className).toContain('h-9')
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
    expect(screen.getByRole('button', { name: 'Построить' })).toBeInTheDocument()

    rerender(<EmptyState title="Пусто" />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.queryByText('Текст')).toBeNull()
  })
})

describe('controls', () => {
  it('toggle flips and respects disabled', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [on, setOn] = useState(false)
      return <Toggle checked={on} onChange={setOn} label="Склад" />
    }
    render(
      <>
        <Harness />
        <Toggle checked onChange={() => {}} label="Каталог" disabled />
      </>
    )
    const toggle = screen.getByRole('switch', { name: 'Склад' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('switch', { name: 'Каталог' })).toBeDisabled()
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

  it('stepper marks done, current and upcoming steps', () => {
    render(<Stepper steps={['Аккаунт', 'Деревня', 'Дома']} current={1} />)
    expect(screen.getByText('1. Аккаунт ✓')).toBeInTheDocument()
    expect(screen.getByText('2. Деревня')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByText('3. Дома').className).toContain('bg-cream-dark')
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

describe('art', () => {
  it('maps business types and houses, with a fallback house', () => {
    expect(businessArt.food).not.toBe(businessArt.shop)
    expect(businessArt.other).toBe(art.meadow)
    expect(houseArt('orders')).not.toBe(houseArt('cash'))
    expect(houseArt('shipments')).toBe(houseArt('catalog'))
  })
})
