import { Link } from 'react-router-dom'
import { BookOpenCheck, Crown, Search, ScrollText, Swords, Users, Eye } from 'lucide-react'
import { Img } from '../components/ui'
import { roles } from '../data/roles'
import { cardPhoto } from '../data/cardMedia'
import { CardPhoto } from '../components/CardMedia'
import { navItems } from '../components/nav'

const roleRing: Record<string, string> = {
  gold: 'ring-gold-400', blue: 'ring-sky-500', red: 'ring-blood-400', purple: 'ring-violet-500',
}

export default function Home() {
  return (
    <div>
      <section className="relative -mx-4 -mt-6 overflow-hidden md:-mt-10 md:rounded-b-3xl">
        <Img
          src="assets/illustrations/hero.webp"
          fallback="assets/illustrations/scroll.svg"
          alt="ภาพวาดสนามรบยุคสามก๊กยามโพล้เพล้ ขุนพลบนหลังม้าถือทวนและธงศึกบนเนินเขา"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/80 to-ink-900/20" />
        <div className="relative px-6 py-16 md:px-12 md:py-28">
          <p className="mb-3 inline-block rounded-full border border-gold-400/60 px-3 py-1 text-sm text-gold-300">WTK: War of the Three Kingdoms · Standard Edition ภาษาไทย</p>
          <h1 className="max-w-xl font-serif text-3xl font-bold leading-tight text-paper-50 md:text-5xl">
            ยุทธพิชัยสามก๊ก <span className="text-gold-300">—</span>
            <br />
            <span className="text-2xl font-semibold text-gold-300 md:text-3xl">เรียนรู้กติกา เข้าใจทุกบทบาท พร้อมเข้าสู่สนามรบ</span>
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/setup" className="btn-gold"><Swords size={18} /> เริ่มเรียนรู้วิธีเล่น</Link>
            <Link to="/roles" className="btn border border-paper-100/50 text-paper-50 hover:bg-white/10"><Eye size={18} /> ดูบทบาทของฉัน</Link>
            <Link to="/generals" className="btn border border-paper-100/50 text-paper-50 hover:bg-white/10"><Search size={18} /> ค้นหาขุนพล</Link>
            <Link to="/quick" className="btn border border-paper-100/50 text-paper-50 hover:bg-white/10"><ScrollText size={18} /> เปิดคู่มือฉบับย่อ</Link>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { Icon: Users, t: '3–10 คน', d: 'เกมซ่อนบทบาท ทุกคนได้บทบาทลับ มีเพียงจักรพรรดิที่เปิดเผย' },
          { Icon: Crown, t: '4 บทบาท', d: 'จักรพรรดิ ผู้ภักดี กบฏ ผู้ทรยศ — แต่ละฝ่ายมีเงื่อนไขชนะต่างกัน' },
          { Icon: BookOpenCheck, t: '27 ขุนพล', d: 'ทุกขุนพลมีทักษะเฉพาะ จาก วุยก๊ก จ๊กก๊ก ง่อก๊ก และขุนพลอิสระ' },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="panel p-5">
            <Icon className="text-blood-500" aria-hidden />
            <p className="mt-2 font-serif text-xl font-bold text-gold-600 dark:text-gold-300">{t}</p>
            <p className="muted">{d}</p>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="h-title mb-2">ใครคือมิตร ใครคือศัตรู?</h2>
        <p className="mb-6 max-w-3xl muted">
          ผู้เล่นแต่ละคนจะได้การ์ดบทบาทลับ ต้องอ่านเกมจากการกระทำของคนอื่นว่าใครอยู่ฝ่ายเดียวกัน แล้วใช้การ์ดพิชัยยุทธกับทักษะขุนพลเพื่อพาฝ่ายตัวเองไปสู่ชัยชนะ
        </p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {roles.map((r) => {
            const photo = cardPhoto('roles', r.id)
            return (
              <Link key={r.id} to="/roles" className={`panel overflow-hidden ring-2 ${roleRing[r.color]} ring-offset-0`}>
                {photo && <CardPhoto src={photo} name={r.nameTh} className="aspect-[127/176] w-full p-2" />}
                <div className="p-3">
                  <p className="font-serif text-lg font-bold">{r.nameTh}</p>
                  <p className="text-sm muted">{r.goal}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="h-title mb-4">เลือกบทเรียน</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {navItems.slice(1).map((n, i) => (
            <Link key={n.to} to={n.to} className="panel flex items-center gap-3 p-4 hover:border-gold-400">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blood-500 font-bold text-paper-50">{i + 1}</span>
              <span className="font-semibold">{n.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
