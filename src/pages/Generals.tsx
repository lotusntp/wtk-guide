import { useMemo, useState } from 'react'
import { Search, Swords } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { CardPhoto, FullCardPhoto, PublisherCardClip, PublisherCardPhoto } from '../components/CardMedia'
import { Hearts, Modal, PageHeader, Stars, VerifyBadge } from '../components/ui'
import { cardPhoto, enhancedGeneralCardCodes, enhancedGeneralCardNotes, generalClips } from '../data/cardMedia'
import { factionById, factions, generals } from '../data/generals'
import type { Faction, General } from '../data/types'
import { tierInfo } from '../components/tier'

const photoCount = generals.filter((g) => cardPhoto('generals', g.id)).length

export function GeneralDetail({ g }: { g: General }) {
  const photo = cardPhoto('generals', g.id)
  const enhancedCardCode = enhancedGeneralCardCodes[g.id]
  const imageNote = enhancedGeneralCardNotes[g.id]
  const cardCode = enhancedCardCode ?? g.source.find((s) => s.id === 'thai-card-photo')?.note
  const clip = generalClips[g.id]
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="chip-off" style={{ borderColor: factionById[g.faction].color }}>{factionById[g.faction].nameTh}</span>
        {cardCode && <span className="chip-off">{cardCode}</span>}
        <span className="text-sm muted">{g.nameEn}{g.aliases.length > 1 && ` · ชื่ออื่น: ${g.aliases.filter((a) => a !== g.nameEn).join(', ')}`}</span>
        <VerifyBadge status={g.verificationStatus} note={g.verificationNote} />
      </div>
      {photo && (
        <figure className="mb-5 rounded-xl border border-gold-500/30 p-3">
          <FullCardPhoto src={photo} name={g.nameTh} imageClassName={`max-w-[27rem] ${enhancedCardCode ? '' : 'card-scan'}`} />
          {cardCode && <figcaption className="mt-2 text-center text-xs muted">{enhancedCardCode ? 'ภาพหน้าการ์ดฉบับปรับความชัดจากผู้ใช้' : 'ภาพจากการ์ดจริง'} · การ์ดต้นฉบับ © YOKAGAMES · เครดิตภาพประกอบระบุบนการ์ด</figcaption>}
          {imageNote && <p className="mt-2 text-center text-sm muted">{imageNote}</p>}
        </figure>
      )}
      {!photo && clip !== undefined && <PublisherCardClip key={g.id} name={g.nameTh} start={clip} />}
      <div>
        <div>
          <p>พลังชีวิต: <Hearts n={g.hp} /> ({g.hp})</p>
          <p>ความยาก: <Stars n={g.difficulty} /> · <span className={`rounded px-2 py-0.5 text-xs ${tierInfo[g.tier].cls}`}>{tierInfo[g.tier].label}</span></p>
          {g.skills.map((s) => (
            <div key={s.nameEn} className="mt-3 rounded-xl border border-gold-500/30 p-3">
              <p className="font-serif text-lg font-bold text-gold-600 dark:text-gold-300">
                {s.nameTh || <span className="text-blood-400">ชื่อทักษะ: รอตรวจสอบ</span>}
                {s.lord && <span className="ml-2 rounded bg-gold-400 px-1.5 text-xs text-ink-900">ทักษะจักรพรรดิ</span>}
                {s.passive && <span className="ml-2 rounded bg-ink-600 px-1.5 text-xs text-paper-50">ติดตัว</span>}
              </p>
              <p className="text-xs muted">{s.nameEn}{!s.nameVerified && s.nameTh && ' · ตัวสะกดชื่อทักษะรอตรวจสอบ'}</p>
              <p className="mt-1">{s.description}</p>
              <p className="mt-1 text-sm"><strong>เงื่อนไข:</strong> {s.when}</p>
              <p className="text-sm"><strong>ตัวอย่าง:</strong> {s.example}</p>
            </div>
          ))}
          <p className="mt-3"><strong className="text-emerald-500">จุดแข็ง:</strong> {g.strengths}</p>
          <p><strong className="text-blood-400">ข้อควรระวัง:</strong> {g.cautions}</p>
          {g.verificationNote && <p className="mt-2 text-sm muted">หมายเหตุ: {g.verificationNote}</p>}
        </div>
      </div>
      {photo && clip !== undefined && <PublisherCardClip key={g.id} name={g.nameTh} start={clip} />}
    </div>
  )
}

export default function Generals() {
  const [params, setParams] = useSearchParams()
  const withPhoto = params.get('photo') === '1'
  const [q, setQ] = useState('')
  const [fac, setFac] = useState<Faction | 'all'>('all')
  const [diff, setDiff] = useState<number | 0>(0)
  const [sel, setSel] = useState<General | null>(null)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return generals.filter(
      (g) => (!withPhoto || cardPhoto('generals', g.id)) && (fac === 'all' || g.faction === fac) && (!diff || g.difficulty === diff) && (!t || [g.nameTh, g.nameEn, ...g.aliases, ...g.skills.map((s) => s.nameTh)].join(' ').toLowerCase().includes(t)),
    )
  }, [q, fac, diff, withPhoto])

  return (
    <div>
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="card-scan-sharpness" colorInterpolationFilters="sRGB">
            <feComponentTransfer in="SourceGraphic" result="toned">
              <feFuncR type="gamma" amplitude="1" exponent="1.48" offset="0" />
              <feFuncG type="gamma" amplitude="1" exponent="1.48" offset="0" />
              <feFuncB type="gamma" amplitude="1" exponent="1.48" offset="0" />
            </feComponentTransfer>
            <feGaussianBlur in="toned" stdDeviation="0.62" result="soft" />
            <feComposite in="toned" in2="soft" operator="arithmetic" k2="1.32" k3="-0.32" />
          </filter>
        </defs>
      </svg>
      <PageHeader title="ขุนพลทั้งหมด" subtitle="27 ขุนพลจาก Standard Edition · ค้นหาด้วยชื่ออื่น เช่น “ขงเบ้ง” ได้" icon={<Swords />} />
      {!withPhoto && photoCount < generals.length && <PublisherCardPhoto collection="generals" />}
      {photoCount === generals.length && <p className="mb-4 text-sm muted">มีภาพหน้าการ์ดเต็มใบครบ {photoCount} ขุนพล · กดที่การ์ดเพื่อเปิดภาพขนาดเต็ม</p>}
      <div className="mb-5 space-y-3">
        <button type="button" className={withPhoto ? 'chip-on' : 'chip-off'} aria-pressed={withPhoto}
          onClick={() => {
            const next = new URLSearchParams(params)
            if (withPhoto) next.delete('photo')
            else next.set('photo', '1')
            setParams(next)
          }}>
          {photoCount === generals.length ? 'แสดงการ์ดแบบภาพใหญ่' : `มีภาพการ์ดเต็มใบ (${photoCount})`}
        </button>
        <label className="relative block">
          <span className="sr-only">ค้นหาขุนพล</span>
          <Search className="absolute left-3 top-3 text-gold-500" size={18} aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาชื่อขุนพล ชื่อเล่น หรือชื่อทักษะ" className="input pl-10" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFac('all')} className={fac === 'all' ? 'chip-on' : 'chip-off'}>ทุกก๊ก</button>
          {factions.map((f) => <button key={f.id} onClick={() => setFac(f.id)} className={fac === f.id ? 'chip-on' : 'chip-off'}>{f.nameTh}</button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDiff(0)} className={!diff ? 'chip-on' : 'chip-off'}>ทุกระดับ</button>
          {[1, 2, 3, 4, 5].map((d) => <button key={d} onClick={() => setDiff(d)} className={diff === d ? 'chip-on' : 'chip-off'}>{'★'.repeat(d)}</button>)}
        </div>
      </div>
      <p className="mb-4 text-sm muted">พบ {list.length} ขุนพล · ระดับความยากเป็นคำแนะนำของผู้จัดทำเว็บไซต์ ไม่ใช่ระดับทางการ</p>
      <div className={`grid grid-cols-2 items-start gap-4 sm:grid-cols-3 ${withPhoto ? '' : 'lg:grid-cols-5'}`}>
        {list.map((g) => {
          const photo = cardPhoto('generals', g.id)
          return (
            <button key={g.id} onClick={() => setSel(g)} className="panel overflow-hidden text-left transition hover:-translate-y-1 hover:border-gold-400" style={{ borderTop: `4px solid ${factionById[g.faction].color}` }}>
              {photo && <CardPhoto src={photo} name={g.nameTh} className={`aspect-[127/176] w-full p-2 ${enhancedGeneralCardCodes[g.id] ? '' : 'card-scan'}`} />}
              <div className="p-3">
                <p className="font-serif text-lg font-bold">{g.nameTh}</p>
                <p className="text-xs muted">{g.nameEn} · {factionById[g.faction].nameTh}</p>
                <p className="mt-1 text-sm"><Hearts n={g.hp} /></p>
                <p className="text-sm"><Stars n={g.difficulty} /></p>
                <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs ${tierInfo[g.tier].cls}`}>{tierInfo[g.tier].label}</span>
                {photo && <p className="mt-2 text-xs muted">{g.skills.map((s) => s.nameTh).join(' · ')}</p>}
              </div>
            </button>
          )
        })}
      </div>
      {list.length === 0 && <p className="panel p-6 text-center muted">ไม่พบขุนพลที่ตรงกับเงื่อนไข</p>}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.nameTh ?? ''}>{sel && <GeneralDetail g={sel} />}</Modal>
    </div>
  )
}
