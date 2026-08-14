import {
  walletRepo,
  transactionRepo,
  cardRepo,
  billRepo,
  goalRepo,
  subscriptionRepo,
  installmentRepo,
  investmentRepo,
  categoryRepo,
} from './repositories'
import { deriveKey, encrypt, randomSalt, b64dec } from '@/shared/lib/crypto'

export interface BackupBundle {
  app: 'nexus-finance'
  version: number
  exportedAt: string
  data: Record<string, unknown[]>
}

/** Gather every store (except security meta) into a portable bundle. */
export async function buildBackup(): Promise<BackupBundle> {
  const [wallets, transactions, cards, bills, goals, subscriptions, installments, investments, categories] =
    await Promise.all([
      walletRepo.all(),
      transactionRepo.all(),
      cardRepo.all(),
      billRepo.all(),
      goalRepo.all(),
      subscriptionRepo.all(),
      installmentRepo.all(),
      investmentRepo.all(),
      categoryRepo.all(),
    ])
  return {
    app: 'nexus-finance',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { wallets, transactions, cards, bills, goals, subscriptions, installments, investments, categories },
  }
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const stamp = () => new Date().toISOString().slice(0, 10)

export async function exportJSON(): Promise<void> {
  const bundle = await buildBackup()
  download(`nexus-backup-${stamp()}.json`, JSON.stringify(bundle, null, 2), 'application/json')
}

/** CSV of transactions (the most useful sheet-friendly export). */
export async function exportCSV(): Promise<void> {
  const txs = await transactionRepo.allSorted()
  const header = ['data', 'tipo', 'valor', 'categoria', 'carteira', 'metodo', 'descricao']
  const rows = txs.map((t) =>
    [t.date, t.type, (t.amountCents / 100).toFixed(2), t.categoryId, t.walletId, t.method, `"${t.description.replace(/"/g, '""')}"`].join(',')
  )
  download(`nexus-transacoes-${stamp()}.csv`, [header.join(','), ...rows].join('\n'), 'text/csv')
}

/** AES-256-GCM encrypted backup, protected by a passphrase. */
export async function exportEncrypted(passphrase: string): Promise<void> {
  const bundle = await buildBackup()
  const salt = randomSalt()
  const key = await deriveKey(passphrase, b64dec(salt))
  const { iv, ct } = await encrypt(key, JSON.stringify(bundle))
  const envelope = { app: 'nexus-finance', encrypted: true, salt, iv, ct }
  download(`nexus-backup-${stamp()}.enc.json`, JSON.stringify(envelope), 'application/json')
}
