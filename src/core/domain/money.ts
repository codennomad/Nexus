/**
 * Money is represented as an integer number of cents (centavos) everywhere in
 * the domain. Never use floats for money — only convert to a formatted string
 * at the UI boundary.
 */
export type Cents = number

/** Convert a decimal amount (e.g. 12.34) to cents (1234). */
export function toCents(value: number): Cents {
  return Math.round(value * 100)
}

/** Convert cents (1234) back to a decimal amount (12.34). */
export function fromCents(cents: Cents): number {
  return cents / 100
}

/** Parse a user-typed BRL string ("1.234,56" or "1234.56") into cents. */
export function parseBRL(input: string): Cents {
  if (!input) return 0
  const cleaned = input
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '') // strip thousands dots
    .replace(',', '.')
  const value = Number.parseFloat(cleaned)
  return Number.isFinite(value) ? Math.round(value * 100) : 0
}

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const brlNoSymbol = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Format cents as "R$ 1.234,56". */
export function formatBRL(cents: Cents): string {
  return brl.format(cents / 100)
}

/** Format cents as "1.234,56" (no currency symbol). */
export function formatAmount(cents: Cents): string {
  return brlNoSymbol.format(cents / 100)
}

/** Compact format for large numbers: "R$ 12,3 mil", "R$ 1,2 mi". */
export function formatCompactBRL(cents: Cents): string {
  const value = Math.abs(cents / 100)
  const sign = cents < 0 ? '-' : ''
  if (value >= 1_000_000) return `${sign}R$ ${(value / 1_000_000).toFixed(1).replace('.', ',')} mi`
  if (value >= 10_000) return `${sign}R$ ${(value / 1_000).toFixed(1).replace('.', ',')} mil`
  return formatBRL(cents)
}

/** Signed format used in feeds: "+R$ 100,00" / "-R$ 50,00". */
export function formatSigned(cents: Cents): string {
  const sign = cents > 0 ? '+' : cents < 0 ? '-' : ''
  return `${sign}${formatBRL(Math.abs(cents))}`
}

export function sumCents(values: Cents[]): Cents {
  return values.reduce((acc, v) => acc + v, 0)
}
