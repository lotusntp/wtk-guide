import { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { PageHeader, VerifyBadge } from '../components/ui'
import { faq } from '../data/faq'

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div>
      <PageHeader title="คำถามที่พบบ่อย" subtitle="คำตอบสั้น ๆ พร้อมตัวอย่าง" icon={<HelpCircle />} />
      <div className="mx-auto max-w-3xl space-y-3">
        {faq.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={f.q} className="panel overflow-hidden">
              <button onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-left font-semibold" aria-expanded={isOpen} aria-controls={`faq-${i}`}>
                <span>{f.q}</span>
                <ChevronDown className={`shrink-0 text-gold-500 transition ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              {isOpen && (
                <div id={`faq-${i}`} className="border-t border-gold-500/20 p-4">
                  <p>{f.a}</p>
                  {f.example && <p className="mt-2 rounded-lg bg-gold-500/10 p-3 text-[15px]"><strong>ตัวอย่าง:</strong> {f.example}</p>}
                  <div className="mt-3"><VerifyBadge status={f.verificationStatus} note={f.verificationNote} /></div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
