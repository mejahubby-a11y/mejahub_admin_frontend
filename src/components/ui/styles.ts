/** Two letters for an avatar: first letters of two words, else the first two letters. */
export function initials(name: string, fallback: string): string {
  const source = name.trim() || fallback
  const parts = source.split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)
  return letters.toUpperCase()
}
