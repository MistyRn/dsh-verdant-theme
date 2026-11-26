/**
 * 色板对比度校验：读取 palette.json，按 WCAG 2.1 计算关键配对。
 *
 * 用法：node tools/check-contrast.mjs
 * 退出码：0 全部达标；1 有配对低于阈值。
 *
 * 阈值依据：
 * - 正文与主文字 4.5:1（标题另按 7:1 复核）；
 * - 提示级（占位、时间戳、脚注）允许 3:1，但不得用于正文；
 * - 彩色强调（黏土、警告）按 3:1 守底，且只做强调与描边，不做正文。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const P = JSON.parse(fs.readFileSync(process.env.VD_PALETTE || path.join(ROOT, 'palette.json'), 'utf8'))

const lum = (hex) => {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const f = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const pairs = [
  ['正文 / 纸', '--vd-ink', '--vd-paper', 4.5],
  ['标题 / 纸', '--vd-ink', '--vd-paper', 7],
  ['次要文字 / 纸', '--vd-ink-soft', '--vd-paper', 4.5],
  ['苔绿链接 / 纸', '--vd-leaf', '--vd-paper', 4.5],
  ['深苔强调 / 纸', '--vd-leaf-deep', '--vd-paper', 4.5],
  ['黏土强调 / 纸', '--vd-clay', '--vd-paper', 3],
  ['黏土深字 / 纸', '--vd-clay-deep', '--vd-paper', 4.5],
  ['提示级 / 纸', '--vd-ink-faint', '--vd-paper', 3],
  ['正文 / 卡片', '--vd-ink', '--vd-paper-hi', 4.5],
  ['次要文字 / 卡片', '--vd-ink-soft', '--vd-paper-hi', 4.5],
  ['正文 / 叶底', '--vd-ink', '--vd-leaf-soft', 4.5],
  ['正文 / 琥珀底', '--vd-ink', '--vd-amber-bg', 4.5],
  ['亮字 / 深底', '--vd-cream', '--vd-bark', 4.5],
  ['叶字 / 卡片', '--vd-leaf', '--vd-paper-hi', 4.5],
]

let failed = 0
for (const mode of ['light', 'dark']) {
  const t = P[mode].tokens
  console.log(`\n${mode === 'light' ? '昼 · 晨光苗圃' : '夜 · 林下夜色'}`)
  for (const [label, fg, bg, min] of pairs) {
    if (!t[fg] || !t[bg]) continue
    const r = ratio(t[fg], t[bg])
    const ok = r >= min
    if (!ok) failed += 1
    console.log(`${ok ? '✓' : '✗'} ${label.padEnd(18)} ${r.toFixed(2)}:1  阈值 ${min}  (${t[fg]} on ${t[bg]})`)
  }
}

if (failed) {
  console.error(`\n有 ${failed} 项低于阈值，请调 palette 派生规则后重生成。`)
  process.exit(1)
}
console.log('\n全部达标。')
