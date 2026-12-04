import { useMemo, useState } from 'react'
import { Layers, Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { CardPhoto, FullCardPhoto, PublisherCardClip, PublisherCardPhoto } from '../components/CardMedia'
import { Modal, PageHeader, VerifyBadge } from '../components/ui'
import { cardPhoto, horsePhotoSamples, strategyClips, suppliedCardNames } from '../data/cardMedia'
import { cards, categoryLabels } from '../data/cards'
import type { CardCategory, GameCard } from '../data/types'

const cats = Object.keys(categoryLabels) as CardCategory[]
const photoCount = cards.filter((c) => cardPhoto('cards', c.id)).length
const photoComplete = photoCount === cards.length
const displayName = (c: GameCard) => c.nameTh ?? suppliedCardNames[c.id] ?? c.nameEn

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid gap-1 border-b border-gold-500/15 py-2 sm:grid-cols-[130px_1fr]">
      <dt className="font-semibold text-gold-600 dark:text-gold-300">{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

export default function Cards() {
  const [params, setParams] = useSearchParams()
  const withPhoto = params.get('photo') === '1'
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CardCategory | 'all'>('all')
  const [sel, setSel] = useState<GameCard | null>(null)
  const selectedPhoto = sel ? cardPhoto('cards', sel.id) : undefined
  const selectedHorseSamples = sel ? horsePhotoSamples[sel.id] : undefined
  const selectedClip = sel ? strategyClips[sel.id] : undefined
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return cards.filter((c) => (!withPhoto || cardPhoto('cards', c.id)) && (cat === 'all' || c.category === cat) && (!t || [
      displayName(c), c.nameEn, c.ability, ...(c.ex ? ['EX'] : []), ...(horsePhotoSamples[c.id]?.map((sample) => sample.name) ?? []),
    ].join(' ').toLowerCase().includes(t)))
  }, [q, cat, withPhoto])

  return (
    <div>
      <PageHeader title="การ์ดพิชัยยุทธ" subtitle="สารานุกรมการ์ดที่ใช้เล่น คลิกการ์ดเพื่อดูรายละเอียด" icon={<Layers />} />
      {!withPhoto && !photoComplete && <PublisherCardPhoto collection="cards" />}
      {photoComplete && <p className="mb-4 text-sm muted">มีภาพหน้าการ์ดเต็มใบครบ {photoCount} รายการตามคู่มือ · กดที่การ์ดเพื่อเปิดภาพขนาดเต็ม</p>}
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
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {photoCount > 0 && <button type="button" className={withPhoto ? 'chip-on' : 'chip-off'} aria-pressed={withPhoto}
          onClick={() => {
            const next = new URLSearchParams(params)
            if (withPhoto) next.delete('photo')
            else next.set('photo', '1')
            setParams(next)
          }}>
          {photoComplete ? 'แสดงการ์ดแบบภาพใหญ่' : `มีภาพการ์ดเต็มใบ (${photoCount})`}
        </button>}
        <p className="text-sm muted">พบ {list.length} การ์ด</p>
      </div>

      <div className={`grid grid-cols-2 items-start gap-4 sm:grid-cols-3 ${withPhoto ? '' : 'lg:grid-cols-5'}`}>
        {list.map((c) => {
          const photo = cardPhoto('cards', c.id)
          const samples = horsePhotoSamples[c.id]
          return (
            <button key={c.id} onClick={() => setSel(c)} className="panel overflow-hidden text-left transition hover:-translate-y-1 hover:border-gold-400">
              {photo && <CardPhoto src={photo} name={samples?.[0]?.name ?? displayName(c)} className="aspect-[127/176] w-full p-2" />}
              <div className="p-3">
                <p className="font-serif text-lg font-bold leading-tight">{displayName(c)}</p>
                <p className="text-xs muted">{displayName(c) !== c.nameEn ? c.nameEn : 'รอตรวจสอบชื่อไทย'}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-gold-600 dark:text-gold-300">
                  <span>{categoryLabels[c.category]}</span>
                  {c.ex && <span className="rounded border border-current px-1 font-semibold">EX</span>}
                </div>
                {samples && <p className="mt-1 text-xs muted">{samples.map((sample) => sample.name).join(' · ')}</p>}
                <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs muted">
                  {c.range && <span>ระยะ {c.range}</span>}
                  {c.delayed && <span>⏳ รอเวลา</span>}
                  {strategyClips[c.id] !== undefined && <span>มีคลิปหน้าการ์ด</span>}
                </div>
              </div>
            </button>
          )
        })}
      </div>
      {list.length === 0 && <p className="panel p-6 text-center muted">ไม่พบการ์ดที่ตรงกับเงื่อนไข</p>}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? displayName(sel) : ''}>
        {sel && (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="chip-off">{categoryLabels[sel.category]}</span>
              {sel.ex && <span className="chip-off font-bold">EX</span>}
              <span className="text-sm muted">{sel.nameEn}</span>
              <VerifyBadge status={sel.verificationStatus} note={sel.verificationNote} />
            </div>
            {!sel.nameTh && <p className="mb-3 rounded-lg border border-blood-400/50 p-3 text-sm text-blood-400">{suppliedCardNames[sel.id] ? 'ชื่อไทยแสดงตามภาพที่ผู้ใช้ส่งมา ยังไม่ได้ยืนยันกับการ์ดฉบับพิมพ์' : 'ชื่อภาษาไทย: รอตรวจสอบกับการ์ดจริง'}</p>}
            {!selectedPhoto && selectedClip !== undefined && <PublisherCardClip key={sel.id} name={sel.nameTh ?? sel.nameEn} start={selectedClip} />}
            {!selectedPhoto && selectedClip === undefined && <p className="mb-3 text-sm muted">ยังไม่มีภาพหน้าการ์ดใบนี้ที่ยืนยันได้</p>}
            {selectedHorseSamples && <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {selectedHorseSamples.map((sample) => {
                const src = cardPhoto('cards', sample.id)
                return src && <figure key={sample.id}>
                  <figcaption className="mb-1 text-center text-sm font-semibold">{sample.name}</figcaption>
                  <FullCardPhoto src={src} name={sample.name} />
                </figure>
              })}
            </div>}
            <div className={selectedPhoto && !selectedHorseSamples ? 'grid gap-4 sm:grid-cols-[240px_1fr]' : undefined}>
              {selectedPhoto && !selectedHorseSamples && <figure>
                <FullCardPhoto src={selectedPhoto} name={displayName(sel)} />
                <figcaption className="mt-2 text-center text-xs muted">ภาพหน้าการ์ดจากผู้ใช้</figcaption>
              </figure>}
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
            {selectedPhoto && selectedClip !== undefined && <PublisherCardClip key={sel.id} name={sel.nameTh ?? sel.nameEn} start={selectedClip} />}
          </div>
        )}
      </Modal>
    </div>
  )
}
