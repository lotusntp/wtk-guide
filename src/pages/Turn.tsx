import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ListOrdered } from 'lucide-react'
import { iconFor } from '../components/icons'
import { Hearts, PageHeader, Section, VerifyBadge } from '../components/ui'
import { combatSteps, distanceRules, rulesMeta, turnPhases } from '../data/rules'
import { attackCheck } from '../lib/distance'
import Rewards from '../components/Rewards'

const I = iconFor
const toneCls: Record<string, string> = {
  red: 'border-blood-400 text-blood-400', blue: 'border-sky-500 text-sky-500', gold: 'border-gold-400 text-gold-400', green: 'border-emerald-500 text-emerald-500', gray: 'border-ink-600 text-ink-600 dark:text-paper-200',
}

const weapons = [
  { r: 1, label: 'ไม่มีอาวุธ / ระยะ 1' }, { r: 2, label: 'อาวุธระยะ 2' }, { r: 3, label: 'อาวุธระยะ 3' }, { r: 4, label: 'อาวุธระยะ 4' }, { r: 5, label: 'อาวุธระยะ 5' },
]

function DistanceDiagram() {
  const [seats, setSeats] = useState(6)
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(2)
  const [weapon, setWeapon] = useState(1)
  const [minus, setMinus] = useState(false)
  const [plus, setPlus] = useState(false)
  const [mode, setMode] = useState<'from' | 'to'>('to')
  const res = attackCheck({ seats, from, to: Math.min(to, seats - 1), weaponRange: weapon, minusHorse: minus, plusHorse: plus })
  const R = 120
  const pos = (i: number) => {
    const a = (i / seats) * Math.PI * 2 - Math.PI / 2
    return { x: 160 + R * Math.cos(a), y: 160 + R * Math.sin(a) }
  }
  const click = (i: number) => {
    if (mode === 'from') { setFrom(i); if (i === to) setTo((i + 1) % seats); setMode('to') }
    else if (i !== from) setTo(i)
  }
  const a = pos(from)
  const b = pos(Math.min(to, seats - 1))
  return (
    <div className="panel grid gap-6 p-5 lg:grid-cols-[340px_1fr]">
      <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-[340px]" role="img" aria-label={`แผนผังโต๊ะ ${seats} ที่นั่ง ผู้โจมตีที่นั่ง ${from + 1} เป้าหมายที่นั่ง ${to + 1}`}>
        <circle cx="160" cy="160" r="80" className="fill-gold-500/10 stroke-gold-500/50" strokeWidth="2" />
        <text x="160" y="165" textAnchor="middle" className="fill-gold-500 text-[13px]">โต๊ะ</text>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={res.canAttack ? '#3f8f5a' : '#c2453a'} strokeWidth="4" strokeDasharray={res.canAttack ? '0' : '8 6'} />
        {Array.from({ length: seats }, (_, i) => {
          const p = pos(i)
          const isFrom = i === from
          const isTo = i === to
          return (
            <g key={i} onClick={() => click(i)} className="cursor-pointer" role="button" aria-label={`ที่นั่ง ${i + 1}`}>
              <circle cx={p.x} cy={p.y} r="24" fill={isFrom ? '#a3271f' : isTo ? '#b8924a' : '#3a332b'} stroke="#e3c88a" strokeWidth={isFrom || isTo ? 3 : 1} />
              <text x={p.x} y={p.y + 5} textAnchor="middle" fill="#faf6ee" fontSize="15" fontWeight="700">{i + 1}</text>
            </g>
          )
        })}
      </svg>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setMode('from')} className={mode === 'from' ? 'chip-on' : 'chip-off'}>① คลิกเลือกผู้โจมตี (แดง)</button>
          <button onClick={() => setMode('to')} className={mode === 'to' ? 'chip-on' : 'chip-off'}>② คลิกเลือกเป้าหมาย (ทอง)</button>
        </div>
        <label className="block">จำนวนผู้เล่น
          <input type="range" min={3} max={10} value={seats} onChange={(e) => { const v = +e.target.value; setSeats(v); if (from >= v) setFrom(0); if (to >= v || to === from) setTo(from === 1 ? 2 : 1) }} className="mt-1 w-full accent-gold-500" /> <span className="font-bold">{seats} คน</span>
        </label>
        <label className="block">อาวุธของผู้โจมตี
          <select value={weapon} onChange={(e) => setWeapon(+e.target.value)} className="input mt-1">
            {weapons.map((w) => <option key={w.r} value={w.r}>{w.label}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={minus} onChange={(e) => setMinus(e.target.checked)} className="h-5 w-5 accent-gold-500" /> ผู้โจมตีติดม้า −1</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={plus} onChange={(e) => setPlus(e.target.checked)} className="h-5 w-5 accent-gold-500" /> เป้าหมายติดม้า +1</label>
        <div className={`rounded-xl border-2 p-4 ${res.canAttack ? 'border-emerald-500 bg-emerald-500/10' : 'border-blood-400 bg-blood-400/10'}`} aria-live="polite">
          <p className="text-lg font-bold">{res.canAttack ? '✅ โจมตีได้' : '❌ โจมตีไม่ได้'}</p>
          <p className="text-[15px]">{res.explanation}</p>
        </div>
      </div>
    </div>
  )
}

export default function Turn() {
  const [hp, setHp] = useState(3)
  const hand = 5
  const discard = Math.max(0, hand - hp)
  return (
    <div>
      <PageHeader title="ลำดับการเล่น" subtitle="หนึ่งเทิร์นมี 6 ช่วง เล่นวนไปจนกว่าจะมีฝ่ายชนะ" icon={<ListOrdered />} />
      <p className="-mt-4 mb-6 flex flex-wrap items-center gap-2 text-sm muted"><VerifyBadge status={rulesMeta.verificationStatus} /> {rulesMeta.verificationNote}</p>

      <Section title="Timeline หนึ่งเทิร์น">
        <ol className="relative grid gap-4 md:grid-cols-6">
          {turnPhases.map((p, i) => {
            const Icon = I(p.icon)
            return (
              <li key={p.id} className="panel p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-blood-500 text-paper-50"><Icon size={20} aria-hidden /></span>
                  <span className="font-serif text-2xl font-bold text-gold-500/50">{i + 1}</span>
                </div>
                <h3 className="mt-2 font-bold">{p.name}</h3>
                <p className="mt-1 text-sm muted">{p.text}</p>
              </li>
            )
          })}
        </ol>
      </Section>

      <Section title="ตัวอย่างช่วงทิ้งการ์ด">
        <div className="panel p-5">
          <label className="block">พลังชีวิตปัจจุบัน: <strong>{hp}</strong>
            <input type="range" min={1} max={5} value={hp} onChange={(e) => setHp(+e.target.value)} className="mt-1 w-full max-w-sm accent-gold-500" />
          </label>
          <p className="mt-2"><Hearts n={hp} max={5} /></p>
          <div className="mt-4 flex flex-wrap gap-2" aria-label={`การ์ดบนมือ ${hand} ใบ`}>
            {Array.from({ length: hand }, (_, i) => (
              <div key={i} className={`grid h-24 w-16 place-items-center rounded-lg border-2 text-sm font-bold ${i >= hand - discard ? 'border-blood-400 bg-blood-400/15 line-through opacity-60' : 'border-gold-500 bg-gold-500/10'}`}>การ์ด {i + 1}</div>
            ))}
          </div>
          <p className="mt-3">ถือการ์ด {hand} ใบ พลังชีวิต {hp} → {discard > 0 ? <strong className="text-blood-400">ต้องทิ้ง {discard} ใบ</strong> : <strong className="text-emerald-500">ไม่ต้องทิ้ง</strong>}</p>
        </div>
      </Section>

      <Section title="การโจมตี หลบ และการเสียชีวิต">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {combatSteps.map((c, i) => {
            const Icon = I(c.icon)
            return (
              <div key={c.title} className={`panel border-2 p-4 ${toneCls[c.tone]}`}>
                <Icon aria-hidden />
                <p className="mt-2 font-bold">{i + 1}. {c.title}</p>
                <p className="text-sm text-ink-800 dark:text-paper-100">{c.text}</p>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="เมื่อมีคนตาย: รางวัลและบทลงโทษ">
        <Rewards />
      </Section>

      <Section title="ระยะโจมตี (Interactive)">
        <ul className="mb-4 list-disc space-y-1 pl-5">{distanceRules.map((r) => <li key={r}>{r}</li>)}</ul>
        <DistanceDiagram />
      </Section>

      <Link to="/cards" className="btn-gold">ต่อไป: การ์ดพิชัยยุทธ <ArrowRight size={18} /></Link>
    </div>
  )
}
