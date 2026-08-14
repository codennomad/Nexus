import { useState } from 'react'
import {
  ShieldCheck,
  ShieldOff,
  Lock,
  FileJson,
  FileSpreadsheet,
  FileLock2,
  Trash2,
  Github,
  Sparkles,
  Shapes,
} from 'lucide-react'
import { useLock } from '@/app/store/lock'
import { TopBar } from '@/shared/layout/TopBar'
import { Card, Button } from '@/shared/ui'
import { exportJSON, exportCSV, exportEncrypted } from '@/core/data/backup'
import { clearAllData } from '@/core/data/db'
import { seedDemoData } from '@/core/data/seed'
import { PinSetupSheet } from './PinSetupSheet'
import { SyncSection } from './SyncSection'
import { CategoryManager } from './CategoryManager'

export function SettingsPage() {
  const { hasPin, lock, disablePin } = useLock()
  const [pinSetup, setPinSetup] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleEncrypted() {
    const pass = window.prompt('Senha para o backup criptografado:')
    if (pass) await exportEncrypted(pass)
  }

  async function handleWipe() {
    if (!window.confirm('Apagar TODOS os dados deste dispositivo? Esta ação não pode ser desfeita.')) return
    setBusy(true)
    await clearAllData()
    if (hasPin) await disablePin()
    window.location.reload()
  }

  async function handleDemo() {
    if (!window.confirm('Carregar dados de exemplo? Eles serão somados aos seus dados atuais.')) return
    setBusy(true)
    await seedDemoData()
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      <TopBar title="Configurações" />

      <SyncSection />

      {/* Personalização */}
      <section>
        <h2 className="section-label mb-2">Personalização</h2>
        <Card>
          <Row
            icon={Shapes}
            title="Categorias"
            subtitle="Criar, editar e remover categorias de gastos e receitas"
            accent="#fb7185"
          >
            <Button variant="soft" size="sm" onClick={() => setCatOpen(true)}>
              Gerenciar
            </Button>
          </Row>
        </Card>
      </section>

      {/* Security */}
      <section>
        <h2 className="section-label mb-2">Segurança</h2>
        <Card className="divide-y divide-[var(--color-border)]">
          <Row
            icon={hasPin ? ShieldCheck : ShieldOff}
            title="PIN de acesso"
            subtitle={hasPin ? 'Ativo — pedido ao abrir o app' : 'Desativado'}
            accent={hasPin ? 'var(--color-income)' : 'var(--color-muted)'}
          >
            {hasPin ? (
              <Button variant="danger" size="sm" onClick={disablePin}>
                Desativar
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => setPinSetup(true)}>
                Ativar
              </Button>
            )}
          </Row>
          {hasPin && (
            <Row icon={Lock} title="Bloquear agora" subtitle="Exige o PIN imediatamente">
              <Button variant="soft" size="sm" onClick={lock}>
                Bloquear
              </Button>
            </Row>
          )}
        </Card>
      </section>

      {/* Export */}
      <section>
        <h2 className="section-label mb-2">Exportação &amp; backup</h2>
        <Card className="divide-y divide-[var(--color-border)]">
          <Row icon={FileJson} title="Exportar JSON" subtitle="Backup completo dos dados" accent="#8b7dff">
            <Button variant="soft" size="sm" onClick={() => exportJSON()}>
              Baixar
            </Button>
          </Row>
          <Row icon={FileSpreadsheet} title="Exportar CSV" subtitle="Transações para planilha" accent="#34d399">
            <Button variant="soft" size="sm" onClick={() => exportCSV()}>
              Baixar
            </Button>
          </Row>
          <Row icon={FileLock2} title="Backup criptografado" subtitle="AES-256-GCM com senha" accent="#fbbf24">
            <Button variant="soft" size="sm" onClick={handleEncrypted}>
              Baixar
            </Button>
          </Row>
        </Card>
      </section>

      {/* Dados */}
      <section>
        <h2 className="section-label mb-2">Dados</h2>
        <Card>
          <Row icon={Sparkles} title="Carregar dados de exemplo" subtitle="Preenche o app com uma demonstração" accent="var(--color-accent)">
            <Button variant="soft" size="sm" disabled={busy} onClick={handleDemo}>
              Carregar
            </Button>
          </Row>
        </Card>
      </section>

      {/* Danger */}
      <section>
        <h2 className="section-label mb-2">Zona de risco</h2>
        <Card>
          <Row
            icon={Trash2}
            title="Apagar todos os dados"
            subtitle="Zera tudo (carteiras, transações…) e recomeça do zero"
            accent="var(--color-expense)"
          >
            <Button variant="danger" size="sm" disabled={busy} onClick={handleWipe}>
              Apagar
            </Button>
          </Row>
        </Card>
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-4 text-center text-[11px] text-faint">
        <Github size={12} /> Nexus Finance · offline-first · v0.1
      </p>

      <PinSetupSheet open={pinSetup} onOpenChange={setPinSetup} />
      <CategoryManager open={catOpen} onOpenChange={setCatOpen} />
    </div>
  )
}

function Row({
  icon: Icon,
  title,
  subtitle,
  accent = 'var(--color-accent)',
  children,
}: {
  icon: typeof ShieldCheck
  title: string
  subtitle: string
  accent?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${accent}1f`, color: accent }}>
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-text">{title}</p>
        <p className="truncate text-[11px] text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
