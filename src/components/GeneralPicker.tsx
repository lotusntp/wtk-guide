import { useEffect, useMemo, useRef, useState } from 'react'
import { Crown, Heart, Search, X } from 'lucide-react'
import { factions, generals } from '../data/generals'
import { cardPhoto } from '../data/cardMedia'
import type { Faction, General } from '../data/types'
import { asset } from '../lib/asset'
import { matchGeneral } from '../lib/search'

const portrait = (g: General) => cardPhoto('generals', g.id) ?? asset(g.image)

interface Props {
  open: boolean
  onClose: () => void
  onPick: (id: string) => void
  currentId: string
  isEmperor: boolean
  lordIds: string[]
  /** generalId → seat label of whoever already has it */
  usedBy: Record<string, string>
}

function Tile({ g, used, current, onPick }: { g: General; used?: string; current: boolean; onPick: () => void }) {
  const f = factions.find((x) => x.id === g.faction)!
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={!!used}
      aria-pressed={current}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-ink-900 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 disabled:cursor-not-allowed ${current ? 'border-gold-300' : 'border-transparent hover:border-gold-500/70'}`}
    >
      <span className="relative block aspect-[4/5] overflow-hidden">
        <img src={portrait(g)} alt="" className={`h-full w-full object-cover ${used ? 'opacity-30 grayscale' : ''}`} style={{ objectPosition: '50% 22%' }} />
        <span className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: f.color }} aria-hidden />
        {used && <span className="absolute inset-x-1 top-1/2 -translate-y-1/2 rounded bg-ink-900/90 px-1 py-0.5 text-center text-[11px] font-semibold text-paper-100">{used}</span>}
      </span>
      <span className="px-2 pb-2 pt-1.5">
        <span className="block truncate text-[15px] font-bold leading-tight text-paper-50">{g.nameTh}</span>
        <span className="mt-0.5 flex items-center justify-between gap-1 text-[11px] text-paper-200/70">
          <span className="truncate">{f.nameTh}</span>
          <span className="flex shrink-0 items-center gap-0.5 text-blood-400"><Heart size={11} className="fill-current" aria-hidden />{g.hp}</span>
        </span>
      </span>
    </button>
  )
}

export default function GeneralPicker({ open, onClose, onPick, currentId, isEmperor, lordIds, usedBy }: Props) {
  const [q, setQ] = useState('')
  const [fac, setFac] = useState<Faction | 'all'>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus(), 50)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  const list = useMemo(() => generals.filter((g) => (fac === 'all' || g.faction === fac) && matchGeneral(g, q)), [q, fac])
  const lords = isEmperor ? list.filter((g) => lordIds.includes(g.id)) : []
  const rest = isEmperor ? list.filter((g) => !lordIds.includes(g.id)) : list
  const firstFree = [...lords, ...rest].find((g) => !usedBy[g.id])

  if (!open) return null
  const pick = (id: string) => { onPick(id); onClose() }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label="เลือกขุนพล">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-gold-500/40 bg-ink-800 shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-gold-500/25 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold text-gold-300">เลือกขุนพล</h2>
            <button type="button" onClick={onClose} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-paper-100 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-300" aria-label="ปิด"><X size={20} /></button>
          </div>
          <label className="relative block">
            <span className="sr-only">ค้นหาขุนพล</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-400" size={18} aria-hidden />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && firstFree) pick(firstFree.id) }}
              placeholder="พิมพ์ชื่อ เช่น กวนอู, ขงเบ้ง, Zhao Yun"
              className="h-12 w-full rounded-xl border border-gold-500/40 bg-ink-900 pl-11 pr-10 text-base text-paper-50 placeholder:text-paper-200/40 focus:outline-none focus:ring-2 focus:ring-gold-400"
            />
            {q && <button type="button" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-paper-200/70 hover:bg-white/10" aria-label="ล้างคำค้น"><X size={16} /></button>}
          </label>
          <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="กรองตามก๊ก">
            {[{ id: 'all' as const, nameTh: 'ทุกก๊ก', color: '#b8924a' }, ...factions].map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={fac === f.id} onClick={() => setFac(f.id)}
                className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm transition focus-visible:ring-2 focus-visible:ring-gold-300 ${fac === f.id ? 'border-gold-300 bg-gold-500 font-semibold text-ink-900' : 'border-gold-500/40 text-paper-100 hover:bg-white/5'}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} aria-hidden />{f.nameTh}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto p-4">
          {lords.length > 0 && (
            <section className="mb-5">
              <h3 className="mb-1 flex items-center gap-1.5 font-semibold text-gold-300"><Crown size={16} aria-hidden /> ขุนพลจักรพรรดิ</h3>
              <p className="mb-2 text-xs text-paper-200/70">จักรพรรดิเลือกได้เสมอ หรือเลือก 1 ใน 2 ตัวที่สุ่มได้จากด้านล่าง</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {lords.map((g) => <Tile key={g.id} g={g} used={usedBy[g.id]} current={g.id === currentId} onPick={() => pick(g.id)} />)}
              </div>
            </section>
          )}
          {rest.length > 0 && (
            <section>
              {isEmperor && <h3 className="mb-2 font-semibold text-paper-100">ขุนพลอื่น ๆ ({rest.length})</h3>}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {rest.map((g) => <Tile key={g.id} g={g} used={usedBy[g.id]} current={g.id === currentId} onPick={() => pick(g.id)} />)}
              </div>
            </section>
          )}
          {list.length === 0 && (
            <div className="py-10 text-center text-paper-100">
              <p className="font-semibold">ไม่พบขุนพลชื่อ “{q}”</p>
              <button type="button" onClick={() => { setQ(''); setFac('all') }} className="mt-3 cursor-pointer rounded-lg border border-gold-500/50 px-4 py-2 text-gold-300 hover:bg-gold-500/10">ล้างการค้นหา</button>
            </div>
          )}
        </div>

        {currentId && (
          <div className="border-t border-gold-500/25 p-3 text-right">
            <button type="button" onClick={() => pick('')} className="cursor-pointer rounded-lg px-3 py-2 text-sm text-paper-200/80 hover:bg-white/5">นำขุนพลออกจากที่นั่งนี้</button>
          </div>
        )}
      </div>
    </div>
  )
}
