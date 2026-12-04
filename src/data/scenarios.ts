import type { RoleId, Scenario } from './types'

const p = (id: string, name: string, role: RoleId, alive: boolean, hp: number) => ({ id, name, role, alive, hp })

export const scenarios: Scenario[] = [
  {
    id: 'emperor-dies-loyalist-alive',
    title: 'จักรพรรดิตาย แต่ผู้ภักดียังอยู่',
    description: 'กบฏโจมตีจักรพรรดิจนเสียชีวิต ขณะที่ผู้ภักดียังมีพลังชีวิตเต็ม',
    players: [p('a', 'เล่าปี่', 'emperor', false, 0), p('b', 'กวนอู', 'loyalist', true, 4), p('c', 'ลิโป้', 'rebel', true, 2), p('d', 'โจโฉ', 'rebel', false, 0), p('e', 'เตียวเสี้ยน', 'renegade', true, 3)],
  },
  {
    id: 'loyalists-dead-emperor-wins',
    title: 'ผู้ภักดีตายหมด แต่จักรพรรดิชนะ',
    description: 'ผู้ภักดีพลีชีพไปก่อน แต่จักรพรรดิกำจัดกบฏและผู้ทรยศได้หมด',
    players: [p('a', 'ซุนกวน', 'emperor', true, 1), p('b', 'จิวยี่', 'loyalist', false, 0), p('c', 'เคาทู', 'rebel', false, 0), p('d', 'ม้าเฉียว', 'rebel', false, 0), p('e', 'ฮัวโต๋', 'renegade', false, 0)],
  },
  {
    id: 'rebels-dead-renegade-alive',
    title: 'กบฏตายหมด แต่ผู้ทรยศยังอยู่',
    description: 'ฝ่ายจักรพรรดิกำจัดกบฏได้หมด แต่ผู้ทรยศยังซ่อนตัวอยู่',
    players: [p('a', 'โจโฉ', 'emperor', true, 3), p('b', 'แฮหัวตุ้น', 'loyalist', true, 2), p('c', 'กำเหลง', 'rebel', false, 0), p('d', 'จูล่ง', 'rebel', false, 0), p('e', 'กุยแก', 'renegade', true, 3)],
  },
  {
    id: 'renegade-kills-emperor-early',
    title: 'ผู้ทรยศฆ่าจักรพรรดิ แต่ยังมีผู้เล่นอื่นรอด',
    description: 'ผู้ทรยศใจร้อน ลงมือกับจักรพรรดิก่อนกำจัดกบฏหมด',
    players: [p('a', 'เล่าปี่', 'emperor', false, 0), p('b', 'เตียวหุย', 'loyalist', false, 0), p('c', 'ลิบอง', 'rebel', true, 1), p('d', 'ซุมาอี้', 'rebel', false, 0), p('e', 'ลิโป้', 'renegade', true, 2)],
  },
  {
    id: 'renegade-duel',
    title: 'ผู้ทรยศดวล 1 vs 1 กับจักรพรรดิ',
    description: 'เหลือเพียงจักรพรรดิกับผู้ทรยศ — เกมยังไม่จบ ต้องสู้กันต่อ',
    players: [p('a', 'ซุนกวน', 'emperor', true, 2), p('b', 'ไต้เกี้ยว', 'loyalist', false, 0), p('c', 'กวนอู', 'rebel', false, 0), p('d', 'อุยกาย', 'rebel', false, 0), p('e', 'เอียนสี', 'renegade', true, 2)],
  },
  {
    id: 'renegade-wins',
    title: 'ผู้ทรยศกำจัดจักรพรรดิเป็นคนสุดท้าย',
    description: 'หลังจากดวล 1 ต่อ 1 ผู้ทรยศเป็นฝ่ายชนะ',
    players: [p('a', 'ซุนกวน', 'emperor', false, 0), p('b', 'ไต้เกี้ยว', 'loyalist', false, 0), p('c', 'กวนอู', 'rebel', false, 0), p('d', 'อุยกาย', 'rebel', false, 0), p('e', 'เอียนสี', 'renegade', true, 1)],
  },
  {
    id: 'renegade-dies',
    title: 'ผู้ทรยศเสียชีวิตก่อนจบเกม',
    description: 'ผู้ทรยศถูกจับได้และถูกกำจัด เกมยังดำเนินต่อระหว่างฝ่ายจักรพรรดิกับกบฏ',
    players: [p('a', 'โจโฉ', 'emperor', true, 3), p('b', 'เตียวเลี้ยว', 'loyalist', true, 2), p('c', 'ฮัวหยง', 'rebel', true, 4), p('d', 'จูกัดเหลียง', 'rebel', false, 0), p('e', 'ลกซุน', 'renegade', false, 0)],
  },
]
