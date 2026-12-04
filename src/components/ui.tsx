import { useState, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react'
import type { VerificationStatus } from '../data/types'
import { asset } from '../lib/asset'

/** Image that never shows a broken icon: falls back to an SVG, then hides. */
export function Img({ src, fallback, alt, className }: { src: string; fallback?: string; alt: string; className?: string }) {
  const [cur, setCur] = useState(src)
  const [dead, setDead] = useState(false)
  if (dead) return <div role="img" aria-label={alt} className={`${className} bg-ink-700`} />
  return (
    <img
      src={asset(cur)}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => {
        if (fallback && cur !== fallback) setCur(fallback)
        else setDead(true)
      }}
    />
  )
}

const statusInfo: Record<VerificationStatus, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
  verified: { label: 'ตรวจสอบแล้ว', cls: 'border-emerald-600/40 text-emerald-700 dark:text-emerald-300', Icon: CheckCircle2 },
  partial: { label: 'ตรวจสอบบางส่วน', cls: 'border-gold-500/50 text-gold-600 dark:text-gold-300', Icon: AlertCircle },
  pending: { label: 'รอตรวจสอบกับการ์ดจริง', cls: 'border-blood-400/50 text-blood-500 dark:text-blood-400', Icon: Clock },
}

export function VerifyBadge({ status, note }: { status: VerificationStatus; note?: string }) {
  const { label, cls, Icon } = statusInfo[status]
  return (
    <span title={note} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${cls}`}>
      <Icon size={12} aria-hidden /> {label}
    </span>
  )
}

export function PageHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: ReactNode }) {
  return (
    <header className="mb-6 md:mb-8">
      <div className="flex items-center gap-3">
        {icon && <span className="grid h-11 w-11 place-items-center rounded-xl bg-blood-500 text-paper-50">{icon}</span>}
        <h1 className="h-title">{title}</h1>
      </div>
      {subtitle && <p className="mt-2 max-w-3xl muted">{subtitle}</p>}
      <div className="mt-4 h-px bg-gradient-to-r from-gold-500/70 via-gold-500/20 to-transparent" />
    </header>
  )
}

export function Section({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`mb-10 ${className}`}>
      {title && <h2 className="mb-4 text-xl font-bold text-gold-600 dark:text-gold-300">{title}</h2>}
      {children}
    </section>
  )
}

export function Hearts({ n, max }: { n: number; max?: number }) {
  const total = Math.max(max ?? n, n)
  return (
    <span className="inline-flex flex-wrap gap-0.5" aria-label={`พลังชีวิต ${n}${max ? `/${max}` : ''}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < n ? 'text-blood-400' : 'text-ink-600/40'}>●</span>
      ))}
    </span>
  )
}

export function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`ความยาก ${n} จาก 5 ดาว`} className="text-gold-400 tracking-tight">
      {'★'.repeat(n)}
      <span className="text-ink-600/30 dark:text-paper-200/20">{'★'.repeat(5 - n)}</span>
    </span>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-paper-50 p-5 shadow-2xl dark:bg-ink-800 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-gold-600 dark:text-gold-300">{title}</h2>
          <button onClick={onClose} className="btn-ghost px-3 py-1" aria-label="ปิด">ปิด</button>
        </div>
        {children}
      </div>
    </div>
  )
}
