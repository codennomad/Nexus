import { useEffect, useState } from 'react'
import { Delete } from 'lucide-react'
import { useLock } from '@/app/store/lock'
import { Sheet } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'

const LEN = 4

export function PinSetupSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const setupPin = useLock((s) => s.setupPin)
  const [stage, setStage] = useState<'enter' | 'confirm'>('enter')
  const [first, setFirst] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setStage('enter')
      setFirst('')
      setPin('')
      setError('')
    }
  }, [open])

  async function complete(value: string) {
    if (stage === 'enter') {
      setFirst(value)
      setPin('')
      setStage('confirm')
      return
    }
    if (value !== first) {
      setStage('enter')
      setFirst('')
      setPin('')
      setError('Os PINs não coincidem.')
      return
    }
    await setupPin(value)
    onOpenChange(false)
  }

  function press(d: string) {
    setError('')
    if (pin.length >= LEN) return
    const next = pin + d
    setPin(next)
    if (next.length === LEN) setTimeout(() => complete(next), 120)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={stage === 'enter' ? 'Defina um PIN' : 'Confirme o PIN'}
      description="Protege este dispositivo com um código de 4 dígitos."
    >
      <div className="flex flex-col items-center">
        <div className="my-6 flex gap-4">
          {Array.from({ length: LEN }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-3.5 w-3.5 rounded-full border transition-all',
                i < pin.length ? 'scale-110 border-accent bg-accent' : 'border-[var(--color-border-hi)]'
              )}
            />
          ))}
        </div>
        <div className="h-5">{error && <p className="text-sm text-expense">{error}</p>}</div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <Key key={d} onClick={() => press(d)}>
              {d}
            </Key>
          ))}
          <span />
          <Key onClick={() => press('0')}>0</Key>
          <Key onClick={() => setPin((p) => p.slice(0, -1))} aria-label="Apagar">
            <Delete size={20} />
          </Key>
        </div>
      </div>
    </Sheet>
  )
}

function Key({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="grid h-14 w-14 place-items-center rounded-full text-2xl font-medium text-text transition-all hover:bg-white/5 active:scale-90"
      {...props}
    >
      {children}
    </button>
  )
}
