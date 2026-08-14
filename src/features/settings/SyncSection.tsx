import { useState } from 'react'
import { RefreshCw, Cloud, CloudOff, Check, AlertCircle, Loader2 } from 'lucide-react'
import { useSync } from '@/app/store/sync'
import { Card, Button, Input } from '@/shared/ui'
import { fmtTimeAgo } from '@/shared/lib/date'
import { cn } from '@/shared/lib/cn'

export function SyncSection() {
  const { enabled, status, lastSyncAt, error, enable, disable, syncNow } = useSync()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [localErr, setLocalErr] = useState('')

  async function handleEnable() {
    setLocalErr('')
    setBusy(true)
    try {
      await enable(code)
      setCode('')
    } catch (e) {
      setLocalErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h2 className="section-label mb-2">Sincronização (ver em qualquer aparelho)</h2>
      <Card className="p-4">
        {!enabled ? (
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-muted">
                <CloudOff size={18} />
              </span>
              <p className="text-sm text-muted">
                Crie um <b className="text-text">código de sincronização</b> (uma frase secreta) e use o{' '}
                <b className="text-text">mesmo código</b> no celular e no PC. Seus dados são{' '}
                <b className="text-text">criptografados de ponta a ponta</b> — o servidor nunca vê seus valores.
              </p>
            </div>
            <Input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ex.: minha-frase-secreta-2026"
              autoComplete="off"
            />
            {localErr && <p className="text-xs text-expense">{localErr}</p>}
            <Button variant="primary" size="md" className="w-full" disabled={busy || code.trim().length < 6} onClick={handleEnable}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Cloud size={16} />}
              Ativar sincronização
            </Button>
            <p className="text-[11px] text-faint">
              Guarde o código: quem tiver ele acessa (e só ele decifra) seus dados. Sem e-mail, sem recuperação.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <StatusIcon status={status} />
              <div className="flex-1">
                <p className="text-sm text-text">{statusLabel(status)}</p>
                <p className="text-[11px] text-muted">
                  {error
                    ? error
                    : lastSyncAt
                      ? `última sincronização ${fmtTimeAgo(new Date(lastSyncAt).toISOString())}`
                      : 'aguardando primeira sincronização'}
                </p>
              </div>
              <Button variant="soft" size="sm" disabled={status === 'syncing'} onClick={() => syncNow()}>
                <RefreshCw size={14} className={cn(status === 'syncing' && 'animate-spin')} />
                Sincronizar
              </Button>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-s2 px-4 py-3">
              <span className="text-xs text-muted">Sincronização ativa neste aparelho</span>
              <Button variant="danger" size="sm" onClick={disable}>
                Desativar
              </Button>
            </div>
            <p className="text-[11px] text-faint">
              Use o mesmo código nos outros aparelhos para ver os mesmos dados.
            </p>
          </div>
        )}
      </Card>
    </section>
  )
}

function StatusIcon({ status }: { status: string }) {
  const base = 'grid h-10 w-10 shrink-0 place-items-center rounded-xl'
  if (status === 'syncing')
    return <span className={cn(base, 'bg-[var(--color-accent-dim)] text-accent')}><Loader2 size={18} className="animate-spin" /></span>
  if (status === 'error')
    return <span className={cn(base, 'bg-expense/15 text-expense')}><AlertCircle size={18} /></span>
  if (status === 'offline')
    return <span className={cn(base, 'bg-white/5 text-muted')}><CloudOff size={18} /></span>
  return <span className={cn(base, 'bg-income-dim text-income')}><Check size={18} /></span>
}

function statusLabel(status: string): string {
  switch (status) {
    case 'syncing':
      return 'Sincronizando…'
    case 'error':
      return 'Erro ao sincronizar'
    case 'offline':
      return 'Offline — vai sincronizar ao reconectar'
    default:
      return 'Tudo sincronizado'
  }
}
