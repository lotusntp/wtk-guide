import { useEffect } from 'react'
import { X } from 'lucide-react'
import { equipPhoto } from '../lib/equip'

export interface EquipOption {
  id: string
  name: string
  /** short label shown on the card, e.g. "ระยะ 3" or "−1" */
  tag: string
  note?: string
}


interface Props {
  title: string
  category: 'weapon' | 'armor' | 'horse'
  options: EquipOption[]
  currentId: string | null
  onPick: (id: string | null) => void
  onClose: () => void
}

export default function EquipPicker({ title, category, options, currentId, onPick, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  const pick = (id: string | null) => { onPick(id); onClose() }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-gold-500/40 bg-ink-800 shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-gold-500/25 p-4">
          <h2 className="font-serif text-xl font-bold text-gold-300">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full text-paper-100 hover:bg-white/10" aria-label="ปิด"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-3 gap-3 overflow-y-auto p-4 sm:grid-cols-4 md:grid-cols-5">
          {options.map((o) => {
            const on = o.id === currentId
            return (
              <button key={o.id} type="button" onClick={() => pick(o.id)} aria-pressed={on}
                className={`group flex flex-col overflow-hidden rounded-xl border-2 bg-ink-900 text-left transition ${on ? 'border-gold-300' : 'border-transparent hover:border-gold-500/70'}`}>
                <span className="relative block aspect-[5/7] overflow-hidden">
                  <img src={equipPhoto(o.id, category)} alt={`ภาพการ์ด ${o.name}`} className="h-full w-full object-cover" />
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink-900/90 px-2 py-0.5 text-xs font-bold text-gold-300 ring-1 ring-gold-500/60">{o.tag}</span>
                </span>
                <span className="px-2 py-1.5">
                  <span className="block truncate text-sm font-bold text-paper-50">{o.name}</span>
                  {o.note && <span className="block truncate text-[11px] text-paper-200/70">{o.note}</span>}
                </span>
              </button>
            )
          })}
        </div>
        {currentId && (
          <div className="border-t border-gold-500/25 p-3 text-right">
            <button type="button" onClick={() => pick(null)} className="rounded-lg px-3 py-2 text-sm text-paper-200/80 hover:bg-white/5">ถอดออก</button>
          </div>
        )}
      </div>
    </div>
  )
}
