import { describe, it, expect } from 'vitest'
import { toCents, fromCents, parseBRL, formatBRL, formatSigned, sumCents } from '@/core/domain/money'

describe('money', () => {
  it('converts to and from cents without float drift', () => {
    expect(toCents(12.34)).toBe(1234)
    expect(toCents(0.1 + 0.2)).toBe(30)
    expect(fromCents(1234)).toBeCloseTo(12.34)
  })

  it('parses BRL-formatted strings', () => {
    expect(parseBRL('1.234,56')).toBe(123456)
    expect(parseBRL('R$ 89,90')).toBe(8990)
    expect(parseBRL('1234.56')).toBe(123456)
    expect(parseBRL('')).toBe(0)
    expect(parseBRL('abc')).toBe(0)
  })

  it('formats cents as BRL currency', () => {
    const s = formatBRL(123456)
    expect(s).toContain('1.234,56')
    expect(s).toContain('R$')
  })

  it('formats signed values', () => {
    expect(formatSigned(1000)).toContain('+')
    expect(formatSigned(-1000)).toContain('-')
  })

  it('sums cents as integers', () => {
    expect(sumCents([100, 250, 33])).toBe(383)
    expect(sumCents([])).toBe(0)
  })
})
