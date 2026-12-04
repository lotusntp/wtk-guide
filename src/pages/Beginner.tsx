import { useState } from 'react'
import { CheckSquare, Info, RotateCcw, Save } from 'lucide-react'
import { CardPhoto } from '../components/CardMedia'
import { PageHeader, Section } from '../components/ui'
import { cardPhoto } from '../data/cardMedia'
import { factionById, generals } from '../data/generals'
import type { BeginnerTier } from '../data/types'
import { storage } from '../lib/asset'
import { tierInfo } from '../components/tier'

type Preset = 'beginners' | 'mixed' | 'all' | 'custom'
const KEY = 'wtk-removed-generals'
const PKEY = 'wtk-beginner-preset'

const presetRemoves: Record<Exclude<Preset, 'custom'>, BeginnerTier[]> = {
  beginners: ['yellow', 'red'],
  mixed: ['red'],
  all: [],
}

const removedFor = (p: Exclude<Preset, 'custom'>) => generals.filter((g) => presetRemoves[p].includes(g.tier)).map((g) => g.id)

const criteria = ['ความซับซ้อนของทักษะ', 'จำนวนเงื่อนไข', 'การแทรกแซงเทิร์นของผู้อื่น', 'การเปลี่ยนผลตัดสิน', 'การเปลี่ยนเป้าหมาย', 'ข้อยกเว้นเกี่ยวกับระยะ', 'ความจำเป็นในการวางแผนล่วงหน้า']

export default function Beginner() {
  const [removed, setRemoved] = useState<string[]>(() => storage.get(KEY, removedFor('mixed')))
  const [preset, setPreset] = useState<Preset>(() => storage.get(PKEY, 'mixed' as Preset))
  const [saved, setSaved] = useState(false)

  const apply = (p: Preset) => {
    setPreset(p)
    if (p !== 'custom') setRemoved(removedFor(p))
    setSaved(false)
  }
  const toggle = (id: string) => {
    setPreset('custom')
    setSaved(false)
    setRemoved((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]))
  }
  const save = () => { storage.set(KEY, removed); storage.set(PKEY, preset); setSaved(true) }

  const remaining = generals.length - removed.length

  return (
    <div>
      <PageHeader title="จัดวงมือใหม่" subtitle="เลือกขุนพลที่จะนำออกจากกองก่อนเริ่มเล่น ให้วงที่ทุกคนเพิ่งเริ่มเล่นได้ลื่นไหล" icon={<CheckSquare />} />

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-gold-500/50 bg-gold-500/10 p-4">
        <Info className="mt-0.5 shrink-0 text-gold-500" aria-hidden />
        <p><strong>ระดับความยากและสีในหน้านี้เป็นคำแนะนำของผู้จัดทำเว็บไซต์</strong> ไม่ใช่ระดับความยากอย่างเป็นทางการของเกม ประเมินจาก: {criteria.join(' · ')}</p>
      </div>

      <Section>
        <div className="flex flex-wrap gap-2">
          {([['beginners', 'มือใหม่ทั้งหมด'], ['mixed', 'มือใหม่ผสมผู้มีประสบการณ์'], ['all', 'เล่นขุนพลทั้งหมด'], ['custom', 'กำหนดเอง']] as [Preset, string][]).map(([p, l]) => (
            <button key={p} onClick={() => apply(p)} className={preset === p ? 'chip-on' : 'chip-off'}>{l}</button>
          ))}
        </div>
        <div className="sticky top-[64px] z-30 mt-4 grid grid-cols-3 gap-3 rounded-2xl border border-gold-500/40 bg-paper-50/95 p-3 text-center backdrop-blur dark:bg-ink-800/95 lg:top-[108px]" aria-live="polite">
          <div><p className="text-sm muted">ทั้งหมด</p><p className="font-serif text-2xl font-bold">{generals.length}</p></div>
          <div><p className="text-sm muted">นำออก</p><p className="font-serif text-2xl font-bold text-blood-400">{removed.length}</p></div>
          <div><p className="text-sm muted">เหลือในกอง</p><p className="font-serif text-2xl font-bold text-emerald-500">{remaining}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={save} className="btn-gold"><Save size={18} /> บันทึกการตั้งค่า</button>
          <button onClick={() => apply('mixed')} className="btn-ghost"><RotateCcw size={18} /> รีเซ็ต</button>
          {saved && <span className="self-center text-emerald-500">บันทึกในเครื่องนี้แล้ว ✓</span>}
        </div>
      </Section>

      {(['green', 'yellow', 'red'] as BeginnerTier[]).map((t) => (
        <Section key={t} title={`${t === 'green' ? '🟢' : t === 'yellow' ? '🟡' : '🔴'} ${tierInfo[t].label}${t === 'red' ? ' — ควรนำออกก่อน' : ''}`}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {generals.filter((g) => g.tier === t).map((g) => {
              const out = removed.includes(g.id)
              const photo = cardPhoto('generals', g.id)
              return (
                <li key={g.id}>
                  <label className={`panel flex cursor-pointer items-center gap-3 p-3 transition ${out ? 'opacity-50' : ''}`}>
                    <input type="checkbox" checked={out} onChange={() => toggle(g.id)} className="h-5 w-5 accent-blood-500" aria-label={`นำ ${g.nameTh} ออกจากกอง`} />
                    {photo && <CardPhoto src={photo} name={g.nameTh} className="h-14 w-12 shrink-0" />}
                    <span className="min-w-0">
                      <span className={`block font-bold ${out ? 'line-through' : ''}`}>{g.nameTh} <span className="text-xs font-normal muted">{factionById[g.faction].nameTh}</span></span>
                      <span className="block text-xs muted">{g.tierReasons.join(' · ')}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </Section>
      ))}
    </div>
  )
}
