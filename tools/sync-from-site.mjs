/**
 * 从 onlywhx.online 的 base.css 抽取色板，生成 palette.json（单一色源）。
 *
 * 用法：
 *   node tools/sync-from-site.mjs [--site /var/lib/dsh/web/app/public/base.css]
 *
 * 只读站点色值，不写站点文件。派生令牌按固定规则计算，规则改动请改本文件，
 * 派生结果应始终可复现。
 *
 * 角色映射原则（与验收口径一致）：
 * - 底纸/墨字/苔绿/黏土直接取站点同名角色；
 * - 状态色（成功、告警、错误、琥珀）按角色派生，不逐值照抄；
 * - 树皮色在站点只定义未使用，此处按“深色容器底”角色取近黑暖调，不取站点浅棕。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const argSite = process.argv.indexOf('--site')
const SITE = argSite > -1 ? process.argv[argSite + 1] : '/var/lib/dsh/web/app/public/base.css'
const OUT = path.join(ROOT, 'palette.json')

const css = fs.readFileSync(SITE, 'utf8')

/** 取出某个选择器块内的自定义属性。 */
function readBlock(selector) {
  const start = css.indexOf(selector)
  if (start < 0) throw new Error(`base.css 找不到选择器 ${selector}`)
  const open = css.indexOf('{', start)
  const close = css.indexOf('}', open)
  const body = css.slice(open + 1, close)
  const vars = {}
  for (const m of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim()
  return vars
}

const light = readBlock(':root{')
const dark = readBlock('html[data-theme="dark"]{')

const pick = (b, k) => {
  const v = b[k]
  if (!v) throw new Error(`站点色板缺少 --${k}`)
  return v
}

/* ---------- 颜色计算 ---------- */
const rgb = (hex) => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const hex = (r, g, b) =>
  '#' + [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => {
  const [ar, ag, ab] = rgb(a)
  const [br, bg, bb] = rgb(b)
  return hex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t)
}
const rgbStr = (hexColor) => rgb(hexColor).join(' ')
const rgbaFrom = (hexColor, alpha) => {
  const [r, g, b] = rgb(hexColor)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
function toHsl(h) {
  let [r, g, b] = rgb(h).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let H = 0
  let S = 0
  if (d) {
    S = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) H = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) H = (b - r) / d + 2
    else H = (r - g) / d + 4
    H *= 60
  }
  return { h: H, s: S * 100, l: l * 100 }
}
function hsl2hex(h, s, l) {
  s /= 100
  l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return hex(f(0) * 255, f(8) * 255, f(4) * 255)
}
const rotate = (color, deg, satScale = 1, lightShift = 0) => {
  const { h, s, l } = toHsl(color)
  return hsl2hex((h + deg + 360) % 360, Math.max(0, Math.min(100, s * satScale)), Math.max(0, Math.min(100, l + lightShift)))
}
const darker = (color, amount) => rotate(color, 0, 1, -amount)
const lighter = (color, amount) => rotate(color, 0, 1, amount)

/* ---------- 色板构建 ---------- */
function build(mode) {
  const b = mode === 'dark' ? dark : light
  const paper = pick(b, 'paper')
  const paperHi = pick(b, 'paper-hi')
  const paperLo = pick(b, 'paper-lo')
  const ink = pick(b, 'ink')
  const ink2 = pick(b, 'ink-2')
  const ink3 = pick(b, 'ink-3')
  const moss = pick(b, 'moss')
  const mossDeep = pick(b, 'moss-deep')
  const sage = pick(b, 'sage')
  const clay = pick(b, 'clay')
  const accent = pick(b, 'accent')
  const ok = pick(b, 'ok')
  const warn = pick(b, 'warn')
  const line = pick(b, 'line')
  const line2 = pick(b, 'line-2')

  const isDark = mode === 'dark'
  // 站点深色块未定义 --on-moss，取暖白，不用纸底提亮（会发灰）。
  const onMoss = b['on-moss'] || '#f2ecdd'
  const amber = rotate(clay, 16, 1.02, 1)
  const solid = isDark ? '#000000' : '#ffffff'
  const shade = (c, t) => mix(c, solid, t)
  const codeBg = isDark ? mix(paper, '#000000', 0.22) : mix(paper, ink, 0.055)
  const codeBanner = isDark ? mix(paper, '#000000', 0.1) : mix(codeBg, ink, 0.05)
  const codeUnsel = isDark ? mix(paper, '#000000', 0.16) : mix(codeBg, '#ffffff', 0.3)
  const diffAdd = isDark ? mix(paper, ok, 0.14) : mix(paperHi, ok, 0.16)
  const diffDel = isDark ? mix(paper, clay, 0.14) : mix(paperHi, clay, 0.16)

  // 站点 --moss-deep 在深色里是深底填充色，直接当文字会看不见；
  // 深色模式按“文字层级”取叶色压暗一档，保持可见。
  const leafDeep = isDark ? darker(moss, 8) : mossDeep

  const t = {
    '--vd-paper': paper,
    '--vd-paper-hi': paperHi,
    '--vd-paper-lo': paperLo,
    '--vd-paper-deep': darker(paperLo, isDark ? 3 : 6),
    '--vd-ink': ink,
    '--vd-ink-soft': ink2,
    '--vd-ink-faint': ink3,
    '--vd-line': line,
    '--vd-line-soft': line.replace(/,\s*([\d.]+)\)$/, (_, a) => `, ${(Number(a) * 0.55).toFixed(3)})`),
    '--vd-line-strong': line2,
    '--vd-leaf': moss,
    '--vd-leaf-deep': leafDeep,
    '--vd-leaf-mid': sage,
    '--vd-leaf-soft': mix(paperHi, moss, 0.17),
    '--vd-dew': mix(sage, '#ffffff', isDark ? 0.3 : 0.28),
    '--vd-sheen': mix(sage, '#ffffff', isDark ? 0.42 : 0.3),
    '--vd-water': accent,
    '--vd-clay': clay,
    '--vd-clay-deep': isDark ? mix(clay, '#ffffff', 0.16) : darker(clay, 13),
    '--vd-amber': amber,
    '--vd-amber-deep': darker(amber, 15),
    '--vd-amber-bg': mix(paperHi, amber, isDark ? 0.14 : 0.12),
    '--vd-bark': isDark ? mix(paperLo, '#000000', 0.25) : darker(ink, 3),
    '--vd-bark-soft': isDark ? mix(paperLo, '#000000', 0.12) : mix(darker(ink, 3), '#ffffff', 0.05),
    '--vd-cream': onMoss,
    '--vd-card': paperHi,
    '--vd-card-hover': isDark ? mix(paperHi, '#ffffff', 0.04) : mix(paperHi, paperLo, 0.45),
    '--vd-dimmed': mix(ink3, paper, isDark ? 0.35 : 0.55),
    '--vd-code-bg': codeBg,
    '--vd-code-banner': codeBanner,
    '--vd-code-unsel': codeUnsel,
    '--vd-scroll': isDark ? mix(paper, '#ffffff', 0.08) : mix(paperLo, ink, 0.12),
    '--vd-scroll-hover': isDark ? mix(paper, '#ffffff', 0.16) : mix(paperLo, ink, 0.22),
    '--vd-diff-add-bg': diffAdd,
    '--vd-diff-add-gutter': isDark ? mix(paper, ok, 0.1) : mix(diffAdd, '#ffffff', 0.35),
    '--vd-diff-add-marker': isDark ? mix(ok, '#ffffff', 0.25) : darker(ok, 18),
    '--vd-diff-del-bg': diffDel,
    '--vd-diff-del-gutter': isDark ? mix(paper, clay, 0.1) : mix(diffDel, '#ffffff', 0.35),
    '--vd-diff-del-marker': isDark ? mix(clay, '#ffffff', 0.15) : darker(clay, 20),
    '--vd-toast-action': isDark ? mix(sage, '#ffffff', 0.2) : mix(sage, paperHi, 0.35),
    '--vd-bubble': isDark ? mix(paper, '#ffffff', 0.05) : mix(paperHi, clay, 0.1),
    '--vd-bubble-hi': isDark ? mix(paper, '#ffffff', 0.09) : mix(paperHi, clay, 0.16),
    '--vd-shadow': isDark ? '0 0 0' : '44 52 38',
    '--vd-leaf-rgb': rgbStr(moss),
    '--vd-clay-rgb': rgbStr(clay),
    '--vd-paper-rgb': rgbStr(paper),
    '--vd-dew-rgb': rgbStr(mix(sage, '#ffffff', 0.28)),
    '--vd-ink-rgb': rgbStr(ink),
    '--vd-ease': 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    '--vd-speed': '190ms',
    '--vd-serif':
      '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, "Songti SC", "Source Han Serif SC", "Noto Serif SC", serif',
    '--vd-sans': '"Optima", "Avenir Next", "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    '--vd-mono': '"SF Mono", "Cascadia Mono", "JetBrains Mono", Consolas, monospace',
    '--vd-moss': moss,
    '--vd-moss-deep': leafDeep,
    '--vd-moss-soft': mix(paperHi, moss, 0.17),
    '--vd-lichen': sage,
    '--vd-ochre': amber,
  }

  const hues = {
    neutral: Math.round(toHsl(paper).h),
    deepseek: Math.round(toHsl(moss).h),
    blue: Math.round(toHsl(accent).h),
    green: Math.round(toHsl(moss).h),
    amber: Math.round(toHsl(amber).h),
    red: Math.round(toHsl(clay).h),
    violet: 286,
  }

  return { site: { paper, ink, moss, sage, clay, accent, ok, warn, onMoss, line, line2 }, tokens: t, hues }
}

const lightPal = build('light')
const darkPal = build('dark')

const out = {
  meta: {
    source: SITE,
    captured: new Date().toISOString().slice(0, 10),
    note: '站点色板的单一色源；由 tools/sync-from-site.mjs 生成，勿手改派生值。',
    roles: '底纸/墨/苔/黏土取站点同名角色；状态色按角色派生；树皮色按深色容器底派生。',
  },
  light: lightPal,
  dark: darkPal,
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8')
const count = Object.keys(lightPal.tokens).length
console.log(`palette.json 已写入：${OUT}（昼 ${count} 项 / 夜 ${Object.keys(darkPal.tokens).length} 项）`)
console.log(`色相：${JSON.stringify(lightPal.hues)}`)
