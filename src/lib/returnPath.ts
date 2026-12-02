/** Where to go after signing in: the page the guard sent the user away from, else the cabinet. */
export function returnPath(state: unknown): string {
  const from = (state as { from?: string } | null)?.from
  return from && from !== '/login' ? from : '/'
}
