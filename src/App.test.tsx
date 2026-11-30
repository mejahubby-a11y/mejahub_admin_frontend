import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/App'
import { createQueryClient } from '@/lib/queryClient'
import { mockApi } from '@/test/utils'

describe('App', () => {
  it('boots into the login page for a guest', async () => {
    mockApi({ 'GET /api/v1/auth/me': [401] })
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'С возвращением' })).toBeInTheDocument()
  })

  it('creates a query client with one retry', () => {
    expect(createQueryClient().getDefaultOptions().queries?.retry).toBe(1)
  })
})
