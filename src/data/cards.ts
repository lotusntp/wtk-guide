import type { CardCategory, GameCard } from './types'

type C = Omit<GameCard, 'edition' | 'source' | 'verificationStatus'> & {
  status?: GameCard['verificationStatus']
  source?: GameCard['source']
}

const suppliedEquipmentSource: GameCard['source'] = [{ id: 'thai-equipment-image' }]
const suppliedEquipmentNote = 'ข้อมูลอ้างอิงภาพหน้าการ์ดที่ผู้ใช้ส่งมา ยังไม่ได้เทียบกับการ์ดฉบับพิมพ์'

/** heard = ชื่อไทยได้ยินจากคลิปผู้แปล (EP584) แต่ยังไม่ได้เทียบตัวสะกดกับหน้าการ์ด */
const c = (x: C, heard = true): GameCard => ({
  ...x,
  edition: 'standard',
  source: x.source ?? (heard ? [{ id: 'lanlalen-ep584' }, { id: 'ltk-standard' }] : [{ id: 'ltk-standard' }]),
  verificationStatus: x.status ?? (x.nameTh ? 'partial' : 'pending'),
  verificationNote:
    x.verificationNote ??
    (x.nameTh
      ? 'ชื่อไทยตามคลิปผู้แปล ความสามารถตามกติกาต้นฉบับ – รอเทียบข้อความบนหน้าการ์ด'
      : 'ยังไม่พบชื่อภาษาไทยจากแหล่งอ้างอิง – รอตรวจสอบกับการ์ดจริง'),
})

export const cards: GameCard[] = [
  // ── การ์ดพื้นฐาน ──
  c({
    id: 'attack', nameTh: 'โจมตี', nameEn: 'Attack (Strike)', category: 'basic',
    ability: 'ทำให้เป้าหมายเสียพลังชีวิต 1 เว้นแต่เป้าหมายลงการ์ดหลบ',
    whenToUse: 'ช่วงเล่นการ์ดของตัวเอง ปกติได้ 1 ครั้งต่อเทิร์น', targeting: 'ผู้เล่นอื่น 1 คนที่อยู่ในระยะโจมตี',
    example: 'ระยะโจมตี 1 (ไม่มีอาวุธ) → โจมตีได้เฉพาะคนนั่งติดกัน',
    caution: 'ใช้ได้เทิร์นละครั้ง ยกเว้นมีทักษะ/อาวุธที่อนุญาต', exceptions: 'ใช้ตอบท้าสู้และคนเถื่อนบุกรุกได้โดยไม่นับเป็นการโจมตีของเทิร์น',
  }),
  c({
    id: 'dodge', nameTh: 'หลบ', nameEn: 'Dodge', category: 'basic',
    ability: 'ยกเลิกผลของการ์ดโจมตีที่เล็งมาที่คุณ', whenToUse: 'เมื่อถูกโจมตี (นอกเทิร์นของตัวเอง)', targeting: 'ไม่มีเป้าหมาย ใช้ตอบโต้',
    example: 'ถูกโจมตี → ลงหลบ 1 ใบ ไม่เสียเลือด', caution: 'ใช้ในเทิร์นตัวเองโดยไม่มีเหตุไม่ได้', exceptions: 'ใช้ตอบเกาทัณฑ์พันดอกได้',
  }),
  c({
    id: 'peach', nameTh: 'เสบียง', nameEn: 'Peach', category: 'basic',
    ability: 'ฟื้นพลังชีวิต 1', whenToUse: 'ช่วงเล่นการ์ดของตัวเอง (ใช้กับตัวเอง) หรือเมื่อใครก็ตามอยู่ในสถานะใกล้ตาย',
    targeting: 'ตัวเอง หรือผู้ที่ใกล้ตาย', example: 'เพื่อนพลังชีวิตเป็น 0 → ใช้เสบียงช่วยให้กลับมาเป็น 1',
    caution: 'ใช้ในเทิร์นตัวเองได้เมื่อพลังชีวิตไม่เต็มเท่านั้น', exceptions: 'ฟื้นเกินพลังชีวิตสูงสุดไม่ได้',
    verificationNote: 'คลิปผู้แปลเรียก "การ์ดเสบียง" ตลอด – รอเทียบชื่อบนหน้าการ์ด',
  }),
  // ── การ์ดอุบาย ──
  c({
    id: 'duel', nameTh: 'ท้าสู้', nameEn: 'Duel', category: 'trick',
    ability: 'เป้าหมายกับคุณผลัดกันลงการ์ดโจมตี เริ่มจากเป้าหมาย ใครลงไม่ได้ก่อนเสียพลังชีวิต 1',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้เล่นอื่น 1 คน ไม่จำกัดระยะ',
    example: 'กวนอูท้าสู้โจโฉ แต่การ์ดโจมตีหมดก่อน → กวนอูเสีย 1', caution: 'ถ้ามีโจมตีน้อยกว่า คุณเองจะเสียเลือด', exceptions: 'กลยุทธ์เมืองว่างของจูกัดเหลียงป้องกันได้',
  }),
  c({
    id: 'exnihilo', nameTh: 'ละโมบฉกฉวย', nameEn: 'Something out of Nothing', category: 'trick',
    ability: 'จั่วการ์ด 2 ใบ', whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ตัวเอง',
    example: 'ใช้ทันที จั่ว 2', caution: 'ถูกคงกระพันชาตรียกเลิกได้', exceptions: '—',
  }),
  c({
    id: 'dismantle', nameTh: 'ถอนสะพาน', nameEn: 'Dismantle', category: 'trick',
    ability: 'ทิ้งการ์ด 1 ใบของเป้าหมาย: บนมือ (สุ่ม) อุปกรณ์ หรือในเขตตัดสิน',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้เล่นอื่น 1 คนที่มีการ์ด ไม่จำกัดระยะ',
    example: 'ทิ้งมีสุขลืมเมืองที่วางอยู่หน้าเพื่อน หรือทิ้งม้าของศัตรู', caution: 'การ์ดที่ทิ้งไม่ได้มาอยู่ในมือคุณ', exceptions: '—',
    verificationNote: 'ชื่อได้ยินเป็น "ถอนสะพาน/ถอดสะพาน" ในคลิป – รอยืนยันตัวสะกด', status: 'pending',
  }),
  c({
    id: 'steal', nameTh: 'ลอบขโมย', nameEn: 'Steal', category: 'trick',
    ability: 'หยิบการ์ด 1 ใบของเป้าหมาย (บนมือ อุปกรณ์ หรือเขตตัดสิน) มาเป็นของคุณ',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้เล่นอื่น 1 คนที่อยู่ห่าง 1 (นับม้าด้วย)',
    example: 'ติดม้า -1 → ขโมยคนที่อยู่ห่าง 2 ได้', caution: 'ระยะ 1 ไม่ใช่ระยะโจมตีของอาวุธ', exceptions: 'หวงเย่อิงไม่สนระยะ; ลกซุนเป็นเป้าหมายไม่ได้',
  }),
  c({
    id: 'arrows', nameTh: 'เกาทัณฑ์พันดอก', nameEn: 'Rain of Arrows (Arrow Barrage)', category: 'trick',
    ability: 'ผู้เล่นอื่นทุกคนต้องลงการ์ดหลบ คนที่ไม่ลงเสียพลังชีวิต 1',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้เล่นอื่นทุกคน ไล่ตามลำดับที่นั่ง',
    example: 'ทุกคนลงหลบวนรอบโต๊ะ', caution: 'โดนเพื่อนร่วมทีมด้วย', exceptions: 'คงกระพันชาตรียกเลิกผลเฉพาะคนได้',
  }),
  c({
    id: 'barbarians', nameTh: 'คนเถื่อนบุกรุก', nameEn: 'Barbarian Invasion', category: 'trick',
    ability: 'ผู้เล่นอื่นทุกคนต้องลงการ์ดโจมตี คนที่ไม่ลงเสียพลังชีวิต 1',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้เล่นอื่นทุกคน', example: 'คล้ายเกาทัณฑ์พันดอก แต่ตอบด้วยการ์ดโจมตี',
    caution: 'โดนเพื่อนร่วมทีมด้วย', exceptions: 'การลงโจมตีตอบ ไม่นับเป็นการโจมตีประจำเทิร์น',
  }),
  c({
    id: 'peachgarden', nameTh: 'ร่วมสาบาน', nameEn: 'Peach Garden Oath', category: 'trick',
    ability: 'ขุนพลทุกคนที่ยังมีชีวิต (รวมตัวเอง) ฟื้นพลังชีวิต 1', whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ทุกคน',
    example: 'ทุกคนที่เลือดไม่เต็ม +1', caution: 'ช่วยศัตรูด้วย', exceptions: '—',
  }),
  c({
    id: 'harvest', nameTh: 'เก็บเกี่ยวยุ้งฉาง', nameEn: 'Bountiful Harvest', category: 'trick',
    ability: 'เปิดการ์ดเท่าจำนวนผู้เล่นที่มีชีวิต ทุกคนเลือกเก็บคนละ 1 ใบ เริ่มจากผู้ใช้',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ทุกคน', example: '5 คน → เปิด 5 ใบ ผลัดกันหยิบ',
    caution: 'ทุกคนเห็นว่าใครเก็บอะไร', exceptions: '—',
  }),
  c({
    id: 'borrowedsword', nameTh: 'ยืมมือสังหาร', nameEn: 'Borrowed Sword', category: 'trick',
    ability: 'สั่งผู้มีอาวุธให้ใช้การ์ดโจมตีกับเป้าหมายในระยะของเขา ถ้าไม่ทำ คุณได้อาวุธนั้นมา',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ผู้ที่ติดอาวุธ + เป้าหมายในระยะโจมตีของเขา',
    example: 'สั่งลกซุน (ติดขวาน ระยะ 3) ให้ตีเตียวหุย ถ้าไม่ตี → ได้ขวาน', caution: 'ต้องมีเป้าหมายที่อยู่ในระยะของคนที่ถูกสั่ง', exceptions: '—',
  }),
  c({
    id: 'negate', nameTh: 'คงกระพันชาตรี', nameEn: 'Negate (Impeccable Plan)', category: 'trick',
    ability: 'ยกเลิกผลของการ์ดอุบาย 1 ใบต่อเป้าหมาย 1 คน', whenToUse: 'ทุกเมื่อที่มีการ์ดอุบายมีผล (นอกเทิร์นก็ได้)',
    targeting: 'การ์ดอุบาย 1 ใบ', example: 'คนเถื่อนบุกรุก: ยกเลิกเฉพาะผลต่อเพื่อนคนหนึ่ง',
    caution: 'คงกระพันชาตรีถูกคงกระพันชาตรีอีกใบยกเลิกได้', exceptions: 'ใช้ยกเลิกฟ้าลงโทษก่อนตัดสินได้ แล้วฟ้าลงโทษย้ายไปคนถัดไป',
  }),
  c({
    id: 'acedia', nameTh: 'มีสุขลืมเมือง', nameEn: 'Contentment (Acedia)', category: 'trick', delayed: true,
    ability: 'อุบายรอเวลา: ช่วงตัดสินของเป้าหมาย ถ้าไม่ใช่ ♥ เป้าหมายข้ามช่วงเล่นการ์ด',
    whenToUse: 'ช่วงเล่นการ์ด (วางไว้หน้าเป้าหมาย)', targeting: 'ผู้เล่นอื่น 1 คน ไม่จำกัดระยะ',
    example: 'ตัดสินได้ ♣ → ยังจั่ว 2 ได้ แต่เล่นการ์ดไม่ได้ ต้องทิ้งการ์ดตามปกติ', caution: 'ไม่ได้ข้ามช่วงจั่วและช่วงทิ้ง', exceptions: 'ลกซุนเป็นเป้าหมายไม่ได้',
  }),
  c({
    id: 'lightning', nameTh: 'ฟ้าลงโทษ', nameEn: 'Lightning', category: 'trick', delayed: true,
    ability: 'อุบายรอเวลา: วางหน้าตัวเอง ช่วงตัดสิน ถ้าได้ ♠2–♠9 เสียพลังชีวิต 3 ไม่เช่นนั้นส่งต่อคนถัดไป',
    whenToUse: 'ช่วงเล่นการ์ด', targeting: 'ตัวเอง', example: 'เปิดได้ ♠9 → เสีย 3 ทันที (พลังชีวิตติดลบได้)',
    caution: 'อันตรายกับทุกคน รวมถึงตัวเอง', exceptions: 'คนหนึ่งมีฟ้าลงโทษได้ใบเดียว ถ้ามีอยู่แล้วให้ข้ามไปคนถัดไป',
  }),
  // ── อาวุธ ──
  c({ id: 'crossbow', nameTh: null, nameEn: 'Zhuge Crossbow', category: 'weapon', range: 1, ability: 'ใช้การ์ดโจมตีได้ไม่จำกัดครั้ง', whenToUse: 'ติดตั้งในช่วงเล่นการ์ด', targeting: '—', example: 'มีโจมตี 3 ใบ → โจมตี 3 ครั้ง', caution: 'ระยะ 1 สั้นมาก', exceptions: '—', verificationNote: 'คลิปผู้แปลกล่าวถึงคล้าย "หน้าไม้กล" – รอตรวจสอบชื่อจากการ์ดจริง' }, false),
  c({ id: 'doubleswords', nameTh: null, nameEn: 'Gender Double Swords', category: 'weapon', range: 2, ability: 'โจมตีขุนพลต่างเพศ: เป้าหมายเลือกทิ้งการ์ดบนมือ 1 ใบ หรือให้คุณจั่ว 1', whenToUse: 'เมื่อโจมตี', targeting: '—', example: 'ชายโจมตีหญิง → อีกฝ่ายต้องเลือก', caution: '—', exceptions: '—' }, false),
  c({ id: 'qinggang', nameTh: null, nameEn: 'Black Pommel (Qinggang Sword)', category: 'weapon', range: 2, ability: 'การ์ดโจมตีของคุณไม่สนเกราะของเป้าหมาย', whenToUse: 'เมื่อโจมตี', targeting: '—', example: 'เป้าหมายมีค่ายกล 8 ทิศ ก็ใช้ไม่ได้', caution: '—', exceptions: '—' }, false),
  c({ id: 'greendragon', nameTh: null, nameEn: 'Green Dragon Crescent Blade', category: 'weapon', range: 3, ability: 'ถ้าเป้าหมายหลบ คุณลงการ์ดโจมตีใส่เป้าหมายเดิมต่อได้', whenToUse: 'หลังถูกหลบ', targeting: '—', example: 'โจมตี → ถูกหลบ → โจมตีอีก', caution: '—', exceptions: '—' }, false),
  c({ id: 'serpentspear', nameTh: 'ทวนอสรพิษ', nameEn: 'Serpent Spear', category: 'weapon', range: 3, ability: 'ใช้การ์ดบนมือ 2 ใบแทนการ์ดโจมตี 1 ใบ การ์ดโจมตีจะมีสีหรือดอกตามการ์ดที่ทิ้งเมื่อทั้งสองใบมีสีหรือดอกตรงกัน', whenToUse: 'เมื่อต้องใช้หรือลงการ์ดโจมตี', targeting: '—', example: 'ใช้ ♠ กับ ♣ → ได้การ์ดโจมตีสีดำที่ไม่มีดอก', caution: 'ถ้าสีหรือดอกไม่ตรงกัน จะไม่นับค่านั้น', exceptions: 'ใช้แทนการ์ดหลบไม่ได้', source: suppliedEquipmentSource, verificationNote: suppliedEquipmentNote }),
  c({ id: 'axe', nameTh: null, nameEn: 'Stone-Cleaving Axe', category: 'weapon', range: 3, ability: 'ถ้าเป้าหมายหลบ ทิ้งการ์ด 2 ใบ (มือ/อุปกรณ์) เพื่อให้โจมตีโดนอยู่ดี', whenToUse: 'หลังถูกหลบ', targeting: '—', example: 'ถูกหลบ → ทิ้ง 2 → ยังโดน', caution: 'ใช้การ์ดเยอะ', exceptions: '—', verificationNote: 'คลิปเรียกสั้น ๆ ว่า "ขวาน" – รอตรวจสอบชื่อเต็ม' }, false),
  c({ id: 'halberd', nameTh: null, nameEn: 'Sky Scorcher Halberd', category: 'weapon', range: 4, ability: 'ถ้าการ์ดโจมตีเป็นใบสุดท้ายบนมือ เลือกเป้าหมายได้ถึง 3 คน', whenToUse: 'เมื่อโจมตีด้วยใบสุดท้าย', targeting: 'สูงสุด 3 คน', example: 'เหลือโจมตีใบเดียว → ตีได้ถึง 3 คน', caution: '—', exceptions: '—', source: suppliedEquipmentSource, verificationNote: suppliedEquipmentNote }, false),
  c({ id: 'qilinbow', nameTh: 'ธนูกิเลน', nameEn: 'Kirin Bow', category: 'weapon', range: 5, ability: 'เมื่อการ์ดโจมตีของคุณสร้างความเสียหาย เลือกทิ้งพาหนะที่เป้าหมายติดตั้งอยู่ได้ 1 ใบ', whenToUse: 'หลังการ์ดโจมตีสร้างความเสียหาย', targeting: 'พาหนะของผู้ที่ได้รับความเสียหาย', example: 'โจมตีสร้างความเสียหาย → ทิ้งม้า +1 ของเป้าหมายได้', caution: 'ทิ้งได้เฉพาะพาหนะที่ติดตั้งอยู่', exceptions: '—', source: suppliedEquipmentSource, verificationNote: suppliedEquipmentNote }),
  c({ id: 'hangpingsword', nameTh: 'ดาบหางปิง', nameEn: 'Hangping Sword', category: 'weapon', range: 2, ex: true, ability: 'เมื่อการ์ดโจมตีของคุณกำลังจะสร้างความเสียหาย และเป้าหมายมีการ์ดบนมือ คุณสามารถเลือกไม่สร้างความเสียหาย แล้วเลือกทิ้งการ์ดของเป้าหมาย 2 ใบจากมือและ/หรือพื้นที่ติดอุปกรณ์', whenToUse: 'ก่อนที่การ์ดโจมตีจะสร้างความเสียหาย', targeting: 'ผู้ถูกโจมตีที่มีการ์ดบนมือ', example: 'แทนที่จะสร้างความเสียหาย เลือกทิ้งการ์ดบนมือ 1 ใบกับเกราะ 1 ใบของเป้าหมาย', caution: 'ใช้ความสามารถนี้ไม่ได้ถ้าเป้าหมายไม่มีการ์ดบนมือ', exceptions: '—', source: suppliedEquipmentSource, verificationNote: suppliedEquipmentNote }),
  // ── เกราะ ──
  c({ id: 'eighttrigrams', nameTh: 'ค่ายกล 8 ทิศ', nameEn: 'Eight Trigrams', category: 'armor', ability: 'เมื่อต้องใช้การ์ดหลบ ทำการตัดสินได้ ถ้าเป็นสีแดง ถือว่าใช้การ์ดหลบแล้ว', whenToUse: 'เมื่อถูกโจมตี', targeting: '—', example: 'ถูกโจมตี ไม่มีหลบ → ตัดสินได้ ♦ → หลบสำเร็จ', caution: 'ถ้าตัดสินเป็นดำ ยังลงการ์ดหลบจริงได้', exceptions: 'การ์ดหลบจากค่ายกล ใช้เป็นโจมตีด้วยทักษะจูล่งไม่ได้' }),
  c({ id: 'imperialshield', nameTh: 'โล่จักรพรรดิ', nameEn: 'Imperial Shield', category: 'armor', ex: true, ability: 'ทักษะติดตัว: การ์ดโจมตีดอก ♣ หรือ ♠ ไม่มีผลกับคุณ', whenToUse: 'มีผลอัตโนมัติขณะติดตั้งเกราะ', targeting: 'ตัวเอง', example: 'ถูกโจมตีด้วยการ์ดดอก ♣ → การ์ดโจมตีไม่มีผลกับคุณ', caution: 'ไม่ป้องกันการ์ดโจมตีดอก ♥ หรือ ♦', exceptions: 'อาวุธที่ทำให้เกราะไร้ผล เช่น กระบี่ชิงกัง ข้ามผลของโล่ได้', source: suppliedEquipmentSource, verificationNote: suppliedEquipmentNote }),
  // ── พาหนะ ──
  c({ id: 'horse-plus', nameTh: 'ม้า +1', nameEn: '+1 Horse', category: 'horse', horse: '+1', ability: 'ผู้อื่นมองคุณไกลขึ้น 1', whenToUse: 'ติดตั้งในช่วงเล่นการ์ด', targeting: '—', example: 'คนข้าง ๆ ไม่มีอาวุธ จะตีคุณไม่ถึง', caution: 'ติดได้ประเภทละ 1 ตัว', exceptions: '—', verificationNote: 'ภาพการ์ดเต็กเลาและเจ้าหวงเฟยเตี้ยนที่ผู้ใช้ส่งมาระบุ +1' }, false),
  c({ id: 'horse-minus', nameTh: 'ม้า −1', nameEn: '−1 Horse', category: 'horse', horse: '-1', ability: 'คุณมองผู้อื่นใกล้ขึ้น 1', whenToUse: 'ติดตั้งในช่วงเล่นการ์ด', targeting: '—', example: 'ตีคนที่ห่าง 2 ได้แม้ไม่มีอาวุธ', caution: 'ติดได้ประเภทละ 1 ตัว', exceptions: '—', verificationNote: 'ตี้หลูเป็นม้า −1 ตามหน้าการ์ดฉบับภาษาไทยที่ผู้ใช้ยืนยัน ภาพต้าหยวนและเซ็กเธาว์ที่ส่งมาก็ระบุ −1' }, false),
]

export const categoryLabels: Record<CardCategory, string> = {
  basic: 'การ์ดพื้นฐาน',
  trick: 'การ์ดอุบาย',
  weapon: 'อาวุธ',
  armor: 'เกราะ',
  horse: 'พาหนะ',
}
