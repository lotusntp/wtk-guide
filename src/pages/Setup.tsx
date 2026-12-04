import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { iconFor } from '../components/icons'
import { PageHeader, Section, VerifyBadge } from '../components/ui'
import { setupFor, setupSteps, setupStepsStatus, supportedPlayerCounts } from '../data/playerSetup'
import { roleById } from '../data/roles'
import type { RoleId } from '../data/types'
import { storage } from '../lib/asset'

const roleColor: Record<RoleId, string> = {
  emperor: 'bg-gold-400 text-ink-900', loyalist: 'bg-sky-600 text-white', rebel: 'bg-blood-500 text-white', renegade: 'bg-violet-600 text-white',
}

export default function Setup() {
  const [n, setN] = useState(() => storage.get('wtk-players', 5))
  const pick = (v: number) => { setN(v); storage.set('wtk-players', v) }
  const s = setupFor(n)
  const counts = { min: supportedPlayerCounts.min, max: supportedPlayerCounts.max }

  return (
    <div>
      <PageHeader title="วิธีเริ่มเล่น" subtitle="เตรียมเกมทีละขั้น ใช้เวลาประมาณ 5 นาที" icon={<Play />} />

      <Section title="ขั้นตอนการเตรียมเกม">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {setupSteps.map((st, i) => {
            const Icon = iconFor(st.icon)
            return (
              <li key={st.title} className="panel relative p-5">
                <span className="absolute right-4 top-4 font-serif text-3xl font-bold text-gold-500/30">{i + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-gold-500 text-gold-500"><Icon aria-hidden /></span>
                <h3 className="mt-3 text-lg font-bold">{st.title}</h3>
                <p className="mt-1 text-[15px] muted">{st.text}</p>
              </li>
            )
          })}
        </ol>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm muted"><VerifyBadge status={setupStepsStatus.verificationStatus} /> {setupStepsStatus.note}</p>
      </Section>

      <Section title="เลือกจำนวนผู้เล่น">
        <div className="panel p-5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="จำนวนผู้เล่น">
            {Array.from({ length: counts.max - counts.min + 1 }, (_, i) => counts.min + i).map((v) => (
              <button key={v} role="radio" aria-checked={n === v} onClick={() => pick(v)} className={n === v ? 'chip-on' : 'chip-off'}>
                {v} คน
              </button>
            ))}
          </div>
          {s ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                {(['emperor', 'loyalist', 'rebel', 'renegade'] as RoleId[]).map((r) => (
                  <div key={r} className="rounded-xl border border-gold-500/30 p-4 text-center">
                    <p className="text-sm muted">{roleById[r].nameTh}</p>
                    <p className={`mx-auto mt-2 grid h-14 w-14 place-items-center rounded-full font-serif text-2xl font-bold ${roleColor[r]}`}>{s[r]}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-1" aria-hidden>
                {(['emperor', 'loyalist', 'rebel', 'renegade'] as RoleId[]).flatMap((r) => Array.from({ length: s[r] }, (_, i) => <span key={r + i} className={`h-10 w-7 rounded ${roleColor[r]}`} />))}
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm muted"><VerifyBadge status={s.verificationStatus} /> {s.verificationNote}</p>
            </>
          ) : (
            <p className="mt-6 rounded-xl border border-blood-400/50 p-4 text-blood-500">
              กล่องภาษาไทยระบุว่าเล่นได้ 3 คน แต่ยังไม่พบตารางแบ่งบทบาทสำหรับ 3 คนจากแหล่งที่ตรวจสอบได้ — <strong>รอตรวจสอบกับคู่มือจริง</strong>
            </p>
          )}
        </div>
      </Section>

      <div className="flex flex-wrap gap-3">
        <Link to="/roles" className="btn-gold">ต่อไป: บทบาทและเงื่อนไขชนะ <ArrowRight size={18} /></Link>
        <Link to="/beginner" className="btn-ghost">จัดวงสำหรับมือใหม่</Link>
      </div>
    </div>
  )
}
