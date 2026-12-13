/** Which card illustration suits a subject. Illustration only, never data. */
export function artFor(category: string) {
  if (/money|payment|fintech/i.test(category)) return 'pulse'
  if (/trust/i.test(category)) return 'ring'
  if (/product/i.test(category)) return 'broadcast'
  return 'sparse'
}
