import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ban, ChevronLeft, ChevronRight, Crown, Eye, EyeOff, FlaskConical, Gift, Hand, Heart, LayoutGrid, Minus, Plus, RotateCcw, Search, Shield, Skull, Sword, Swords, Trash2, User, UserPlus, Wand2 } from 'lucide-react'
import { PageHeader } from '../components/ui'
import GeneralPicker from '../components/GeneralPicker'
import EquipPicker, { type EquipOption } from '../components/EquipPicker'
import { equipPhoto } from '../lib/equip'
import { scenarios } from '../data/scenarios'
import { roleById } from '../data/roles'
import { factionById, generals } from '../data/generals'
import { cards } from '../data/cards'
import { setupFor } from '../data/playerSetup'
import type { RoleId } from '../data/types'
import { evaluate, killConsequence } from '../lib/victory'
import { nextAlive, reachFrom, type Reach, type Seat } from '../lib/table'
import { storage } from '../lib/asset'
import { cardPhoto, horsePhotoSamples, suppliedCardNames } from '../data/cardMedia'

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

const roleStyle: Record<RoleId, { ring: string; chip: string; glow: string }> = {
  emperor: { ring: '#e3c88a', chip: 'bg-gold-400 text-ink-900', glow: 'rgba(227,200,138,.55)' },
  loyalist: { ring: '#5b9bd5', chip: 'bg-sky-600 text-white', glow: 'rgba(91,155,213,.5)' },
  rebel: { ring: '#d0644a', chip: 'bg-blood-500 text-white', glow: 'rgba(208,100,74,.5)' },
  renegade: { ring: '#a98bd0', chip: 'bg-violet-600 text-white', glow: 'rgba(169,139,208,.5)' },
}
const HIDDEN = { ring: '#8f6f33', chip: 'bg-ink-600 text-paper-100', glow: 'rgba(184,146,74,.35)' }

type Slot = 'weapon' | 'armor' | 'minus' | 'plus'
const horseOpts = (kind: 'horse-minus' | 'horse-plus', tag: string): EquipOption[] =>
  (horsePhotoSamples[kind] ?? [{ id: kind, name: kind === 'horse-minus' ? 'ม้า −1' : 'ม้า +1' }]).map((h) => ({ id: h.id, name: h.name, tag }))
const slotOptions: Record<Slot, EquipOption[]> = {
  weapon: weapons.map((w) => ({ id: w.id, name: thName(w), tag: `ระยะ ${w.range}`, note: w.nameEn })),
  armor: armors.map((a) => ({ id: a.id, name: thName(a), tag: 'เกราะ', note: a.nameEn })),
  minus: horseOpts('horse-minus', '−1'),
  plus: horseOpts('horse-plus', '+1'),
}
const slotMeta: Record<Slot, { label: string; empty: string; category: 'weapon' | 'armor' | 'horse' }> = {
  weapon: { label: 'อาวุธ', empty: 'ระยะ 1', category: 'weapon' },
  armor: { label: 'เกราะ', empty: 'ไม่มี', category: 'armor' },
  minus: { label: 'ม้า −1', empty: 'ไม่มี', category: 'horse' },
  plus: { label: 'ม้า +1', empty: 'ไม่มี', category: 'horse' },
}
/** The equipped card id in each slot (horse falls back to the generic card when only the flag is set). */
const slotId = (x: Seat, k: Slot): string | null =>
  k === 'weapon' ? x.weapon : k === 'armor' ? x.armor ?? null
    : k === 'minus' ? (x.minusHorse ? x.minusHorseId ?? 'horse-minus' : null)
      : (x.plusHorse ? x.plusHorseId ?? 'horse-plus' : null)
const slotTag = (k: Slot, id: string) => slotOptions[k].find((o) => o.id === id)?.tag ?? (k === 'minus' ? '−1' : k === 'plus' ? '+1' : '')
const slotName = (k: Slot, id: string) => slotOptions[k].find((o) => o.id === id)?.name ?? slotMeta[k].label
const SLOTS: Slot[] = ['weapon', 'armor', 'minus', 'plus']

const KEY = 'wtk-table-v1'
const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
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
      data-seat={seat.id}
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

      </span>
      {seat.playerName && <span className="mt-1.5 max-w-full truncate rounded-t-md bg-gold-500 px-1.5 text-[11px] font-bold leading-4 text-ink-900 sm:text-[12px]">{seat.playerName}</span>}
      <span className={`${seat.playerName ? '' : 'mt-1.5 '}max-w-full truncate rounded-md bg-ink-900/85 px-1.5 text-[12px] font-bold leading-5 text-paper-50 sm:text-[13px]`}>{g.nameTh}</span>
      {seat.alive && SLOTS.some((k) => slotId(seat, k)) && (
        <span className="mt-1 flex justify-center gap-[3px]" aria-label={`อุปกรณ์: ${SLOTS.filter((k) => slotId(seat, k)).map((k) => slotName(k, slotId(seat, k)!)).join(', ')}`}>
          {SLOTS.map((k) => {
            const id = slotId(seat, k)
            if (!id) return null
            return (
              <span key={k} className="relative block overflow-hidden rounded-[3px] ring-1 ring-gold-400/80 shadow-md" style={{ width: Math.round(size * 0.5), height: Math.round(size * 0.7) }} title={slotName(k, id)}>
                <img src={equipPhoto(id, slotMeta[k].category)} alt="" className="h-full w-full object-cover" style={{ objectPosition: '50% 35%' }} />
                <span className={`absolute inset-x-0 bottom-0 bg-ink-900/90 text-center font-bold leading-[15px] ${k === 'minus' ? 'text-emerald-300' : k === 'plus' ? 'text-sky-300' : 'text-gold-300'}`} style={{ fontSize: size < 60 ? 10 : 12 }}>
                  {k === 'weapon' ? weaponRange(id) : k === 'armor' ? <Shield size={size < 60 ? 10 : 12} className="mx-auto my-px" aria-hidden /> : slotTag(k, id)}
                </span>
              </span>
            )
          })}
        </span>
      )}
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
  const [event, setEventRaw] = useState<{ text: string; tone: 'reward' | 'penalty' | 'none' } | null>(null)
  const setEvent = (text: string | null, tone: 'reward' | 'penalty' | 'none' = 'none') => setEventRaw(text ? { text, tone } : null)
  const [killPrompt, setKillPrompt] = useState<{ seatId: string; killerId: string } | null>(null)
  const [newCount, setNewCount] = useState(6)
  const [picker, setPicker] = useState(false)
  const [slot, setSlot] = useState<Slot | null>(null)
  const closeSlot = useCallback(() => setSlot(null), [])
  const closePicker = useCallback(() => setPicker(false), [])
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
  const setRole = (id: string, r: RoleId | null) => set((t) => ({ ...t, label: 'กำหนดเอง', seats: t.seats.map((x) => {
    if (x.id === id) { const g = gOf(x.generalId); const maxHp = g.hp ? g.hp + (r === 'emperor' ? 1 : 0) : 0; return { ...x, role: r, maxHp, hp: Math.min(x.hp, maxHp) || (x.alive ? maxHp : 0) } }
    if (r === 'emperor' && x.role === 'emperor') { const g = gOf(x.generalId); return { ...x, role: null, maxHp: g.hp, hp: Math.min(x.hp, g.hp) } }
    return x
  }) }))
  const setGeneral = (id: string, generalId: string) => patch(id, (x) => {
    const g = gOf(generalId); const maxHp = g.hp ? g.hp + (x.role === 'emperor' ? 1 : 0) : 0
    return { ...x, generalId, maxHp, hp: x.alive ? maxHp : 0 }
  })
  const setEquip = (id: string, k: Slot, card: string | null) => patch(id, (x) =>
    k === 'weapon' ? { ...x, weapon: card }
      : k === 'armor' ? { ...x, armor: card }
        : k === 'minus' ? { ...x, minusHorse: !!card, minusHorseId: card }
          : { ...x, plusHorse: !!card, plusHorseId: card })
  const who = (x: Seat) => x.playerName ? `${x.playerName} (${gOf(x.generalId).nameTh})` : gOf(x.generalId).nameTh
  /** Ask who dealt the killing blow; default to the current-turn player. */
  const askKill = (s: Seat) => {
    const t = seats.find((x) => x.id === turnId)
    setKillPrompt({ seatId: s.id, killerId: t && t.alive && t.id !== s.id ? t.id : '' })
  }
  const confirmKill = (seatId: string, killerId: string) => {
    const s = seats.find((x) => x.id === seatId)!
    const by = seats.find((x) => x.id === killerId) ?? null
    const head = `${who(s)} (${roleLabel(s.role)}) เสียชีวิต${by ? `, ผู้กำจัด: ${who(by)}` : ', ไม่มีผู้กำจัด'}`
    if (!s.role) setEvent(`${head}. ยังไม่ได้กำหนดบทบาท จึงคิดรางวัลไม่ได้`)
    else if (s.role === 'rebel' && by) setEvent(`${head}. ${who(by)} จั่วการ์ด 3 ใบ`, 'reward')
    else if (s.role === 'loyalist' && by?.role === 'emperor') setEvent(`${head}. จักรพรรดิต้องทิ้งการ์ดบนมือและอุปกรณ์ทั้งหมด`, 'penalty')
    else setEvent(`${head}. ${killConsequence(by?.role ?? null, s.role)}`)
    patch(s.id, (x) => ({ ...x, alive: false, hp: 0 }))
    setKillPrompt(null)
  }
  const toggleAlive = (s: Seat) => {
    if (s.alive) { askKill(s); return }
    setEvent(null)
    patch(s.id, (x) => ({ ...x, alive: true, hp: Math.max(1, x.hp) }))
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
                return <line key={r.targetId} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={r.canAttack ? '#4ade80' : '#60a5fa'} strokeWidth={0.55} strokeDasharray="1.6 1.2" strokeLinecap="round" opacity={0.9}>{!reducedMotion && <animate attributeName="stroke-dashoffset" from="5.6" to="0" dur="0.9s" repeatCount="indefinite" />}</line>
              })}
            </svg>
            {seats.map((s, i) => {
              const p = pos(i)
              return (
                <SeatToken key={s.id} seat={s} x={p.x} y={p.y} size={size} selected={s.id === selected} isTurn={s.id === turnId} reach={reachById[s.id]}
                  dimmed={!!sel && sel.alive && s.id !== sel.id && !(reachById[s.id]?.canAttack || reachById[s.id]?.canSteal)}
                  showRole={showRole(s)} onClick={() => { setSelected(selected === s.id ? null : s.id); setKillPrompt(null) }} />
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
                <p className="flex items-center gap-2 font-serif text-xl font-bold text-sky-500"><Swords size={20} aria-hidden /> เกมยังดำเนินต่อ</p>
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
            {event && (
              <div className={`mt-3 flex gap-2 rounded-xl border-2 p-3 text-sm ${event.tone === 'reward' ? 'border-emerald-500 bg-emerald-500/15' : event.tone === 'penalty' ? 'border-blood-400 bg-blood-400/15' : 'border-gold-500/40 bg-gold-500/10'}`} role="status">
                {event.tone === 'reward' ? <Gift size={20} className="shrink-0 text-emerald-400" aria-hidden /> : event.tone === 'penalty' ? <Ban size={20} className="shrink-0 text-blood-400" aria-hidden /> : <Skull size={20} className="shrink-0 text-gold-400" aria-hidden />}
                <p className={event.tone === 'none' ? '' : 'font-semibold'}>{event.text}</p>
              </div>
            )}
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
                  {sel.playerName && <p className="flex items-center gap-1 text-sm font-bold text-gold-600 dark:text-gold-300"><User size={14} aria-hidden /> {sel.playerName}</p>}
                  <p className="font-serif text-xl font-bold">{gOf(sel.generalId).nameTh}</p>
                  <p className="text-sm muted">{sel.generalId ? `${factionById[gOf(sel.generalId).faction].nameTh}, ` : ''}{showRole(sel) ? roleLabel(sel.role) : 'บทบาทลับ'}</p>
                </div>
              </div>

              {sel.alive ? (
                <div className="mt-3 rounded-xl bg-ink-900/5 p-3 dark:bg-black/25">
                  <div className="grid grid-cols-4 gap-2">
                    {SLOTS.map((k) => {
                      const id = slotId(sel, k)
                      const inner = (
                        <>
                          <span className={`relative block aspect-[5/7] overflow-hidden rounded-lg ${id ? 'ring-1 ring-gold-400/70' : 'border-2 border-dashed border-gold-500/35'}`}>
                            {id ? <img src={equipPhoto(id, slotMeta[k].category)} alt={`ภาพการ์ด ${slotName(k, id)}`} className="h-full w-full object-cover" />
                              : <span className="grid h-full place-items-center text-[11px] muted">{gm ? <Plus size={18} aria-hidden /> : slotMeta[k].empty}</span>}
                            {id && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink-900/90 px-1.5 text-[11px] font-bold text-gold-300">{slotTag(k, id)}</span>}
                          </span>
                          <span className="mt-1 block truncate text-center text-[11px] font-semibold">{id ? slotName(k, id) : slotMeta[k].label}</span>
                        </>
                      )
                      return gm
                        ? <button key={k} type="button" onClick={() => setSlot(k)} className="rounded-lg text-left hover:opacity-90" aria-label={`${slotMeta[k].label}: ${id ? slotName(k, id) : 'ยังไม่ติดตั้ง'} แตะเพื่อเปลี่ยน`}>{inner}</button>
                        : <div key={k}>{inner}</div>
                    })}
                  </div>
                  {gm && <p className="mt-1 text-[11px] muted">แตะช่องการ์ดเพื่อติดตั้งหรือเปลี่ยนอุปกรณ์</p>}
                  <p className="sr-only">สวมใส่: {[armorName(sel.armor) && `เกราะ ${armorName(sel.armor)}`, sel.minusHorse && 'ม้า −1', sel.plusHorse && 'ม้า +1'].filter(Boolean).join(' · ') || <span className="muted">ไม่มีเกราะ/ม้า</span>}</p>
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
                <div className="mt-4 space-y-5 border-t border-gold-500/20 pt-4">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-gold-600 dark:text-gold-300"><Wand2 size={15} aria-hidden /> แก้ไขที่นั่งนี้ (Game Master)</p>

                  <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold">ผู้เล่น</legend>
                    <label className="block">
                      <span className="sr-only">ชื่อผู้เล่น</span>
                      <span className="relative block">
                        <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gold-500" aria-hidden />
                        <input value={sel.playerName ?? ''} maxLength={20} placeholder="ชื่อผู้เล่น เช่น ต้น" onChange={(e) => patch(sel.id, (x) => ({ ...x, playerName: e.target.value }))} className="input h-11 pl-9" />
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-1 rounded-xl border border-gold-500/30 p-1" role="radiogroup" aria-label="สถานะ">
                      <button role="radio" aria-checked={sel.alive} onClick={() => !sel.alive && toggleAlive(sel)} className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${sel.alive ? 'bg-emerald-600 text-white' : 'hover:bg-white/5'}`}><Heart size={15} aria-hidden /> มีชีวิต</button>
                      <button role="radio" aria-checked={!sel.alive} onClick={() => sel.alive && toggleAlive(sel)} className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${!sel.alive ? 'bg-ink-600 text-paper-50' : 'hover:bg-white/5'}`}><Skull size={15} aria-hidden /> เสียชีวิต</button>
                    </div>
                    {killPrompt?.seatId === sel.id && (
                      <div className="rounded-xl border-2 border-blood-400/70 bg-blood-500/10 p-3">
                        <label className="block text-sm font-semibold">ใครเป็นผู้กำจัด?
                          <select value={killPrompt.killerId} onChange={(e) => setKillPrompt({ seatId: sel.id, killerId: e.target.value })} className="input mt-1 h-11 cursor-pointer py-0">
                            {seats.filter((x) => x.alive && x.id !== sel.id).map((x) => <option key={x.id} value={x.id}>{who(x)}{x.id === turnId ? ' (เทิร์นนี้)' : ''}</option>)}
                            <option value="">ไม่มีผู้กำจัด (ฟ้าลงโทษ / ลดเลือดตัวเอง)</option>
                          </select>
                        </label>
                        <p className="mt-1 text-xs muted">นับคนที่สร้างความเสียหายครั้งสุดท้าย เช่น คนที่ลงเกาทัณฑ์พันดอก แม้ไม่ใช่เทิร์นของเขา</p>
                        <div className="mt-2 flex gap-2">
                          <button onClick={() => confirmKill(sel.id, killPrompt.killerId)} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blood-500 text-sm font-semibold text-paper-50 hover:bg-blood-400"><Skull size={15} aria-hidden /> ยืนยันเสียชีวิต</button>
                          <button onClick={() => setKillPrompt(null)} className="h-10 rounded-lg border border-gold-500/40 px-3 text-sm hover:bg-white/5">ยกเลิก</button>
                        </div>
                      </div>
                    )}
                  </fieldset>

                  <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold">ขุนพลและบทบาท</legend>
                    <button type="button" onClick={() => setPicker(true)} className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-gold-500/40 bg-ink-900/40 p-2 text-left transition hover:border-gold-400 focus-visible:ring-2 focus-visible:ring-gold-300">
                      <img src={portrait(sel.generalId)} alt="" className="h-14 w-11 shrink-0 rounded-md object-cover" style={{ objectPosition: '50% 25%' }} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{sel.generalId ? gOf(sel.generalId).nameTh : 'ยังไม่เลือกขุนพล'}</span>
                        <span className="block text-xs muted">{sel.generalId ? `${factionById[gOf(sel.generalId).faction].nameTh}, พลังชีวิตสูงสุด ${sel.maxHp}` : 'แตะเพื่อค้นหาและเลือก'}</span>
                      </span>
                      <Search size={18} className="shrink-0 text-gold-500" aria-hidden />
                    </button>
                    {sel.role === 'emperor' && <p className="text-xs muted">จักรพรรดิเลือก 1 จาก 5: ขุนพลจักรพรรดิ 3 ตัว และ 2 ตัวที่สุ่มได้ ระบบบวกพลังชีวิต 1 ให้</p>}
                    <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label="บทบาท">
                      {(['emperor', 'loyalist', 'rebel', 'renegade', null] as (RoleId | null)[]).map((r) => (
                        <button key={r ?? 'none'} role="radio" aria-checked={sel.role === r} onClick={() => setRole(sel.id, r)}
                          className={`h-10 cursor-pointer rounded-lg px-0.5 text-xs font-semibold transition ${sel.role === r ? (r ? roleStyle[r].chip : HIDDEN.chip) + ' ring-2 ring-paper-50/70' : 'border border-gold-500/30 hover:bg-white/5'}`}>
                          {r ? roleById[r].nameTh : 'ไม่ระบุ'}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-gold-500/30 px-3 py-2">
                      <span className="text-sm">พลังชีวิต <strong>{sel.hp}</strong> / {sel.maxHp}</span>
                      <span className="flex gap-1.5">
                        <button onClick={() => changeHp(sel, -1)} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-gold-500/40 hover:bg-white/5" aria-label="ลดพลังชีวิต"><Minus size={16} /></button>
                        <button onClick={() => changeHp(sel, 1)} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-gold-500/40 hover:bg-white/5" aria-label="เพิ่มพลังชีวิต"><Plus size={16} /></button>
                      </span>
                    </div>
                  </fieldset>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-gold-500/20 pt-3">
                    <button onClick={() => move(sel, -1)} className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-gold-500/40 hover:bg-white/5" aria-label="ย้ายไปที่นั่งก่อนหน้า"><ChevronLeft size={18} /></button>
                    <button onClick={() => move(sel, 1)} className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-gold-500/40 hover:bg-white/5" aria-label="ย้ายไปที่นั่งถัดไป"><ChevronRight size={18} /></button>
                    <button onClick={() => set((t) => ({ ...t, turnId: sel.id }))} disabled={!sel.alive || sel.id === turnId} className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-gold-500/40 px-3 text-sm hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"><Sword size={15} aria-hidden /> {sel.id === turnId ? 'เป็นเทิร์นนี้อยู่' : 'ให้เป็นเทิร์นนี้'}</button>
                    {sel.role !== 'emperor' && <button onClick={() => remove(sel)} className="ml-auto flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm text-blood-400 hover:bg-blood-500/10" aria-label="ลบที่นั่งนี้"><Trash2 size={16} aria-hidden /> ลบที่นั่ง</button>}
                  </div>
                  <p className="text-xs muted">ถ้ากำจัดผู้เล่นระหว่างเทิร์นของใคร ระบบจะนับผู้เล่นคนนั้นเป็นผู้กำจัด แล้วแสดงรางวัลหรือบทลงโทษ</p>
                </div>
              )}
            </div>
          )}
          <p className="text-xs muted">ระยะคิดจากที่นั่งของคนที่ยังมีชีวิต + ม้า + ทักษะทหารม้า (ม้าเฉียว), ผู้วิเศษ (หวงเย่อิง), อ่อนน้อมถ่อมตน (ลกซุน) · โต๊ะถูกบันทึกในเครื่องนี้อัตโนมัติ</p>
        </aside>
      </div>
      {sel && slot && (
        <EquipPicker
          title={`เลือก${slotMeta[slot].label} ให้${sel.playerName || gOf(sel.generalId).nameTh}`}
          category={slotMeta[slot].category}
          options={slotOptions[slot]}
          currentId={slotId(sel, slot)}
          onPick={(card) => setEquip(sel.id, slot, card)}
          onClose={closeSlot}
        />
      )}
      {sel && picker && (
        <GeneralPicker
          open
          onClose={closePicker}
          onPick={(gid) => setGeneral(sel.id, gid)}
          currentId={sel.generalId}
          isEmperor={sel.role === 'emperor'}
          lordIds={LORD_GENERALS}
          usedBy={Object.fromEntries(seats.filter((x) => x.id !== sel.id && x.generalId).map((x) => [x.generalId, x.playerName ? `${x.playerName} ใช้อยู่` : `ที่นั่ง ${iOf(x.id) + 1} ใช้อยู่`]))}
        />
      )}
    </div>
  )
}
