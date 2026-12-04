const photos = import.meta.glob<string>('../card-photos/{cards,generals,roles}/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
  query: '?url',
})

export type CardCollection = 'cards' | 'generals' | 'roles'

// Labels read from contributor images, not verified names from the printed Thai edition.
export const suppliedCardNames: Readonly<Partial<Record<string, string>>> = {
  crossbow: 'หน้าไม้กล',
  doubleswords: 'กระบี่ชวงกู่',
  axe: 'ขวานก้วนสือ',
  greendragon: 'ง้าวมังกรเขียว',
  qinggang: 'กระบี่ชิงกัง',
  halberd: 'ทวนกรีดนภา',
}

export const horsePhotoSamples: Readonly<Partial<Record<string, readonly { id: string; name: string }[]>>> = {
  'horse-plus': [
    { id: 'horse-plus', name: 'เต็กเลา' },
    { id: 'horse-flyinglightning', name: 'เจ้าหวงเฟยเตี้ยน' },
  ],
  'horse-minus': [
    { id: 'horse-minus', name: 'ตี้หลู' },
    { id: 'horse-dayuan', name: 'ต้าหยวน' },
    { id: 'horse-redhare', name: 'เซ็กเธาว์ (ม้าแดง)' },
  ],
}

// Printed IDs on the contributor's enhanced images. These files skip the PDF scan filter.
export const enhancedGeneralCardCodes: Readonly<Partial<Record<string, string>>> = {
  zhugeliang: 'SHU 004',
  simayi: 'WEI 002',
  diaochan: 'QUN 003',
  lumeng: 'WU 003',
  zhangliao: 'WEI 004',
  luxun: 'WU 007',
  machao: 'SHU 006',
  ganning: 'WU 002',
  huaxiong: 'QUN 019',
  xiahoudun: 'WEI 003',
  guanyu: 'SHU 002',
  zhangfei: 'SHU 003',
  sunquan: 'WU 001',
  zhaoyun: 'SHU 005',
  caocao: 'WEI 001',
  liubei: 'SHU 001',
  huangyueying: 'SHU 007',
  lubu: 'QUN 002',
  huatuo: 'QUN 001',
  xuchu: 'WEI 005',
  zhenji: 'WEI 007',
  huanggai: 'WU 004',
  zhouyu: 'WU 005',
  guojia: 'WEI 006',
  sunshangxiang: 'WU 008',
  daqiao: 'WU 006',
  yuanshu: 'QUN 021',
}

export const enhancedGeneralCardNotes: Readonly<Partial<Record<string, string>>> = {
  luxun: 'ชื่อในภาพสะกดคลาดเคลื่อน การ์ดรหัส WU 007 คือ ลกซุน',
  zhaoyun: 'ชื่อในภาพสะกดคลาดเคลื่อน การ์ดรหัส SHU 005 คือ จูล่ง',
  huatuo: 'ภาพแสดงพลังชีวิต 4 หน่วย แต่ข้อมูลในคู่มือระบุ 3 หน่วย',
  xuchu: 'ชื่อในภาพสะกดคลาดเคลื่อน การ์ดรหัส WEI 005 คือ เคาทู',
  zhenji: 'ชื่อในภาพสะกดคลาดเคลื่อน การ์ดรหัส WEI 007 คือ เอียนสี ภาพแสดงพลังชีวิต 4 หน่วย แต่ข้อมูลในคู่มือระบุ 3 หน่วย',
  huanggai: 'ชื่อขุนพลและชื่อก๊กภาษาไทยในภาพคลาดเคลื่อน การ์ดรหัส WU 004 คือ อุยกาย แห่งง่อก๊ก',
  sunshangxiang: 'ชื่อในภาพสะกดคลาดเคลื่อน การ์ดรหัส WU 008 คือ ซุนซางเซียง แห่งง่อก๊ก',
  daqiao: 'ชื่อก๊กภาษาไทยในภาพคลาดเคลื่อน การ์ดรหัส WU 006 คือ ไต้เกี้ยว แห่งง่อก๊ก',
  yuanshu: 'ข้อความชื่อก๊กภาษาไทยในภาพคลาดเคลื่อน การ์ดรหัส QUN 021 คือ อ้วนสุด แห่งก๊กอิสระ',
}

export function cardPhoto(collection: CardCollection, id: string) {
  const filenames = ['webp', 'jpg', 'jpeg', 'png'].map((ext) => `../card-photos/${collection}/${id}.${ext}`)
  return filenames.map((filename) => photos[filename]).find(Boolean)
}

export const publisherPhotoSource = 'https://www.lanlalen.com/article/115/'

export const publisherPhotos = {
  roles: {
    src: 'https://dt.lnwfile.com/_/dt/_raw/88/i5/28.jpg',
    alt: 'ภาพถ่ายการ์ดบทบาทภาษาไทย เปรียบเทียบกล่อง Standard และ Travel',
    title: 'ภาพถ่ายการ์ดบทบาทจริง',
    note: 'ภาพนี้เปรียบเทียบการ์ดบทบาทของกล่อง Standard และ Travel',
  },
  generals: {
    src: 'https://dt.lnwfile.com/_/dt/_raw/s4/x8/2r.jpg',
    alt: 'ภาพถ่ายการ์ดขุนพลภาษาไทย 12 ใบที่เพิ่มใน Standard Edition',
    title: 'ภาพถ่ายการ์ดขุนพลจริง',
    note: 'ตัวอย่างขุนพล 12 คนที่เพิ่มในกล่อง Standard · กดชื่อขุนพลเพื่อดูคลิปตรงช่วงของแต่ละคน',
  },
  cards: {
    src: 'https://dt.lnwfile.com/_/dt/_raw/m4/fu/5d.jpg',
    alt: 'ภาพถ่ายรวมการ์ด WTK ภาษาไทย โดยการ์ดกล่อง Standard อยู่ด้านขวา',
    title: 'ภาพถ่ายการ์ดพิชัยยุทธจริง',
    note: 'ภาพรวมจากผู้จัดจำหน่าย กล่อง Standard อยู่ด้านขวา · การ์ดอุบายบางใบมีคลิปแสดงหน้าการ์ดในรายละเอียด',
  },
} satisfies Record<CardCollection, { src: string; alt: string; title: string; note: string }>

// Chapter start times in Lanlalen EP584, in seconds.
export const generalClips: Readonly<Partial<Record<string, number>>> = {
  liubei: 78, guanyu: 173, zhangfei: 204, zhugeliang: 223, zhaoyun: 318,
  machao: 376, huangyueying: 455, sunquan: 545, ganning: 651, lumeng: 674,
  huanggai: 717, zhouyu: 770, daqiao: 832, luxun: 897, sunshangxiang: 941,
  caocao: 1027, simayi: 1137, xiahoudun: 1223, zhangliao: 1274, xuchu: 1299,
  guojia: 1340, zhenji: 1404, huatuo: 1474, lubu: 1544, diaochan: 1580,
  huaxiong: 1739, yuanshu: 1817,
}

export const strategyClips: Readonly<Partial<Record<string, number>>> = {
  duel: 1955, exnihilo: 1987, steal: 2020, arrows: 2069, barbarians: 2107,
  peachgarden: 2125, harvest: 2134, borrowedsword: 2159, negate: 2211,
  acedia: 2265, lightning: 2325,
}

const videoId = 'VzpBAfn02Mg'

export const atPublisher = (start: number) => `https://www.youtube.com/watch?v=${videoId}&t=${start}s`
export const publisherEmbed = (start: number) => `https://www.youtube-nocookie.com/embed/${videoId}?start=${start}&autoplay=1`
