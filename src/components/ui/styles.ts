export const inputClass =
  'w-full rounded-xl border border-gray-300 bg-cream-light px-4 py-2.5 text-sm text-gray-900 transition outline-none placeholder:text-gray-400 focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-terracotta aria-[invalid=true]:focus:ring-terracotta/20'

/** Two letters for an avatar: first letters of two words, else the first two letters. */
export function initials(name: string, fallback: string): string {
  const source = name.trim() || fallback
  const parts = source.split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)
  return letters.toUpperCase()
}
