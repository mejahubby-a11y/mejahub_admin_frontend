import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useCurrentUser } from '@/lib/currentUser'

describe('useCurrentUser', () => {
  it('fails loudly outside RequireAuth', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useCurrentUser())).toThrow(/inside <RequireAuth>/)
  })
})
