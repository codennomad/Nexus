import {
  format,
  isToday,
  isYesterday,
  parseISO,
  differenceInCalendarDays,
  formatDistanceToNowStrict,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function fmtDate(iso: string): string {
  return format(parseISO(iso), "d 'de' MMM", { locale: ptBR })
}

export function fmtFullDate(iso: string): string {
  return format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

/** "Hoje", "Ontem" or "8 de mar" — used for timeline day headers. */
export function fmtDayHeader(iso: string): string {
  const d = parseISO(iso)
  if (isToday(d)) return 'Hoje'
  if (isYesterday(d)) return 'Ontem'
  return format(d, "EEEE, d 'de' MMM", { locale: ptBR })
}

export function fmtTimeAgo(iso: string): string {
  return formatDistanceToNowStrict(parseISO(iso), { locale: ptBR, addSuffix: true })
}

export function fmtMonthLabel(ref: Date): string {
  return format(ref, "MMMM 'de' yyyy", { locale: ptBR })
}

/** Days until a given day-of-month (relative to today). */
export function daysUntilDay(dueDay: number, ref: Date = new Date()): number {
  const today = ref.getDate()
  let target = new Date(ref.getFullYear(), ref.getMonth(), dueDay)
  if (dueDay < today) target = new Date(ref.getFullYear(), ref.getMonth() + 1, dueDay)
  return differenceInCalendarDays(target, ref)
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
