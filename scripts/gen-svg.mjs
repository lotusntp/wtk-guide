// Generates original SVG illustrations (no official card art is reproduced).
// Run: node scripts/gen-svg.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets')
const out = (p, s) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), s) }

const generals = [
  ['liubei', 'shu', 'เล่า'], ['guanyu', 'shu', 'กวน'], ['zhangfei', 'shu', 'เตียว'], ['zhugeliang', 'shu', 'จู'], ['zhaoyun', 'shu', 'จู'], ['machao', 'shu', 'ม้า'], ['huangyueying', 'shu', 'หวง'],
  ['sunquan', 'wu', 'ซุน'], ['ganning', 'wu', 'กำ'], ['lumeng', 'wu', 'ลิ'], ['huanggai', 'wu', 'อุย'], ['zhouyu', 'wu', 'จิว'], ['daqiao', 'wu', 'ไต้'], ['luxun', 'wu', 'ลก'], ['sunshangxiang', 'wu', 'ซุน'],
  ['caocao', 'wei', 'โจ'], ['simayi', 'wei', 'ซุ'], ['xiahoudun', 'wei', 'แฮ'], ['zhangliao', 'wei', 'เตียว'], ['xuchu', 'wei', 'เคา'], ['guojia', 'wei', 'กุย'], ['zhenji', 'wei', 'เอียน'],
  ['huatuo', 'qun', 'ฮัว'], ['lubu', 'qun', 'ลิ'], ['diaochan', 'qun', 'เตียว'], ['huaxiong', 'qun', 'ฮัว'], ['yuanshu', 'qun', 'อ้วน'],
]
const fc = { wei: ['#1e3a66', '#5b8bd0', '魏'], shu: ['#5c1a12', '#d0644a', '蜀'], wu: ['#173f27', '#5fb37c', '吳'], qun: ['#3a3630', '#a39d91', '群'] }

// deterministic pseudo-random helmet/plume variety
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

for (const [id, f, short] of generals) {
  const [dark, light, glyph] = fc[f]
  const h = hash(id)
  const plume = h % 3
  const female = ['huangyueying', 'daqiao', 'sunshangxiang', 'zhenji', 'diaochan'].includes(id)
  const head = female
    ? `<path d="M70 92c0-24 14-40 30-40s30 16 30 40c0 10-4 20-10 26H80c-6-6-10-16-10-26z" fill="${dark}" opacity=".9"/><circle cx="100" cy="46" r="14" fill="${dark}"/><path d="M86 46h28" stroke="${light}" stroke-width="3"/>`
    : `<path d="M72 90c0-22 12-38 28-38s28 16 28 38v8H72z" fill="${dark}" opacity=".9"/><path d="M66 70c6-22 20-34 34-34s28 12 34 34z" fill="${light}" opacity=".85"/>` +
      (plume === 0 ? `<path d="M100 36c4-14 14-22 26-24-6 8-10 16-12 26z" fill="#a3271f"/>` : plume === 1 ? `<path d="M100 36V10" stroke="#a3271f" stroke-width="6" stroke-linecap="round"/>` : `<path d="M84 38l-14-20M116 38l14-20" stroke="${light}" stroke-width="4" stroke-linecap="round"/>`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" role="img"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}" stop-opacity=".35"/><stop offset="1" stop-color="#141210"/></linearGradient></defs><rect width="200" height="240" rx="14" fill="#1d1a17"/><rect width="200" height="240" rx="14" fill="url(#g)"/><rect x="6" y="6" width="188" height="228" rx="10" fill="none" stroke="#b8924a" stroke-width="2" opacity=".7"/><text x="100" y="196" font-size="120" text-anchor="middle" fill="${light}" opacity=".12" font-family="serif">${glyph}</text>${head}<path d="M52 170c6-34 26-54 48-54s42 20 48 54z" fill="${dark}"/><path d="M80 130l20 20 20-20" stroke="#b8924a" stroke-width="3" fill="none"/><rect x="60" y="182" width="80" height="34" rx="6" fill="#a3271f"/><text x="100" y="206" font-size="18" text-anchor="middle" fill="#faf6ee" font-family="Sarabun, sans-serif" font-weight="700">${short}</text></svg>`
  out(`generals/${id}.svg`, svg)
}

const cardIcons = {
  basic: ['#a3271f', '<path d="M100 50l14 60-14 50-14-50z" fill="#e3c88a"/><path d="M80 112h40" stroke="#e3c88a" stroke-width="6"/>'],
  trick: ['#4a3a6b', '<path d="M60 70h80v100H60z" fill="#e3c88a" opacity=".9"/><path d="M60 70c-10 0-10 16 0 16M140 154c10 0 10 16 0 16" stroke="#e3c88a" stroke-width="5" fill="none"/><path d="M78 96h44M78 114h44M78 132h30" stroke="#4a3a6b" stroke-width="5"/>'],
  weapon: ['#5c1a12', '<path d="M60 160L140 60" stroke="#e3c88a" stroke-width="8" stroke-linecap="round"/><path d="M128 52l20 4-4 20z" fill="#e3c88a"/><path d="M62 140l20 20" stroke="#a3271f" stroke-width="8"/>'],
  armor: ['#1e3a66', '<path d="M100 50l48 18v36c0 34-22 56-48 66-26-10-48-32-48-66V68z" fill="#e3c88a"/><path d="M100 70v80M70 100h60" stroke="#1e3a66" stroke-width="5"/>'],
  horse: ['#173f27', '<path d="M60 160c0-40 20-70 50-80l16-22 6 24c14 8 20 22 16 30l-14-4-10 14v38" stroke="#e3c88a" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'],
}
for (const [k, [bg, icon]] of Object.entries(cardIcons)) {
  out(`cards/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" role="img"><rect width="200" height="220" rx="14" fill="${bg}"/><rect x="8" y="8" width="184" height="204" rx="10" fill="none" stroke="#e3c88a" stroke-width="2" opacity=".6"/>${icon}</svg>`)
}

// Fallback role illustrations (used if raster images are missing)
const roles = { emperor: ['#8f6f33', '#e3c88a'], loyalist: ['#1e3a66', '#7fa6dd'], rebel: ['#7e1b15', '#e0705f'], renegade: ['#3b2552', '#a98bd0'] }
for (const [k, [d, l]] of Object.entries(roles)) {
  out(`roles/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img"><defs><radialGradient id="r"><stop offset="0" stop-color="${l}" stop-opacity=".6"/><stop offset="1" stop-color="#141210"/></radialGradient></defs><rect width="400" height="400" fill="url(#r)"/><circle cx="200" cy="140" r="46" fill="${d}"/><path d="M110 340c10-90 46-140 90-140s80 50 90 140z" fill="${d}"/><path d="M150 100l20-34 30 26 30-26 20 34" stroke="${l}" stroke-width="8" fill="none"/></svg>`)
}

// Illustrations: seating diagram decoration & background pattern
out('backgrounds/pattern.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><path d="M0 40h20v-20h20v40h20v-20h20" fill="none" stroke="#b8924a" stroke-opacity=".08" stroke-width="2"/></svg>`)
out('illustrations/scroll.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 120" role="img"><rect x="30" y="20" width="240" height="80" fill="#f3ead8"/><rect x="14" y="12" width="20" height="96" rx="8" fill="#7e1b15"/><rect x="266" y="12" width="20" height="96" rx="8" fill="#7e1b15"/><path d="M60 50h180M60 70h140" stroke="#8f6f33" stroke-width="5"/></svg>`)
out('illustrations/seat.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" role="img"><rect width="200" height="240" fill="#2a2520"/><circle cx="100" cy="92" r="34" fill="#3a332b"/><path d="M40 210c8-48 32-74 60-74s52 26 60 74z" fill="#3a332b"/><text x="100" y="108" font-size="44" text-anchor="middle" fill="#b8924a" font-family="serif">?</text></svg>`)
out('../favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1d1a17"/><rect x="6" y="6" width="52" height="52" rx="8" fill="none" stroke="#d4b06a" stroke-width="3"/><path d="M20 46L44 18M38 18h8v8" stroke="#c2453a" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`)
console.log('svg assets generated')
