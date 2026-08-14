import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Delete, Check, Clock, ArrowRight, Wallet } from 'lucide-react'
import { useUI } from '@/app/store/ui'
import { useFinance } from '@/app/store/finance'
import {
  categoryIcon,
  formatAmount,
  type TransactionType,
  type TransactionMethod,
} from '@/core/domain'
import { todayISO } from '@/shared/lib/date'
import { Sheet, Button } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'

const TYPES: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Despesa' },
  { value: 'income', label: 'Receita' },
  { value: 'transfer', label: 'Transferência' },
]

const METHODS: { value: TransactionMethod; label: string }[] = [
  { value: 'pix', label: 'PIX' },
  { value: 'card', label: 'Cartão' },
  { value: 'cash', label: 'Dinheiro' },
  { value: 'boleto', label: 'Boleto' },
]

export function QuickEntry() {
  const { quickOpen, quickType, closeQuick } = useUI()
  const { categories, wallets, addTransaction } = useFinance()
  const navigate = useNavigate()

  const [type, setType] = useState<TransactionType>(quickType)
  const [digits, setDigits] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [walletId, setWalletId] = useState('')
  const [toWalletId, setToWalletId] = useState('')
  const [method, setMethod] = useState<TransactionMethod>('pix')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(todayISO())
  const [status, setStatus] = useState<'paid' | 'pending'>('paid')
  const [saving, setSaving] = useState(false)

  const amountCents = digits ? parseInt(digits, 10) : 0

  // Reset when opened
  useEffect(() => {
    if (quickOpen) {
      setType(quickType)
      setDigits('')
      setCategoryId('')
      setDescription('')
      setDate(todayISO())
      setStatus('paid')
      setMethod(quickType === 'income' ? 'pix' : 'pix')
      setWalletId(wallets[0]?.id ?? '')
      setToWalletId(wallets[1]?.id ?? wallets[0]?.id ?? '')
    }
  }, [quickOpen, quickType, wallets])

  const cats = useMemo(
    () => categories.filter((c) => (type === 'income' ? c.kind === 'income' : c.kind === 'expense')),
    [categories, type]
  )

  function press(d: string) {
    setDigits((prev) => {
      if (prev.length >= 9) return prev
      if (prev === '' && d === '0') return prev
      return prev + d
    })
  }

  const canSave =
    amountCents > 0 &&
    !!walletId &&
    (type === 'transfer' ? toWalletId !== walletId : !!categoryId)

  async function save() {
    if (!canSave || saving) return
    setSaving(true)
    await addTransaction({
      type,
      amountCents,
      date: date || todayISO(),
      status: type === 'transfer' ? 'paid' : status,
      categoryId: type === 'transfer' ? '' : categoryId,
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      method: type === 'transfer' ? 'transfer' : method,
      description:
        description.trim() ||
        (type === 'transfer'
          ? 'Transferência'
          : categories.find((c) => c.id === categoryId)?.name || ''),
      tags: [],
    })
    setSaving(false)
    closeQuick()
  }

  const accent =
    type === 'income'
      ? 'var(--color-income)'
      : type === 'expense'
        ? 'var(--color-expense)'
        : 'var(--color-accent)'

  // Without a wallet there's nowhere to post the entry — guide the user first.
  if (quickOpen && wallets.length === 0) {
    return (
      <Sheet open={quickOpen} onOpenChange={(o) => !o && closeQuick()} title="Lançamento rápido">
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-accent">
            <Wallet size={24} />
          </div>
          <div>
            <p className="font-medium text-text">Crie uma carteira primeiro</p>
            <p className="mt-1 text-sm text-muted">
              Você precisa de pelo menos uma conta (carteira) para lançar valores.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              closeQuick()
              navigate('/carteiras')
            }}
          >
            Ir para Carteiras
          </Button>
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet open={quickOpen} onOpenChange={(o) => !o && closeQuick()} title="Lançamento rápido">
      {/* Type segmented control */}
      <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-s2 p-1">
        {TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => {
              setType(t.value)
              setCategoryId('')
            }}
            className={cn(
              'rounded-lg py-2 text-xs font-medium transition-all',
              type === t.value ? 'bg-s4 text-text shadow' : 'text-muted hover:text-text'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Amount display */}
      <div className="mb-5 text-center">
        <span className="section-label">Valor</span>
        <div className="num mt-1 text-5xl font-semibold tracking-tight" style={{ color: accent }}>
          <span className="text-2xl align-top text-muted">R$ </span>
          {formatAmount(amountCents)}
        </div>
      </div>

      {/* Categories (or destination for transfer) */}
      {type === 'transfer' ? (
        <div className="mb-4 space-y-3">
          <WalletPicker label="De" wallets={wallets} value={walletId} onChange={setWalletId} />
          <div className="flex justify-center text-faint">
            <ArrowRight size={16} />
          </div>
          <WalletPicker
            label="Para"
            wallets={wallets.filter((w) => w.id !== walletId)}
            value={toWalletId}
            onChange={setToWalletId}
          />
        </div>
      ) : (
        <div className="mb-4">
          <span className="section-label">Categoria</span>
          <div className="scroll-area mt-2 flex gap-2 overflow-x-auto pb-1">
            {cats.map((c) => {
              const Icon = categoryIcon(c.icon)
              const active = categoryId === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  className={cn(
                    'flex shrink-0 flex-col items-center gap-1.5 rounded-xl border px-3 py-2.5 transition-all',
                    active ? 'border-transparent' : 'border-[var(--color-border)] hover:bg-white/5'
                  )}
                  style={active ? { backgroundColor: `${c.color}22`, borderColor: c.color } : undefined}
                >
                  <Icon size={18} style={{ color: c.color }} />
                  <span className="whitespace-nowrap text-[11px] text-text">{c.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Wallet + method (income/expense) */}
      {type !== 'transfer' && (
        <div className="mb-4 grid grid-cols-2 gap-3">
          <WalletPicker label="Carteira" wallets={wallets} value={walletId} onChange={setWalletId} />
          <div>
            <span className="section-label">Método</span>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as TransactionMethod)}
              className="mt-2 h-11 w-full rounded-xl border border-[var(--color-border)] bg-s2 px-3 text-sm text-text focus:border-accent focus:outline-none"
            >
              {METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Data do lançamento — começa em hoje, editável p/ registrar em outro dia */}
      <div className="mb-4">
        <span className="section-label">Data</span>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-[var(--color-border)] bg-s2 px-4 text-sm text-text focus:border-accent focus:outline-none [color-scheme:dark]"
        />
      </div>

      {/* Status — "a pagar" não desconta do saldo até ser pago */}
      {type !== 'transfer' && (
        <div className="mb-4">
          <span className="section-label">Situação</span>
          <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-s2 p-1">
            <button
              type="button"
              onClick={() => setStatus('paid')}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all',
                status === 'paid' ? 'bg-s4 text-text shadow' : 'text-muted hover:text-text'
              )}
            >
              <Check size={14} />
              {type === 'income' ? 'Já recebi' : 'Já paguei'}
            </button>
            <button
              type="button"
              onClick={() => setStatus('pending')}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all',
                status === 'pending' ? 'bg-s4 text-warn shadow' : 'text-muted hover:text-text'
              )}
            >
              <Clock size={14} />
              {type === 'income' ? 'A receber' : 'A pagar'}
            </button>
          </div>
          {status === 'pending' && (
            <p className="mt-1.5 text-[11px] text-muted">
              Não desconta do saldo agora — entra em “Comprometido” até você marcar como pago.
            </p>
          )}
        </div>
      )}

      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descrição (opcional)"
        className="mb-4 h-11 w-full rounded-xl border border-[var(--color-border)] bg-s2 px-4 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
      />

      {/* Keypad */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <KeypadBtn key={d} onClick={() => press(d)}>
            {d}
          </KeypadBtn>
        ))}
        <KeypadBtn onClick={() => setDigits((p) => p + '00')}>00</KeypadBtn>
        <KeypadBtn onClick={() => press('0')}>0</KeypadBtn>
        <KeypadBtn onClick={() => setDigits((p) => p.slice(0, -1))} aria-label="Apagar">
          <Delete size={20} />
        </KeypadBtn>
      </div>

      <Button
        variant={type === 'income' ? 'income' : type === 'expense' ? 'expense' : 'primary'}
        size="xl"
        className="w-full"
        disabled={!canSave || saving}
        onClick={save}
      >
        <Check size={18} />
        Salvar
      </Button>
    </Sheet>
  )
}

function KeypadBtn({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="num h-12 rounded-xl bg-s2 text-xl font-medium text-text transition-all hover:bg-s3 active:scale-95"
      {...props}
    >
      {children}
    </button>
  )
}

function WalletPicker({
  label,
  wallets,
  value,
  onChange,
}: {
  label: string
  wallets: { id: string; name: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div>
      <span className="section-label">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-11 w-full rounded-xl border border-[var(--color-border)] bg-s2 px-3 text-sm text-text focus:border-accent focus:outline-none"
      >
        {wallets.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>
    </div>
  )
}
