import { Link } from 'react-router-dom'
import { BookMarked, ExternalLink } from 'lucide-react'
import { PageHeader, Section, VerifyBadge } from '../components/ui'
import { sources } from '../data/sources'
import { generals } from '../data/generals'
import { cards } from '../data/cards'

export default function Sources() {
  const pendingG = generals.filter((g) => g.verificationStatus === 'pending' || g.skills.some((s) => !s.nameVerified))
  const pendingC = cards.filter((c) => c.verificationStatus === 'pending')
  return (
    <div>
      <PageHeader title="แหล่งอ้างอิงและสถานะการตรวจสอบ" subtitle="เว็บไซต์นี้ให้ความสำคัญกับความถูกต้องมากกว่าความครบถ้วน ข้อมูลที่ยังไม่ยืนยันจะติดป้ายไว้เสมอ" icon={<BookMarked />} />
      <Section title="แหล่งอ้างอิง">
        <ul className="space-y-3">
          {Object.values(sources).map((s) => (
            <li key={s.id} className="panel p-4">
              <p className="font-bold">{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline hover:text-gold-500">{s.title} <ExternalLink size={14} /></a> : s.title}</p>
              <p className="text-sm muted">{s.kind}</p>
              <p className="mt-1 text-[15px]">ใช้ยืนยัน: {s.covers}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="ความหมายของป้ายสถานะ">
        <div className="flex flex-wrap gap-3">
          <span className="flex items-center gap-2"><VerifyBadge status="verified" /> เทียบกับหน้าการ์ด/คู่มือไทยแล้ว</span>
          <span className="flex items-center gap-2"><VerifyBadge status="partial" /> ชื่อหรือกติกายืนยันจากผู้แปล แต่ยังไม่ได้เทียบตัวอักษรบนการ์ด</span>
          <span className="flex items-center gap-2"><VerifyBadge status="pending" /> ยังไม่มีแหล่งไทยยืนยัน</span>
        </div>
        <p className="mt-3 text-sm muted">ไม่ได้ใช้กติกาจาก WTK Kingdom Wars หรือภาคเสริม Return of the Legends</p>
      </Section>
      <Section title={`ขุนพลที่ยังมีรายการรอตรวจสอบ (${pendingG.length})`}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pendingG.map((g) => <li key={g.id} className="panel p-3 text-[15px]"><strong>{g.nameTh}</strong> — {g.verificationNote}{g.skills.some((s) => !s.nameVerified) && ` · ทักษะที่ต้องตรวจชื่อ: ${g.skills.filter((s) => !s.nameVerified).map((s) => s.nameTh || s.nameEn).join(', ')}`}</li>)}
        </ul>
      </Section>
      <Section title={`การ์ดที่รอตรวจสอบ (${pendingC.length})`}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pendingC.map((c) => <li key={c.id} className="panel p-3 text-[15px]"><strong>{c.nameTh ?? c.nameEn}</strong> — {c.verificationNote}</li>)}
        </ul>
      </Section>
      <Link to="/" className="btn-ghost">กลับหน้าแรก</Link>
    </div>
  )
}
