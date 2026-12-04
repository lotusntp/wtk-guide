import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Crown, LayoutGrid, Eye, EyeOff, FlaskConical, Hand, Minus, Plus, RotateCcw, Shield, Skull, Sword, Trash2, UserPlus, Wand2 } from 'lucide-react'
import { PageHeader } from '../components/ui'
import { scenarios } from '../data/scenarios'
import { roleById } from '../data/roles'
import { factionById, factions, generals } from '../data/generals'
import { cards } from '../data/cards'
import { setupFor } from '../data/playerSetup'
import type { RoleId } from '../data/types'
import { evaluate, killConsequence } from '../lib/victory'
import { nextAlive, reachFrom, type Reach, type Seat } from '../lib/table'
import { storage } from '../lib/asset'
import { cardPhoto, suppliedCardNames } from '../data/cardMedia'

const genById = Object.fromEntries(generals.map((g) => [g.id, g]))
const BLANK = { ...generals[0], id: '', nameTh: 'ยังไม่เลือกขุนพล', nameEn: '', hp: 0, image: 'assets/illustrations/seat.svg' }
const gOf = (id: string) => genById[id] ?? BLANK
const roleLabel = (r: RoleId | null) => (r ? roleById[r].nameTh : 'ยังไม่กำหนด')
/** ขุนพลจักรพรรดิ 3 ตัวที่จักรพรรดิเลือกได้เสมอ (อีก 2 ตัวมาจากการสุ่มในวง) */
const LORD_GENERALS = ['caocao', 'liubei', 'sunquan']
/** The supplied card photo when there is one, else the SVG emblem. */
const portrait = (id: string) => (id && cardPhoto('generals', id)) || gOf(id).image
const thName = (c: { id: string; nameTh: string | null; nameEn: string }) => c.nameTh ?? suppliedCardNames[c.id] ?? c.nameEn
const weapons = cards.filter((c) => c.category === 'weapon')
const armors = cards.filter((c) => c.category === 'armor')
const armorName = (id: string | null | undefined) => { const a = armors.find((x) => x.id === id); return a ? thName(a) : null }
const weaponRange = (id: string | null) => weapons.find((w) => w.id === id)?.range ?? 1
const weaponName = (id: string | null) => {
  const w = weapons.find((x) => x.id === id)
  return w ? `${thName(w)} (ระยะ ${w.range})` : 'ไม่มีอาวุธ (ระยะ 1)'
}

const roleStyle: Record<RoleId, { ring: string; chip: string; glow: string }> = {
  emperor: { ring: '#e3c88a', chip: 'bg-gold-400 text-ink-900', glow: 'rgba(227,200,138,.55)' },
  loyalist: { ring: '#5b9bd5', chip: 'bg-sky-600 text-white', glow: 'rgba(91,155,213,.5)' },
  rebel: { ring: '#d0644a', chip: 'bg-blood-500 text-white', glow: 'rgba(208,100,74,.5)' },
  renegade: { ring: '#a98bd0', chip: 'bg-violet-600 text-white', glow: 'rgba(169,139,208,.5)' },
}
const HIDDEN = { ring: '#8f6f33', chip: 'bg-ink-600 text-paper-100', glow: 'rgba(184,146,74,.35)' }

const KEY = 'wtk-table-v1'
type Mode = 'gm' | 'player'
interface TableState { seats: Seat[]; turnId: string; mode: Mode; label: string }

const nameToId = (name: string) => generals.find((g) => g.nameTh === name || g.aliases.includes(name))?.id ?? generals[0].id
const fromScenario = (i: number): TableState => {
  const sc = scenarios[i]
  const seats: Seat[] = sc.players.map((p) => {
    const g = gOf(nameToId(p.name))
    const maxHp = g.hp + (p.role === 'emperor' ? 1 : 0)
    return { id: p.id, generalId: g.id, role: p.role, alive: p.alive, hp: p.alive ? Math.max(1, p.hp) : 0, maxHp, weapon: null, armor: null, playerName: '', plusHorse: false, minusHorse: false }
  })
  return { seats, turnId: seats.find((s) => s.alive)!.id, mode: 'gm', label: sc.title }
}

const blankTable = (n: number): TableState => {
  const seats: Seat[] = Array.from({ length: n }, (_, i) => ({
    id: `b${Date.now()}-${i}`, playerName: '', generalId: '', role: i === 0 ? 'emperor' : null,
    alive: true, hp: 0, maxHp: 0, weapon: null, armor: null, plusHorse: false, minusHorse: false,
  }))
  return { seats, turnId: seats[0].id, mode: 'gm', label: `โต๊ะเปล่า ${n} คน` }
}

/* ───────────────────────── Seat token ───────────────────────── */
function SeatToken({ seat, x, y, size, selected, isTurn, reach, dimmed, showRole, onClick }: {
  seat: Seat; x: number; y: number; size: number; selected: boolean; isTurn: boolean; reach?: Reach; dimmed: boolean; showRole: boolean; onClick: () => void
}) {
  const g = gOf(seat.generalId)
  const st = showRole && seat.role ? roleStyle[seat.role] : HIDDEN
  const ring = reach?.canAttack ? '#4ade80' : reach?.canSteal ? '#60a5fa' : st.ring
  const shadow = selected
    ? `0 0 0 3px #faf6ee, 0 0 28px 6px ${st.glow}`
    : reach?.canAttack ? '0 0 22px 4px rgba(74,222,128,.55)' : reach?.canSteal ? '0 0 18px 3px rgba(96,165,250,.5)' : `0 0 14px ${st.glow}`
  return (
    <button
      onClick={onClick}
      aria-label={`${seat.playerName ? `${seat.playerName} ` : ''}${g.nameTh}${showRole ? ` ${roleLabel(seat.role)}` : ''} พลังชีวิต ${seat.hp}${seat.alive ? '' : ' เสียชีวิตแล้ว'}`}
      aria-pressed={selected}
      className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-300 focus:outline-none"
      style={{ left: `${x}%`, top: `${y}%`, width: size * 1.5, opacity: dimmed ? 0.35 : 1, zIndex: selected ? 20 : 10 }}
    >
      <span className="relative block transition-transform duration-300 group-hover:scale-105" style={{ width: size, height: size, transform: selected ? 'scale(1.12)' : undefined }}>
        <span className="absolute inset-0 overflow-hidden rounded-full border-[3px] bg-ink-800" style={{ borderColor: ring, boxShadow: shadow }}>
          <img src={portrait(g.id)} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover ${seat.alive ? '' : 'grayscale'}`} style={{ objectPosition: '50% 22%', transform: 'scale(1.55)', transformOrigin: '50% 30%' }} />
        </span>
        {!seat.alive && <span className="absolute inset-0 grid place-items-center rounded-full bg-black/55"><Skull className="text-paper-100" style={{ width: size * 0.42, height: size * 0.42 }} /></span>}
        {seat.role === 'emperor' && showRole && <Crown className="absolute -top-3 left-1/2 -translate-x-1/2 fill-gold-400 text-gold-300 drop-shadow" style={{ width: size * 0.36, height: size * 0.36 }} />}
        {isTurn && seat.alive && <span className="absolute -left-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-blood-500 text-paper-50 shadow-lg ring-2 ring-paper-50" title="เทิร์นปัจจุบัน"><Sword size={13} /></span>}
        {reach && (reach.canAttack || reach.canSteal) && (
          <span className={`absolute -right-2 -top-1 rounded-full px-1.5 text-[11px] font-bold shadow ${reach.canAttack ? 'bg-emerald-500 text-ink-900' : 'bg-sky-500 text-white'}`}>{reach.dist}</span>
        )}
        {(seat.weapon || seat.armor || seat.plusHorse || seat.minusHorse) && seat.alive && (
          <span className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
            {seat.weapon && <span className="rounded bg-ink-900/90 px-1 text-[10px] font-bold text-gold-300 ring-1 ring-gold-500/60">⚔{weaponRange(seat.weapon)}</span>}
            {seat.armor && <span className="rounded bg-ink-900/90 px-1 text-[10px] font-bold text-paper-100 ring-1 ring-paper-100/50" title={armorName(seat.armor) ?? ''}>🛡</span>}
            {seat.minusHorse && <span className="rounded bg-ink-900/90 px-1 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/60">🐎−1</span>}
            {seat.plusHorse && <span className="rounded bg-ink-900/90 px-1 text-[10px] font-bold text-sky-300 ring-1 ring-sky-500/60">🐎+1</span>}
          </span>
        )}
      </span>
      {seat.playerName && <span className="mt-1.5 max-w-full truncate rounded-t-md bg-gold-500 px-1.5 text-[11px] font-bold leading-4 text-ink-900 sm:text-[12px]">{seat.playerName}</span>}
      <span className={`${seat.playerName ? '' : 'mt-1.5 '}max-w-full truncate rounded-md bg-ink-900/85 px-1.5 text-[12px] font-bold leading-5 text-paper-50 sm:text-[13px]`}>{g.nameTh}</span>
      <span className={`mt-0.5 rounded px-1.5 text-[10px] leading-4 sm:text-[11px] ${st.chip}`}>{showRole ? roleLabel(seat.role) : '???'}</span>
      {seat.alive && (
        <span className="mt-0.5 flex gap-px text-[9px] leading-none sm:text-[10px]" aria-hidden>
          {Array.from({ length: Math.max(seat.maxHp, seat.hp) }, (_, i) => <span key={i} className={i < seat.hp ? 'text-blood-400' : 'text-paper-100/25'}>●</span>)}
        </span>
      )}
    </button>
  )
}

/* ───────────────────────── Page ───────────────────────── */
export default function Scenarios() {
  const [state, setState] = useState<TableState>(() => {
    const t = storage.get(KEY, fromScenario(0))
    return { ...t, seats: t.seats.map((x) => ({ playerName: '', armor: null, ...x })) }
  })
  const [selected, setSelected] = useState<string | null>(null)
  const [event, setEvent] = useState<string | null>(null)
  const [newCount, setNewCount] = useState(6)
  const [wide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024)
  const { seats, turnId, mode, label } = state
  useEffect(() => { storage.set(KEY, state) }, [state])

  const gm = mode === 'gm'
  const sel = seats.find((s) => s.id === selected) ?? null
  const reach = useMemo(() => (sel ? reachFrom(seats, sel.id, weaponRange) : []), [seats, sel])
  const reachById = Object.fromEntries(reach.map((r) => [r.targetId, r]))
    const missing = seats.filter((s) => !s.generalId || !s.role).length
  const emperors = seats.filter((s) => s.role === 'emperor').length
  const outcome0 = useMemo(() => evaluate(seats.map((s) => ({ id: s.id, name: gOf(s.generalId).nameTh, role: (s.role ?? 'rebel'), alive: s.alive }))), [seats])
  const ready = missing === 0 && emperors === 1
  const outcome: ReturnType<typeof evaluate> = ready ? outcome0 : {
    status: 'ongoing',
    reason: 'ยังตั้งค่าโต๊ะไม่ครบ',
    needs: [
      ...(missing ? [`ยังมี ${missing} ที่นั่งที่ยังไม่เลือกขุนพลหรือบทบาท`] : []),
      ...(emperors !== 1 ? [`ต้องมีจักรพรรดิ 1 คน (ตอนนี้ ${emperors})`] : []),
    ],
  }
  const showRole = (s: Seat) => gm || s.role === 'emperor' || !s.alive || outcome.status === 'ended'

  const n = seats.length
  const size = n <= 5 ? 76 : n <= 7 ? 66 : n <= 8 ? 58 : 50
  const R = n <= 5 ? 36 : 38
  const pos = (i: number) => {
    const a = (i / n) * Math.PI * 2
    return { x: 50 + R * Math.sin(a), y: 50 - R * Math.cos(a) }
  }

  const set = (f: (s: TableState) => TableState) => setState((s) => f(s))
  const patch = (id: string, f: (s: Seat) => Seat) => set((t) => ({ ...t, label: 'กำหนดเอง', seats: t.seats.map((s) => (s.id === id ? f(s) : s)) }))
  const toggleAlive = (s: Seat) => {
    const killer = seats.find((x) => x.id === turnId)
    if (s.alive) {
      const by = killer && killer.id !== s.id && killer.alive ? killer : null
      setEvent(`${gOf(s.generalId).nameTh} (${roleLabel(s.role)}) เสียชีวิต${by ? ` · ผู้กำจัด: ${gOf(by.generalId).nameTh} ผู้เล่นในเทิร์น` : ''} → ${s.role ? killConsequence(by?.role ?? null, s.role) : "ยังไม่ได้กำหนดบทบาท จึงคิดรางวัลไม่ได้"}`)
      patch(s.id, (x) => ({ ...x, alive: false, hp: 0 }))
    } else {
      setEvent(null)
      patch(s.id, (x) => ({ ...x, alive: true, hp: Math.max(1, x.hp) }))
    }
  }
  const changeHp = (s: Seat, d: number) => {
    const hp = s.hp + d
    if (hp <= 0 && s.alive) { toggleAlive(s); return }
    patch(s.id, (x) => ({ ...x, hp: Math.min(Math.max(hp, 0), x.maxHp), alive: hp > 0 ? true : x.alive }))
  }
  const move = (s: Seat, dir: -1 | 1) => set((t) => {
    const i = t.seats.findIndex((x) => x.id === s.id)
    const j = (i + dir + t.seats.length) % t.seats.length
    const arr = [...t.seats];[arr[i], arr[j]] = [arr[j], arr[i]]
    return { ...t, label: 'กำหนดเอง', seats: arr }
  })
  const remove = (s: Seat) => { if (s.role === 'emperor' || n <= 2) return; setSelected(null); set((t) => ({ ...t, label: 'กำหนดเอง', seats: t.seats.filter((x) => x.id !== s.id), turnId: t.turnId === s.id ? nextAlive(t.seats, s.id) : t.turnId })) }
  const add = () => {
    if (n >= 10) return
    const g = generals.find((x) => !seats.some((s) => s.generalId === x.id)) ?? generals[0]
    const seat: Seat = { id: `x${Date.now()}`, generalId: g.id, role: 'rebel', alive: true, hp: g.hp, maxHp: g.hp, weapon: null, armor: null, playerName: '', plusHorse: false, minusHorse: false }
    set((t) => ({ ...t, label: 'กำหนดเอง', seats: [...t.seats, seat] }))
    setSelected(seat.id)
  }
  const load = (t: TableState) => { setState({ ...t, mode }); setSelected(null); setEvent(null) }

  const lines = sel && sel.alive ? reach.filter((r) => r.canAttack || r.canSteal) : []
  const iOf = (id: string) => seats.findIndex((s) => s.id === id)
  const seatName = (id: string) => {
    const i = iOf(id); const x = seats[i]
    const g = x.generalId ? gOf(x.generalId).nameTh : ''
    return x.playerName ? (g ? `${x.playerName} (${g})` : x.playerName) : g || `ที่นั่ง ${i + 1}`
  }

  return (
    <div>
      <PageHeader title="โต๊ะจำลองสถานการณ์" subtitle="จัดโต๊ะให้เหมือนเกมจริง แตะที่ผู้เล่นเพื่อดูว่าเขาโจมตีถึงใครบ้าง และระบบจะบอกทันทีว่าเกมจบหรือยัง ใครชนะ" icon={<FlaskConical />} />

      {/* toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-gold-500/50 p-1" role="radiogroup" aria-label="โหมด">
          <button role="radio" aria-checked={gm} onClick={() => set((t) => ({ ...t, mode: 'gm' }))} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${gm ? 'bg-gold-500 text-ink-900' : ''}`}><Wand2 size={16} /> Game Master</button>
          <button role="radio" aria-checked={!gm} onClick={() => set((t) => ({ ...t, mode: 'player' }))} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${!gm ? 'bg-gold-500 text-ink-900' : ''}`}>{gm ? <Eye size={16} /> : <EyeOff size={16} />} มุมมองผู้เล่น</button>
        </div>
        <span className="text-sm muted">{gm ? 'เห็นบทบาททุกคน แก้ไขได้' : 'ซ่อนบทบาท เห็นเฉพาะจักรพรรดิและคนที่ตายแล้ว'}</span>
      </div>

      <details className="panel mb-5 p-3" open={gm && wide}>
        <summary className="cursor-pointer font-semibold text-gold-600 dark:text-gold-300">โหลดสถานการณ์ / จัดโต๊ะใหม่ <span className="text-sm font-normal muted">· ตอนนี้: {label}</span></summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {scenarios.map((s, i) => <button key={s.id} onClick={() => load(fromScenario(i))} className={label === s.title ? 'chip-on' : 'chip-off'}>{i + 1}. {s.title}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gold-500/20 pt-3">
          <span className="text-sm">จัดโต๊ะเปล่าสำหรับวงจริง:</span>
          {[4, 5, 6, 7, 8, 9, 10].map((v) => <button key={v} onClick={() => setNewCount(v)} className={newCount === v ? 'chip-on' : 'chip-off'}>{v} คน</button>)}
          <button onClick={() => { load(blankTable(newCount)); setSelected(null) }} className="btn-gold py-1.5"><LayoutGrid size={16} /> สร้างโต๊ะเปล่า</button>
          <p className="w-full text-xs muted">ให้คนในวงสุ่มแจกบทบาทและขุนพลกันเองตามกติกา แล้ว GM แตะทีละที่นั่งเพื่อกรอกชื่อผู้เล่น ขุนพล และบทบาทตามจริง ที่นั่งแรกตั้งเป็นจักรพรรดิไว้ให้</p>
        </div>
      </details>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ── table ── */}
        <div>
          <div className="relative mx-auto aspect-square w-full max-w-[680px] select-none">
            {/* table surface */}
            <div className="absolute inset-[17%] rounded-full shadow-[0_0_60px_rgba(0,0,0,.6),inset_0_0_40px_rgba(0,0,0,.55)]" style={{ background: 'radial-gradient(circle at 40% 35%, #5a3a24 0%, #3b2517 55%, #24160d 100%)' }}>
              <div className="absolute inset-[5%] rounded-full border-2 border-gold-500/40" />
              <div className="absolute inset-[12%] rounded-full border border-dashed border-gold-500/20" />
              <div className="absolute inset-0 grid place-items-center p-[16%] text-center">
                <div>
                  <p className="font-serif text-[11px] tracking-widest text-gold-400/70 sm:text-sm">ยุทธพิชัยสามก๊ก</p>
                  {outcome.status === 'ended' ? (
                    <>
                      <p className="mt-1 font-serif text-lg font-bold text-gold-300 sm:text-2xl">🏆 {outcome.winners.map((w) => roleById[w].nameTh).join(' + ')} ชนะ</p>
                      <p className="mt-1 text-[11px] text-paper-100/70 sm:text-xs">เกมจบแล้ว</p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-[11px] text-paper-100/70 sm:text-xs">เทิร์นของ</p>
                      <p className="font-serif text-lg font-bold text-paper-50 sm:text-2xl">{(() => { const t = seats.find((s) => s.id === turnId) ?? seats[0]; return t.playerName || gOf(t.generalId).nameTh })()}</p>
                      <button onClick={() => { set((t) => ({ ...t, turnId: nextAlive(t.seats, t.turnId) })); setEvent(null) }} className="mt-2 inline-flex items-center gap-1 rounded-full bg-blood-500 px-3 py-1 text-xs font-semibold text-paper-50 hover:bg-blood-400 sm:text-sm">เทิร์นถัดไป <ChevronRight size={14} /></button>
                    </>
                  )}
                </div>
              </div>
            </div>
            {/* reach lines */}
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
              {lines.map((r) => {
                const a = pos(iOf(sel!.id)); const b = pos(iOf(r.targetId))
                return <line key={r.targetId} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={r.canAttack ? '#4ade80' : '#60a5fa'} strokeWidth={0.55} strokeDasharray="1.6 1.2" strokeLinecap="round" opacity={0.9}><animate attributeName="stroke-dashoffset" from="5.6" to="0" dur="0.9s" repeatCount="indefinite" /></line>
              })}
            </svg>
            {seats.map((s, i) => {
              const p = pos(i)
              return (
                <SeatToken key={s.id} seat={s} x={p.x} y={p.y} size={size} selected={s.id === selected} isTurn={s.id === turnId} reach={reachById[s.id]}
                  dimmed={!!sel && sel.alive && s.id !== sel.id && !(reachById[s.id]?.canAttack || reachById[s.id]?.canSteal)}
                  showRole={showRole(s)} onClick={() => setSelected(selected === s.id ? null : s.id)} />
              )
            })}
          </div>
          {sel && (
            <p className="mx-auto mt-1 max-w-[680px] rounded-xl border border-gold-500/40 bg-ink-900/70 px-3 py-2 text-center text-sm text-paper-100 lg:hidden" aria-live="polite">
              {sel.alive
                ? <><strong className="text-gold-300">{gOf(sel.generalId).nameTh}</strong> ตีถึง: <span className="text-emerald-300">{reach.filter((r) => r.canAttack).map((r) => gOf(seats.find((x) => x.id === r.targetId)!.generalId).nameTh).join(', ') || 'ไม่มีใคร'}</span></>
                : <>{gOf(sel.generalId).nameTh} เสียชีวิตแล้ว</>}
            </p>
          )}
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-emerald-400" /> โจมตีถึง</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-sky-400" /> ลอบขโมยได้แต่ตีไม่ถึง</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-ink-600" /> ไกลเกินระยะ</span>
            <span className="flex items-center gap-1 muted">ตัวเลขบนหัว = ระยะสุทธิ</span>
          </div>
          {gm && (
            <div className="mt-3 flex justify-center gap-2">
              <button onClick={add} disabled={n >= 10} className="btn-ghost py-1.5 disabled:opacity-40"><UserPlus size={16} /> เพิ่มที่นั่ง</button>
              <button onClick={() => load(blankTable(n))} className="btn-ghost py-1.5"><RotateCcw size={16} /> ล้างเป็นโต๊ะเปล่า</button>
            </div>
          )}
        </div>

        {/* ── side panel ── */}
        <aside className="space-y-4">
          <div className={`panel border-2 p-4 ${outcome.status === 'ended' ? 'border-gold-400' : 'border-sky-500/70'}`} aria-live="polite">
            {outcome.status === 'ended' ? (
              <>
                <p className="font-serif text-xl font-bold text-gold-500">🏁 เกมจบแล้ว</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{outcome.winners.map((w) => <span key={w} className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${roleStyle[w].chip}`}>🏆 {roleById[w].nameTh}</span>)}</div>
                <p className="mt-1 text-sm">แพ้: {outcome.losers.map((w) => roleById[w].nameTh).join(', ') || '—'}</p>
                <p className="mt-2 text-sm muted">{outcome.reason}</p>
              </>
            ) : (
              <>
                <p className="font-serif text-xl font-bold text-sky-500">⚔️ เกมยังดำเนินต่อ</p>
                {gm ? <ul className="mt-2 space-y-1 text-sm">{outcome.needs.map((x) => <li key={x}>• {x}</li>)}</ul> : <p className="mt-1 text-sm muted">ยังไม่มีฝ่ายใดบรรลุเงื่อนไขชนะ</p>}
              </>
            )}
            {gm && (() => {
              const std = setupFor(n)
              const cnt = (r: RoleId) => seats.filter((x) => x.role === r).length
              return (
                <div className="mt-3 border-t border-gold-500/20 pt-2 text-xs">
                  <p className="mb-1 muted">บทบาทที่กำหนดแล้ว {std ? `(ตารางมาตรฐาน ${n} คน)` : ''}</p>
                  <div className="grid grid-cols-4 gap-1 text-center">
                    {(['emperor', 'loyalist', 'rebel', 'renegade'] as RoleId[]).map((r) => {
                      const want = std?.[r]
                      const ok = want === undefined || cnt(r) === want
                      return <span key={r} className={`rounded px-1 py-0.5 ${ok ? 'bg-ink-600/30' : 'bg-blood-500/25 text-blood-400'}`}>{roleById[r].nameTh}<br /><strong>{cnt(r)}{want !== undefined ? `/${want}` : ''}</strong></span>
                    })}
                  </div>
                </div>
              )
            })()}
            {event && <p className="mt-3 rounded-lg border border-blood-400/50 bg-blood-400/10 p-2 text-sm">⚡ {event}</p>}
          </div>

          {!sel ? (
            <div className="panel p-4 text-center">
              <Hand className="mx-auto text-gold-500" />
              <p className="mt-2 font-semibold">แตะที่ผู้เล่นบนโต๊ะ</p>
              <p className="text-sm muted">เพื่อดูว่าตีถึงใครบ้าง</p>
              {gm && (
                <ol className="mt-3 space-y-1 text-left text-sm">
                  <li>1. แตะที่นั่ง แล้วพิมพ์ <strong>ชื่อผู้เล่น</strong></li>
                  <li>2. เลือก <strong>ขุนพล</strong> และ <strong>บทบาท</strong> ตามการ์ดที่แจกจริง</li>
                  <li>3. ตั้ง <strong>สถานะ</strong> มีชีวิต/เสียชีวิต และ <strong>พลังชีวิต</strong></li>
                  <li>4. ใส่ <strong>อาวุธ เกราะ ม้า</strong> ที่ผู้เล่นติดตั้งอยู่</li>
                  <li>5. สลับเป็น <strong>มุมมองผู้เล่น</strong> ก่อนหันจอให้คนอื่นดู</li>
                </ol>
              )}
            </div>
          ) : (
            <div className="panel p-4">
              <div className="flex items-center gap-3">
                <img src={portrait(sel.generalId)} alt={`ภาพการ์ดขุนพล ${gOf(sel.generalId).nameTh}`} className="h-20 w-14 rounded-lg object-cover" style={{ objectPosition: '50% 25%' }} />
                <div className="min-w-0">
                  {sel.playerName && <p className="text-sm font-bold text-gold-600 dark:text-gold-300">👤 {sel.playerName}</p>}
                  <p className="font-serif text-xl font-bold">{gOf(sel.generalId).nameTh}</p>
                  <p className="text-sm muted">{factionById[gOf(sel.generalId).faction].nameTh} · {showRole(sel) ? roleLabel(sel.role) : 'บทบาทลับ'}</p>
                </div>
              </div>

              {sel.alive ? (
                <div className="mt-3 rounded-xl bg-ink-900/5 p-3 dark:bg-black/25">
                  <p className="text-sm"><Sword size={14} className="mr-1 inline text-gold-500" />{weaponName(sel.weapon)}</p>
                  <p className="text-sm">สวมใส่: {[armorName(sel.armor) && `🛡 ${armorName(sel.armor)}`, sel.minusHorse && '🐎 ม้า −1', sel.plusHorse && '🐎 ม้า +1'].filter(Boolean).join(' · ') || <span className="muted">ไม่มีเกราะ/ม้า</span>}</p>
                  <p className="mt-2 text-sm font-semibold text-emerald-500">โจมตีถึง ({reach.filter((r) => r.canAttack).length}):</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {reach.filter((r) => r.canAttack).map((r) => <span key={r.targetId} className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-sm">{seatName(r.targetId)} <span className="muted">· {r.dist}</span></span>)}
                    {!reach.some((r) => r.canAttack) && <span className="text-sm muted">ไม่มีใครอยู่ในระยะ</span>}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-sky-500">ลอบขโมยได้:</p>
                  <p className="text-sm">{reach.filter((r) => r.canSteal).map((r) => seatName(r.targetId)).join(', ') || <span className="muted">ไม่มี</span>}</p>
                  {reach.filter((r) => r.notes.length).length > 0 && (
                    <details className="mt-2 text-sm"><summary className="cursor-pointer muted">ดูวิธีคิดระยะ</summary>
                      <ul className="mt-1 space-y-0.5">{reach.map((r) => <li key={r.targetId}>{seatName(r.targetId)}: ที่นั่ง {r.seatDist}{r.notes.length ? ` (${r.notes.join(', ')})` : ''} = <strong>{r.dist}</strong></li>)}</ul>
                    </details>
                  )}
                </div>
              ) : <p className="mt-3 rounded-lg bg-ink-600/20 p-3 text-sm">ผู้เล่นคนนี้เสียชีวิตแล้ว ไม่นับรวมในระยะของคนอื่น</p>}

              {gm && (
                <div className="mt-4 space-y-3 border-t border-gold-500/20 pt-3">
                  <p className="text-sm font-bold text-gold-600 dark:text-gold-300"><Wand2 size={14} className="mr-1 inline" />Game Master</p>
                  <label className="block text-sm">ชื่อผู้เล่น
                    <input value={sel.playerName ?? ''} maxLength={20} placeholder="เช่น ต้น, มายด์" onChange={(e) => patch(sel.id, (x) => ({ ...x, playerName: e.target.value }))} className="input mt-1 py-2" />
                  </label>
                  <div className="text-sm">สถานะ
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      <button onClick={() => !sel.alive && toggleAlive(sel)} className={`rounded-lg py-1.5 font-semibold ${sel.alive ? 'bg-emerald-600 text-white' : 'border border-gold-500/30'}`}>❤ มีชีวิต</button>
                      <button onClick={() => sel.alive && toggleAlive(sel)} className={`rounded-lg py-1.5 font-semibold ${!sel.alive ? 'bg-ink-600 text-paper-50' : 'border border-gold-500/30'}`}>💀 เสียชีวิต</button>
                    </div>
                  </div>
                  <label className="block text-sm">ขุนพล
                    <select value={sel.generalId} onChange={(e) => { const g = gOf(e.target.value); patch(sel.id, (x) => { const maxHp = g.hp ? g.hp + (x.role === 'emperor' ? 1 : 0) : 0; return { ...x, generalId: g.id, maxHp, hp: x.alive ? maxHp : 0 } }) }} className="input mt-1 py-2">
                      <option value="">— ยังไม่เลือกขุนพล —</option>
                      {sel.role === 'emperor' && (
                        <optgroup label="ขุนพลจักรพรรดิ (เลือกได้เสมอ)">
                          {LORD_GENERALS.map((id) => { const g = gOf(id); const used = seats.some((x) => x.id !== sel.id && x.generalId === id); return <option key={id} value={id} disabled={used}>{g.nameTh} · {factionById[g.faction].nameTh} · ❤{g.hp}{used ? ' (มีคนใช้แล้ว)' : ''}</option> })}
                        </optgroup>
                      )}
                      {factions.map((f) => (
                        <optgroup key={f.id} label={sel.role === 'emperor' ? `${f.nameTh} (ตัวที่สุ่มได้)` : f.nameTh}>
                          {generals.filter((g) => g.faction === f.id && !(sel.role === 'emperor' && LORD_GENERALS.includes(g.id))).map((g) => { const used = seats.some((x) => x.id !== sel.id && x.generalId === g.id); return <option key={g.id} value={g.id} disabled={used}>{g.nameTh} · ❤{g.hp}{used ? ' (มีคนใช้แล้ว)' : ''}</option> })}
                        </optgroup>
                      ))}
                    </select>
                    {sel.role === 'emperor' && <span className="mt-1 block text-xs muted">จักรพรรดิเลือก 1 จาก 5: ขุนพลจักรพรรดิ 3 ตัวด้านบน + 2 ตัวที่สุ่มได้ · พลังชีวิต +1 ให้อัตโนมัติ</span>}
                  </label>
                  <div className="text-sm">บทบาท
                    <div className="mt-1 grid grid-cols-5 gap-1">
                      {(['emperor', 'loyalist', 'rebel', 'renegade', null] as (RoleId | null)[]).map((r) => (
                        <button key={r ?? 'none'} onClick={() => set((t) => ({ ...t, label: 'กำหนดเอง', seats: t.seats.map((x) => {
                          if (x.id === sel.id) { const g = gOf(x.generalId); const maxHp = g.hp ? g.hp + (r === 'emperor' ? 1 : 0) : 0; return { ...x, role: r, maxHp, hp: Math.min(x.hp, maxHp) || (x.alive ? maxHp : 0) } }
                          if (r === 'emperor' && x.role === 'emperor') { const g = gOf(x.generalId); return { ...x, role: null, maxHp: g.hp, hp: Math.min(x.hp, g.hp) } }
                          return x
                        }) }))} className={`rounded-lg px-1 py-1.5 text-xs font-semibold ${sel.role === r ? (r ? roleStyle[r].chip : HIDDEN.chip) : 'border border-gold-500/30'}`}>{r ? roleById[r].nameTh : 'ไม่ระบุ'}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>พลังชีวิต {sel.hp}/{sel.maxHp}</span>
                    <span className="flex gap-1">
                      <button onClick={() => changeHp(sel, -1)} className="btn-ghost px-2.5 py-1" aria-label="ลดพลังชีวิต"><Minus size={16} /></button>
                      <button onClick={() => changeHp(sel, 1)} className="btn-ghost px-2.5 py-1" aria-label="เพิ่มพลังชีวิต"><Plus size={16} /></button>
                    </span>
                  </div>
                  <label className="block text-sm">อาวุธ
                    <select value={sel.weapon ?? ''} onChange={(e) => patch(sel.id, (x) => ({ ...x, weapon: e.target.value || null }))} className="input mt-1 py-2">
                      <option value="">ไม่มีอาวุธ (ระยะ 1)</option>
                      {weapons.map((w) => <option key={w.id} value={w.id}>{thName(w)} · ระยะ {w.range}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm">เกราะ
                    <select value={sel.armor ?? ''} onChange={(e) => patch(sel.id, (x) => ({ ...x, armor: e.target.value || null }))} className="input mt-1 py-2">
                      <option value="">ไม่มีเกราะ</option>
                      {armors.map((a) => <option key={a.id} value={a.id}>{thName(a)}</option>)}
                    </select>
                  </label>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <button onClick={() => patch(sel.id, (x) => ({ ...x, minusHorse: !x.minusHorse }))} className={sel.minusHorse ? 'chip-on' : 'chip-off'}>🐎 ม้า −1</button>
                    <button onClick={() => patch(sel.id, (x) => ({ ...x, plusHorse: !x.plusHorse }))} className={sel.plusHorse ? 'chip-on' : 'chip-off'}><Shield size={14} /> ม้า +1</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => move(sel, -1)} className="btn-ghost px-2.5 py-1.5" aria-label="ย้ายที่นั่งทวนเข็ม"><ChevronLeft size={16} /></button>
                    <button onClick={() => move(sel, 1)} className="btn-ghost px-2.5 py-1.5" aria-label="ย้ายที่นั่งตามเข็ม"><ChevronRight size={16} /></button>
                    <button onClick={() => set((t) => ({ ...t, turnId: sel.id }))} className="btn-ghost py-1.5 text-sm" disabled={!sel.alive}><Sword size={14} /> ให้เป็นเทิร์นนี้</button>
                    {sel.role !== 'emperor' && <button onClick={() => remove(sel)} className="btn-ghost px-2.5 py-1.5 text-blood-400" aria-label="ลบที่นั่ง"><Trash2 size={16} /></button>}
                  </div>
                  <p className="text-xs muted">กำจัดผู้เล่นขณะที่เป็นเทิร์นของใคร ระบบจะถือว่าผู้เล่นในเทิร์นเป็นผู้กำจัด และแสดงรางวัลหรือบทลงโทษให้</p>
                </div>
              )}
            </div>
          )}
          <p className="text-xs muted">ระยะคิดจากที่นั่งของคนที่ยังมีชีวิต + ม้า + ทักษะทหารม้า (ม้าเฉียว), ผู้วิเศษ (หวงเย่อิง), อ่อนน้อมถ่อมตน (ลกซุน) · โต๊ะถูกบันทึกในเครื่องนี้อัตโนมัติ</p>
        </aside>
      </div>
    </div>
  )
}
