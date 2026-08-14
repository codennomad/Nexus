import { useState } from 'react'
import { Plus, CreditCard as CardIcon, Pencil, Trash2, Layers } from 'lucide-react'
import { useFinance } from '@/app/store/finance'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button, EmptyState } from '@/shared/ui'
import { CardForm } from './CardForm'
import {
  formatBRL,
  CARD_BRAND_LABEL,
  installmentValue,
  remainingCount,
  type CreditCard,
} from '@/core/domain'
import { cardSummary, closingLabel } from '@/core/engine'

export function CardsPage() {
  const { cards, transactions, installments, removeCard } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<CreditCard | null>(null)

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (c: CreditCard) => {
    setEditing(c)
    setFormOpen(true)
  }

  return (
    <div>
      <TopBar title="Cartões" />

      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={15} /> Novo cartão
        </Button>
      </div>

      {cards.length === 0 ? (
        <Card>
          <EmptyState
            icon={CardIcon}
            title="Nenhum cartão"
            description="Cadastre seus cartões para acompanhar limite e faturas."
            action={
              <Button variant="primary" size="sm" onClick={openNew}>
                <Plus size={15} /> Adicionar
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {cards.map((card) => {
            const s = cardSummary(card, transactions, installments)
            const cardInstallments = installments.filter(
              (i) => i.cardId === card.id && remainingCount(i) > 0
            )
            return (
              <Card key={card.id} className="overflow-hidden p-0">
                {/* Card face */}
                <div
                  className="relative p-5"
                  style={{ background: `linear-gradient(135deg, ${card.color}33, transparent 70%)` }}
                >
                  <div className="mb-6 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-text">{card.name}</p>
                      <p className="section-label mt-0.5">{CARD_BRAND_LABEL[card.brand]}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(card)} className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-text">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => confirm(`Excluir ${card.name}?`) && removeCard(card.id)}
                        className="rounded-lg p-1.5 text-muted hover:bg-expense/10 hover:text-expense"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Limit usage bar */}
                  <div className="mb-1 flex items-end justify-between">
                    <span className="section-label">Disponível</span>
                    <span className="num text-lg font-semibold" style={{ color: card.color }}>
                      {formatBRL(s.disponivel)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, s.utilizacaoPct)}%`, backgroundColor: card.color }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] text-muted">
                    <span>{formatBRL(s.utilizado)} usados</span>
                    <span>limite {formatBRL(card.limitCents)}</span>
                  </div>
                </div>

                {/* Invoices */}
                <div className="grid grid-cols-2 divide-x divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  <div className="p-4">
                    <span className="section-label">Fatura atual</span>
                    <p className="num mt-1 text-lg font-semibold text-expense">{formatBRL(s.faturaAtual)}</p>
                    <p className="mt-0.5 text-[11px] text-faint">{closingLabel(card)}</p>
                  </div>
                  <div className="p-4">
                    <span className="section-label">Próxima fatura</span>
                    <p className="num mt-1 text-lg font-semibold text-muted">{formatBRL(s.proximaFatura)}</p>
                    <p className="mt-0.5 text-[11px] text-faint">parcelas futuras</p>
                  </div>
                </div>

                {/* Linked installments */}
                {cardInstallments.length > 0 && (
                  <div className="border-t border-[var(--color-border)] p-4">
                    <span className="section-label flex items-center gap-1.5">
                      <Layers size={12} /> Parcelamentos
                    </span>
                    <div className="mt-2 space-y-1.5">
                      {cardInstallments.map((i) => (
                        <div key={i.id} className="flex items-center justify-between text-xs">
                          <span className="text-text">{i.description}</span>
                          <span className="num text-muted">
                            {i.paidCount + 1}/{i.installments} · {formatBRL(installmentValue(i))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <CardForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  )
}
