import { useEffect, useState } from 'react'
import { Delete, ShieldCheck } from 'lucide-react'
import { useLock } from '@/app/store/lock'
import { cn } from '@/shared/lib/cn'

const PIN_LENGTH = 4

export function PinScreen() {
  const { hasPin, setupPin, unlock } = useLock()
  const isSetup = !hasPin

  const [stage, setStage] = useState<'enter' | 'confirm'>('enter')
  const [first, setFirst] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, stage, first])

  const fail = (msg: string) => {
    setError(msg)
    setShake(true)
    setPin('')
    setTimeout(() => setShake(false), 400)
  }

  async function complete(value: string) {
    if (isSetup) {
      if (stage === 'enter') {
        setFirst(value)
        setPin('')
        setStage('confirm')
        return
      }
      if (value !== first) {
        setStage('enter')
        setFirst('')
        fail('Os PINs não coincidem. Tente novamente.')
        return
      }
      await setupPin(value)
      return
    }
    const ok = await unlock(value)
    if (!ok) fail('PIN incorreto.')
  }

  function press(digit: string) {
    setError('')
    if (pin.length >= PIN_LENGTH) return
    const next = pin + digit
    setPin(next)
    if (next.length === PIN_LENGTH) setTimeout(() => complete(next), 120)
  }

  function back() {
    setError('')
    setPin((p) => p.slice(0, -1))
  }

  const title = isSetup
    ? stage === 'enter'
      ? 'Crie seu PIN'
      : 'Confirme seu PIN'
    : 'Digite seu PIN'
  const subtitle = isSetup
    ? 'Um código de 4 dígitos protege seus dados neste dispositivo.'
    : 'Bem-vindo de volta ao Nexus.'

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-8 pt-safe">
      <div className="animate-fade-up flex flex-col items-center">
        <div className="glass-panel glow-accent mb-6 grid h-16 w-16 place-items-center rounded-2xl text-accent">
          <ShieldCheck size={26} />
        </div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 max-w-xs text-center text-sm text-muted">{subtitle}</p>

        <div className={cn('my-9 flex gap-4', shake && 'animate-[shake_0.4s]')}>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-3.5 w-3.5 rounded-full border transition-all',
                i < pin.length
                  ? 'scale-110 border-accent bg-accent'
                  : 'border-[var(--color-border-hi)] bg-transparent'
              )}
            />
          ))}
        </div>

        <div className="h-5">
          {error && <p className="text-sm text-expense">{error}</p>}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <Key key={d} onClick={() => press(d)}>
              {d}
            </Key>
          ))}
          <span />
          <Key onClick={() => press('0')}>0</Key>
          <Key onClick={back} aria-label="Apagar">
            <Delete size={20} />
          </Key>
        </div>
      </div>
    </div>
  )
}

function Key({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="grid h-16 w-16 place-items-center rounded-full text-2xl font-medium text-text transition-all hover:bg-white/5 active:scale-90 active:bg-white/10"
      {...props}
    >
      {children}
    </button>
  )
}
