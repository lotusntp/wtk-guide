import { Link } from 'react-router-dom'
import { Crown, ArrowDown } from 'lucide-react'
import { CardPhoto, PublisherCardPhoto } from '../components/CardMedia'
import { PageHeader, Section, VerifyBadge } from '../components/ui'
import { cardPhoto } from '../data/cardMedia'
import { roles } from '../data/roles'
import Rewards from '../components/Rewards'

const tone: Record<string, { border: string; text: string; bg: string }> = {
  gold: { border: 'border-gold-400', text: 'text-gold-500', bg: 'bg-gold-400/15' },
  blue: { border: 'border-sky-500', text: 'text-sky-500', bg: 'bg-sky-500/10' },
  red: { border: 'border-blood-400', text: 'text-blood-400', bg: 'bg-blood-400/10' },
  purple: { border: 'border-violet-500', text: 'text-violet-400', bg: 'bg-violet-500/10' },
}

function Node({ children, cls = '' }: { children: React.ReactNode; cls?: string }) {
  return <div className={`rounded-xl border-2 px-4 py-3 text-center text-[15px] font-semibold ${cls}`}>{children}</div>
}

export default function Roles() {
  return (
    <div>
      <PageHeader title="บทบาทและเงื่อนไขชนะ" subtitle="แต่ละบทบาทมีเป้าหมายต่างกัน รู้จักให้ดีก่อนลงสนาม" icon={<Crown />} />
      <PublisherCardPhoto collection="roles" />

      <div className="grid gap-6 md:grid-cols-2">
        {roles.map((r) => {
          const t = tone[r.color]
          const photo = cardPhoto('roles', r.id)
          return (
            <article key={r.id} className={`panel overflow-hidden border-2 ${t.border}`}>
              <div className={photo ? 'grid items-start sm:grid-cols-[180px_1fr]' : undefined}>
                {photo && <CardPhoto src={photo} name={r.nameTh} className="mx-auto max-h-72 w-full p-3" />}
                <div className="p-5">
                  <p className={`text-sm font-semibold ${t.text}`}>{r.nameEn}</p>
                  <h2 className="font-serif text-2xl font-bold">{r.nameTh}</h2>
                  <p className="text-sm italic muted">{r.tagline}</p>
                  <p className={`mt-3 rounded-lg px-3 py-2 font-semibold ${t.bg}`}>🎯 {r.goal}</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">
                    {r.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  <div className="mt-3"><VerifyBadge status={r.verificationStatus} note={r.verificationNote} /></div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <Section title="รางวัลและบทลงโทษเมื่อกำจัดผู้เล่น" className="mt-12">
        <Rewards />
      </Section>

      <Section title="Flowchart: เกมจบเมื่อไหร่?">
        <div className="panel mx-auto max-w-3xl p-5">
          <Node cls="border-gold-500">มีผู้เล่นเสียชีวิต → ตรวจเงื่อนไข</Node>
          <ArrowDown className="mx-auto my-2 text-gold-500" aria-hidden />
          <Node cls="border-gold-500">จักรพรรดิเสียชีวิตหรือไม่?</Node>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-center font-bold text-blood-400">ใช่</p>
              <ArrowDown className="mx-auto my-1 text-blood-400" aria-hidden />
              <Node cls="border-violet-500">ผู้รอดเหลือ “ผู้ทรยศ” คนเดียวใช่ไหม?</Node>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div><p className="text-center text-sm">ใช่</p><Node cls="border-violet-500 bg-violet-500/15">🏆 ผู้ทรยศชนะ</Node></div>
                <div><p className="text-center text-sm">ไม่</p><Node cls="border-blood-400 bg-blood-400/15">🏆 กบฏชนะ</Node></div>
              </div>
            </div>
            <div>
              <p className="text-center font-bold text-sky-500">ไม่</p>
              <ArrowDown className="mx-auto my-1 text-sky-500" aria-hidden />
              <Node cls="border-sky-500">กบฏและผู้ทรยศตายหมดหรือยัง?</Node>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div><p className="text-center text-sm">ใช่</p><Node cls="border-gold-400 bg-gold-400/15">🏆 จักรพรรดิ + ผู้ภักดีชนะ</Node></div>
                <div><p className="text-center text-sm">ไม่</p><Node cls="border-ink-600">⚔️ เล่นต่อ</Node></div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="เปรียบเทียบเป้าหมาย">
        <div className="overflow-x-auto">
          <table className="panel w-full min-w-[560px] text-left text-[15px]">
            <thead className="bg-gold-500/15">
              <tr><th className="p-3">บทบาท</th><th className="p-3">ต้องการให้ใครตาย</th><th className="p-3">ต้องรอดถึงจบไหม</th><th className="p-3">ความยาก</th></tr>
            </thead>
            <tbody className="divide-y divide-gold-500/20">
              <tr><td className="p-3 font-bold text-gold-500">จักรพรรดิ</td><td className="p-3">กบฏ + ผู้ทรยศ</td><td className="p-3">ต้องรอด</td><td className="p-3">★★★</td></tr>
              <tr><td className="p-3 font-bold text-sky-500">ผู้ภักดี</td><td className="p-3">กบฏ + ผู้ทรยศ</td><td className="p-3">ไม่จำเป็น (จักรพรรดิต้องรอด)</td><td className="p-3">★★</td></tr>
              <tr><td className="p-3 font-bold text-blood-400">กบฏ</td><td className="p-3">จักรพรรดิ</td><td className="p-3">ไม่จำเป็น</td><td className="p-3">★★</td></tr>
              <tr><td className="p-3 font-bold text-violet-400">ผู้ทรยศ</td><td className="p-3">ทุกคน (จักรพรรดิเป็นคนสุดท้าย)</td><td className="p-3">ต้องรอดคนเดียว</td><td className="p-3">★★★★★</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm muted">* ระดับความยากเป็นความเห็นของผู้จัดทำเว็บไซต์</p>
      </Section>

      <div className="flex flex-wrap gap-3">
        <Link to="/scenarios" className="btn-gold">ลองจำลองสถานการณ์</Link>
        <Link to="/turn" className="btn-ghost">ต่อไป: ลำดับการเล่น</Link>
      </div>
    </div>
  )
}
