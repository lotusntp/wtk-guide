import { Printer, ScrollText } from 'lucide-react'
import { PageHeader } from '../components/ui'
import { commonAbilities, distanceRules, judgmentText, rewards, turnPhases } from '../data/rules'

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4">
      <h2 className="mb-2 font-serif text-lg font-bold text-blood-500 dark:text-blood-400">{title}</h2>
      <div className="text-[15px] leading-relaxed">{children}</div>
    </section>
  )
}

export default function Quick() {
  return (
    <div>
      <div className="no-print">
        <PageHeader title="สรุปกติกาฉบับย่อ" subtitle="เปิดดูระหว่างเล่นจริง หรือพิมพ์เป็นกระดาษ A4" icon={<ScrollText />} />
        <button onClick={() => window.print()} className="btn-gold mb-6"><Printer size={18} /> พิมพ์ / บันทึกเป็น PDF</button>
      </div>
      <h1 className="mb-3 hidden text-xl font-bold print:block">ยุทธพิชัยสามก๊ก (WTK) — สรุปกติกาฉบับย่อ</h1>
      <div className="print-grid grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box title="1. ลำดับการเล่น">
          <ol className="list-decimal pl-5">{turnPhases.map((p) => <li key={p.id}><strong>{p.name}</strong></li>)}</ol>
        </Box>
        <Box title="2. เงื่อนไขการชนะ">
          <ul className="list-disc pl-5">
            <li><strong>จักรพรรดิ + ผู้ภักดี:</strong> กบฏและผู้ทรยศตายหมด</li>
            <li><strong>กบฏ:</strong> จักรพรรดิตาย (กบฏที่ตายแล้วก็ชนะ)</li>
            <li><strong>ผู้ทรยศ:</strong> รอดคนเดียว โดยจักรพรรดิตายเป็นคนสุดท้าย</li>
          </ul>
        </Box>
        <Box title="3. โจมตีและหลบ">
          <ul className="list-disc pl-5">
            <li>โจมตีได้ 1 ครั้ง/เทิร์น เป้าหมายต้องอยู่ในระยะ</li>
            <li>โดนโจมตี → ลงหลบ ไม่งั้นเสีย 1</li>
            <li>ท้าสู้/คนเถื่อนบุกรุก → ตอบด้วยโจมตี</li>
            <li>เกาทัณฑ์พันดอก → ตอบด้วยหลบ</li>
          </ul>
        </Box>
        <Box title="4. ระยะโจมตี">
          <ul className="list-disc pl-5">{distanceRules.slice(0, 4).map((r) => <li key={r}>{r}</li>)}</ul>
        </Box>
        <Box title="5. จั่วและทิ้งการ์ด">
          <ul className="list-disc pl-5">
            <li>เริ่มเกม: คนละ 4 ใบ</li>
            <li>ช่วงจั่ว: 2 ใบ</li>
            <li>ช่วงทิ้ง: เหลือไม่เกินพลังชีวิตปัจจุบัน</li>
          </ul>
        </Box>
        <Box title="6. การเสียชีวิต">
          <p>พลังชีวิต ≤ 0 = ใกล้ตาย → ใครก็ได้ใช้เสบียงช่วย ถ้าไม่มีใครช่วย = ตาย เปิดบทบาท ทิ้งการ์ดทั้งหมด ตรวจเงื่อนไขชนะ</p>
        </Box>
        <Box title="7. รางวัลและบทลงโทษ">
          <ul className="list-disc pl-5">{rewards.map((r) => <li key={r.title}><strong>{r.title}:</strong> {r.who}</li>)}<li>ผู้กำจัด = คนที่สร้างความเสียหายครั้งสุดท้าย · ตายจากฟ้าลงโทษ/ลดเลือดเอง = ไม่มีใครได้</li></ul>
        </Box>
        <Box title="8. การตัดสิน"><p>{judgmentText}</p></Box>
        <Box title="9. ความสามารถที่เจอบ่อย">
          <ul className="list-disc pl-5">{commonAbilities.map((a) => <li key={a.name}><strong>{a.name}:</strong> {a.text}</li>)}</ul>
        </Box>
      </div>
      <p className="mt-4 text-xs muted">สรุปจากกติกามาตรฐานและคลิปของผู้แปล บางรายการยังรอเทียบกับคู่มือภาษาไทย ดูหน้า “แหล่งอ้างอิง”</p>
    </div>
  )
}
