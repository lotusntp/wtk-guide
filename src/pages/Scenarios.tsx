import { useMemo, useState } from 'react'
import { ArrowRight, FlaskConical, Plus, Minus, Skull, Heart } from 'lucide-react'
import { Hearts, Img, PageHeader, Section } from '../components/ui'
import { scenarios } from '../data/scenarios'
import { roleById } from '../data/roles'
import { generals } from '../data/generals'
import type { RoleId } from '../data/types'
import { evaluate } from '../lib/victory'

const roleCls: Record<RoleId, string> = {
  emperor: 'border-gold-400 text-gold-400', loyalist: 'border-sky-500 text-sky-500', rebel: 'border-blood-400 text-blood-400', renegade: 'border-violet-500 text-violet-400',
}
const imgFor = (name: string) => generals.find((g) => g.nameTh === name || g.aliases.includes(name))?.image ?? 'assets/roles/rebel.svg'

type P = { id: string; name: string; role: RoleId; alive: boolean; hp: number }

export default function Scenarios() {
  const [active, setActive] = useState(scenarios[0].id)
  const [players, setPlayers] = useState<P[]>(scenarios[0].players.map((p) => ({ ...p })))
  const load = (id: string) => {
    const sc = scenarios.find((s) => s.id === id)!
    setActive(id)
    setPlayers(sc.players.map((p) => ({ ...p })))
  }
  const outcome = useMemo(() => evaluate(players), [players])
  const sc = scenarios.find((s) => s.id === active)

  const update = (id: string, f: (p: P) => P) => { setActive('custom'); setPlayers((ps) => ps.map((p) => (p.id === id ? f(p) : p))) }
  const cycleRole = (id: string) => {
    const order: RoleId[] = ['loyalist', 'rebel', 'renegade']
    update(id, (p) => (p.role === 'emperor' ? p : { ...p, role: order[(order.indexOf(p.role) + 1) % order.length] }))
  }
  const addPlayer = () => {
    if (players.length >= 10) return
    setActive('custom')
    const pool = generals.filter((g) => !players.some((p) => p.name === g.nameTh))
    const g = pool[players.length % pool.length]
    setPlayers((ps) => [...ps, { id: `p${Date.now()}`, name: g.nameTh, role: 'rebel', alive: true, hp: g.hp }])
  }
  const removePlayer = () => {
    if (players.length <= 2) return
    setActive('custom')
    setPlayers((ps) => {
      const rev = [...ps].reverse().findIndex((p) => p.role !== 'emperor')
      const idx = rev < 0 ? -1 : ps.length - 1 - rev
      return idx >= 0 ? ps.filter((_, i) => i !== idx) : ps
    })
  }

  return (
    <div>
      <PageHeader title="ตัวอย่างสถานการณ์" subtitle="ระบบจำลองเงื่อนไขการชนะ คลิกเปลี่ยนสถานะ บทบาท และพลังชีวิต แล้วดูผลทันที" icon={<FlaskConical />} />

      <Section title="สถานการณ์สำเร็จรูป">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((s, i) => <button key={s.id} onClick={() => load(s.id)} className={active === s.id ? 'chip-on' : 'chip-off'}>{i + 1}. {s.title}</button>)}
          {active === 'custom' && <span className="chip-on">✏️ กำหนดเอง</span>}
        </div>
        {sc && <p className="mt-3 muted">{sc.description}</p>}
      </Section>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {players.map((p) => (
              <div key={p.id} className={`panel overflow-hidden border-2 ${roleCls[p.role]} ${p.alive ? '' : 'grayscale'}`}>
                <div className="relative">
                  <Img src={imgFor(p.name)} alt={`ภาพประกอบขุนพล ${p.name}`} className={`aspect-[5/6] w-full object-cover ${p.alive ? '' : 'opacity-40'}`} />
                  {!p.alive && <Skull className="absolute inset-0 m-auto h-12 w-12 text-paper-50" aria-hidden />}
                </div>
                <div className="space-y-1 p-2 text-ink-800 dark:text-paper-100">
                  <p className="font-bold">{p.name}</p>
                  <button onClick={() => cycleRole(p.id)} disabled={p.role === 'emperor'} className={`w-full rounded border px-2 py-0.5 text-sm ${roleCls[p.role]} disabled:cursor-default`} title={p.role === 'emperor' ? 'จักรพรรดิเปลี่ยนบทบาทไม่ได้' : 'คลิกเพื่อเปลี่ยนบทบาท'}>
                    {roleById[p.role].nameTh}
                  </button>
                  <div className="flex items-center justify-between">
                    <button aria-label={`ลดพลังชีวิต ${p.name}`} onClick={() => update(p.id, (x) => { const hp = Math.max(0, x.hp - 1); return { ...x, hp, alive: hp > 0 && x.alive } })} className="rounded p-1 hover:bg-gold-500/20"><Minus size={16} /></button>
                    <Hearts n={p.hp} />
                    <button aria-label={`เพิ่มพลังชีวิต ${p.name}`} onClick={() => update(p.id, (x) => ({ ...x, hp: x.hp + 1, alive: true }))} className="rounded p-1 hover:bg-gold-500/20"><Plus size={16} /></button>
                  </div>
                  <button onClick={() => update(p.id, (x) => ({ ...x, alive: !x.alive, hp: x.alive ? 0 : Math.max(1, x.hp) }))} className={`flex w-full items-center justify-center gap-1 rounded px-2 py-1 text-sm font-semibold ${p.alive ? 'bg-emerald-600 text-white' : 'bg-ink-600 text-paper-50'}`}>
                    {p.alive ? <><Heart size={14} /> Alive</> : <><Skull size={14} /> Dead</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={addPlayer} className="btn-ghost" disabled={players.length >= 10}><Plus size={16} /> เพิ่มผู้เล่น</button>
            <button onClick={removePlayer} className="btn-ghost" disabled={players.length <= 2}><Minus size={16} /> ลดผู้เล่น</button>
          </div>
        </div>

        <aside className={`panel order-first h-fit border-2 p-5 lg:order-none lg:sticky lg:top-32 ${outcome.status === 'ended' ? 'border-gold-400' : 'border-sky-500'}`} aria-live="polite">
          <p className="text-sm muted">ผลการคำนวณ</p>
          {outcome.status === 'ended' ? (
            <>
              <p className="font-serif text-2xl font-bold text-gold-500">🏁 เกมจบแล้ว</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="font-semibold">ชนะ:</span>
                {outcome.winners.map((w) => <span key={w} className={`rounded-full border-2 px-3 py-0.5 font-bold ${roleCls[w]}`}>🏆 {roleById[w].nameTh}</span>)}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-semibold">แพ้:</span>
                {outcome.losers.map((w) => <span key={w} className="rounded-full border border-ink-600 px-3 py-0.5 text-sm">{roleById[w].nameTh}</span>)}
              </div>
              <p className="mt-4 flex gap-2 rounded-lg bg-gold-500/10 p-3"><ArrowRight className="shrink-0 text-gold-500" aria-hidden /> {outcome.reason}</p>
            </>
          ) : (
            <>
              <p className="font-serif text-2xl font-bold text-sky-500">⚔️ เกมยังดำเนินต่อ</p>
              <p className="mt-2">{outcome.reason}</p>
              <ul className="mt-3 space-y-2">
                {outcome.needs.map((n) => <li key={n} className="flex gap-2"><ArrowRight className="mt-0.5 shrink-0 text-sky-500" size={18} aria-hidden /> {n}</li>)}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
