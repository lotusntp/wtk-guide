import { useMemo, useState } from 'react'
import { Layers, Search } from 'lucide-react'
import { Img, Modal, PageHeader, VerifyBadge } from '../components/ui'
import { cards, categoryLabels } from '../data/cards'
import type { CardCategory, GameCard } from '../data/types'

const cats = Object.keys(categoryLabels) as CardCategory[]

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid gap-1 border-b border-gold-500/15 py-2 sm:grid-cols-[130px_1fr]">
      <dt className="font-semibold text-gold-600 dark:text-gold-300">{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

export default function Cards() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CardCategory | 'all'>('all')
  const [sel, setSel] = useState<GameCard | null>(null)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return cards.filter((c) => (cat === 'all' || c.category === cat) && (!t || `${c.nameTh ?? ''} ${c.nameEn} ${c.ability}`.toLowerCase().includes(t)))
  }, [q, cat])

  return (
    <div>
      <PageHeader title="การ์ดพิชัยยุทธ" subtitle="สารานุกรมการ์ดที่ใช้เล่น คลิกการ์ดเพื่อดูรายละเอียด" icon={<Layers />} />
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">ค้นหาการ์ด</span>
          <Search className="absolute left-3 top-3 text-gold-500" size={18} aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาชื่อไทย/อังกฤษ หรือความสามารถ" className="input pl-10" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCat('all')} className={cat === 'all' ? 'chip-on' : 'chip-off'}>ทั้งหมด</button>
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={cat === c ? 'chip-on' : 'chip-off'}>{categoryLabels[c]}</button>)}
        </div>
      </div>
      <p className="mb-4 text-sm muted">พบ {list.length} การ์ด · ภาพประกอบเป็น SVG ต้นฉบับของเว็บไซต์ ไม่ใช่ภาพการ์ดทางการ (เปลี่ยนเป็นภาพจริงได้ที่ <code>public/assets/cards/</code>)</p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((c) => (
          <button key={c.id} onClick={() => setSel(c)} className="panel group overflow-hidden text-left transition hover:-translate-y-1 hover:border-gold-400">
            <div className="relative">
              <Img src={c.image} alt={`ภาพประกอบ${categoryLabels[c.category]}`} className="aspect-[10/11] w-full object-cover" />
              {c.range && <span className="absolute right-2 top-2 rounded-full bg-ink-900/80 px-2 py-0.5 text-xs text-gold-300">ระยะ {c.range}</span>}
              {c.delayed && <span className="absolute left-2 top-2 rounded-full bg-ink-900/80 px-2 py-0.5 text-xs text-gold-300">⏳ รอเวลา</span>}
            </div>
            <div className="p-3">
              <p className="font-serif text-lg font-bold leading-tight">{c.nameTh ?? <span className="text-base text-blood-400">รอตรวจสอบชื่อไทย</span>}</p>
              <p className="text-xs muted">{c.nameEn}</p>
              <p className="mt-1 text-xs text-gold-600 dark:text-gold-300">{categoryLabels[c.category]}</p>
            </div>
          </button>
        ))}
      </div>

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.nameTh ?? sel?.nameEn ?? ''}>
        {sel && (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="chip-off">{categoryLabels[sel.category]}</span>
              <span className="text-sm muted">{sel.nameEn}</span>
              <VerifyBadge status={sel.verificationStatus} note={sel.verificationNote} />
            </div>
            {!sel.nameTh && <p className="mb-3 rounded-lg border border-blood-400/50 p-3 text-sm text-blood-400">ชื่อภาษาไทย: รอตรวจสอบกับการ์ดจริง</p>}
            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
              <Img src={sel.image} alt={`ภาพประกอบ${categoryLabels[sel.category]} ${sel.nameTh ?? sel.nameEn}`} className="w-full rounded-xl" />
              <dl>
                <Row k="ความสามารถ" v={sel.ability} />
                {sel.range && <Row k="ระยะโจมตี" v={String(sel.range)} />}
                <Row k="ใช้ได้เมื่อใด" v={sel.whenToUse} />
                <Row k="เลือกเป้าหมาย" v={sel.targeting} />
                <Row k="ตัวอย่าง" v={sel.example} />
                <Row k="ข้อควรระวัง" v={sel.caution} />
                <Row k="ข้อยกเว้น" v={sel.exceptions} />
              </dl>
            </div>
            {sel.verificationNote && <p className="mt-3 text-sm muted">หมายเหตุ: {sel.verificationNote}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
