import { Gift, Ban, Minus, Info } from 'lucide-react'
import { killerExamples, noKillerCases, rewards, rewardsMeta } from '../data/rules'
import { VerifyBadge } from './ui'

const tone = {
  green: { box: 'border-emerald-500 bg-emerald-500/10', title: 'text-emerald-600 dark:text-emerald-300', Icon: Gift },
  red: { box: 'border-blood-400 bg-blood-400/10', title: 'text-blood-500 dark:text-blood-400', Icon: Ban },
  gray: { box: 'border-ink-600/50 bg-ink-600/10', title: 'text-ink-700 dark:text-paper-200', Icon: Minus },
} as const

/** Kill rewards & penalties, with who counts as the killer. */
export default function Rewards({ compact = false }: { compact?: boolean }) {
  return (
    <div>
      <div className="grid gap-3 md:grid-cols-3">
        {rewards.map((r) => {
          const t = tone[r.tone as keyof typeof tone]
          return (
            <div key={r.title} className={`rounded-2xl border-2 p-4 ${t.box}`}>
              <p className={`flex items-center gap-2 font-bold ${t.title}`}><t.Icon size={18} aria-hidden /> {r.title}</p>
              <p className="mt-1 font-serif text-xl font-bold">{r.who}</p>
              <p className="mt-1 text-[15px]">{r.text}</p>
            </div>
          )
        })}
      </div>
      {!compact && (
        <div className="mt-4 grid gap-4 md:grid-cols-[3fr_2fr]">
          <div className="panel p-4">
            <p className="font-bold">ใครนับเป็น “ผู้กำจัด”?</p>
            <p className="mt-1 text-sm muted">คนที่สร้างความเสียหายครั้งสุดท้ายจนผู้เล่นตาย (หลังไม่มีใครช่วยด้วยเสบียง)</p>
            <table className="mt-3 w-full text-left text-[15px]">
              <tbody className="divide-y divide-gold-500/20">
                {killerExamples.map((e) => (
                  <tr key={e.how}><td className="py-2 pr-3 align-top font-semibold">{e.how}</td><td className="py-2">{e.who}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="panel p-4">
            <p className="font-bold">ไม่มีใครได้รางวัล ถ้า…</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">{noKillerCases.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="mt-3 flex gap-2 text-sm muted"><Info size={16} className="mt-0.5 shrink-0" aria-hidden />ในโต๊ะจำลอง GM เลือกได้ว่าใครเป็นผู้กำจัดตอนกด “เสียชีวิต”</p>
          </div>
        </div>
      )}
      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm muted"><VerifyBadge status={rewardsMeta.verificationStatus} /> {rewardsMeta.note}</p>
    </div>
  )
}
