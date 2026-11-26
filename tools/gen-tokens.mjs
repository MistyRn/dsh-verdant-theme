/**
 * 从宿主既有令牌表生成 verdant 的完整令牌块。
 * 输入：
 *   1. palette.json —— 站点色板的单一色源（由 tools/sync-from-site.mjs 生成）；
 *   2. tools/host-tokens.css —— 只借宿主令牌名与明暗关系，不借视觉。
 * 输出：src/tokens.css —— 两套（昼/夜）完整变量表。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = process.env.VD_REF || path.join(ROOT, 'tools', 'host-tokens.css')
const PALETTE = process.env.VD_PALETTE || path.join(ROOT, 'palette.json')
const text = fs.readFileSync(SRC, 'utf8').split(/\r?\n/)
const P = JSON.parse(fs.readFileSync(PALETTE, 'utf8'))

const lightBlock = text.slice(14, 315)
const darkBlock = text.slice(315, 597)

function toHsl(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let H = 0, S = 0
  const L = (max + min) / 2
  const d = max - min
  if (d) {
    S = L > .5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) H = ((g - b) / d + (g < b ? 6 : 0))
    else if (max === g) H = (b - r) / d + 2
    else H = (r - g) / d + 4
    H *= 60
  }
  return { h: H, s: S * 100, l: L * 100 }
}

function hslHex({ h, s, l }) {
  s /= 100; l /= 100
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const to = x => Math.round(x * 255).toString(16).padStart(2, '0')
  return '#' + to(f(0)) + to(f(8)) + to(f(4))
}

const groupRule = (name, hues) => {
  if (name.includes('neutral-bluish') || name.includes('neutral-')) return { h: hues.neutral, s: (s) => Math.min(9, Math.max(3, s * 0.5)) }
  if (name.includes('deepseek')) return { h: hues.deepseek, s: (s) => Math.min(34, Math.max(12, s * 0.85)) }
  if (name.includes('blue')) return { h: hues.blue, s: (s) => Math.min(26, Math.max(8, s * 0.75)) }
  if (name.includes('green')) return { h: hues.green, s: (s) => Math.min(40, Math.max(16, s * 1.0)) }
  if (name.includes('amber')) return { h: hues.amber, s: (s) => Math.min(52, Math.max(20, s * 0.95)) }
  if (name.includes('red')) return { h: hues.red, s: (s) => Math.min(48, Math.max(20, s * 0.9)) }
  if (name.includes('violet')) return { h: hues.violet, s: (s) => Math.min(18, Math.max(8, s * 0.7)) }
  return null
}

function recolor(value, name, hues) {
  const m = value.match(/^#([0-9a-fA-F]{3,8})$/)
  if (m) {
    const hsl = toHsl(value)
    const rule = groupRule(name, hues)
    if (!rule) return value
    return hslHex({ h: rule.h, s: rule.s(hsl.s), l: hsl.l })
  }
  const a = value.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/)
  if (a) {
    const hsl = toHsl('#' + [1, 2, 3].map(i => Number(a[i]).toString(16).padStart(2, '0')).join(''))
    const rule = groupRule(name, hues)
    const hex = rule ? hslHex({ h: rule.h, s: rule.s(hsl.s), l: hsl.l }) : '#' + [1, 2, 3].map(i => Number(a[i]).toString(16).padStart(2, '0')).join('')
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${a[4]})`
  }
  return value
}

const VALUE = {
  // 浅色里的直写色 → 新调色板变量
  '#f8f3e6': 'var(--vd-card)',
  '#f2ecdb': 'var(--vd-card-hover)',
  '#fffdf6': 'var(--vd-paper-hi)',
  '#cfc7ae': 'var(--vd-ink-faint)',
  '#a79f88': 'var(--vd-ink-faint)',
  '#b4a98f': 'var(--vd-paper-deep)',
  '#d6cbb4': 'var(--vd-paper-deep)',
  '#7a715e': 'var(--vd-ink-faint)',
  '#4b5d44': 'var(--vd-leaf-deep)',
  '#8b6231': 'var(--vd-amber-deep)',
  '#7c4f3c': 'var(--vd-clay-deep)',
  '#4a443a': 'var(--vd-ink-soft)',
  '#8a4c37': 'var(--vd-clay-deep)',
  '#43583c': 'var(--vd-leaf-deep)',
  '#6f8467': 'var(--vd-leaf-mid)',
  '#c9c0ac': 'var(--vd-dimmed)',
  '#35312a': 'var(--vd-ink)',
  '#ece5d3': 'var(--vd-code-bg)',
  '#e4dbc7': 'var(--vd-code-banner)',
  '#e8e1cf': 'var(--vd-code-unsel)',
  '#d8cfba': 'var(--vd-scroll)',
  '#b9ad94': 'var(--vd-scroll-hover)',
  '#6f8168': 'var(--vd-leaf-mid)',
  '#c9775c': 'var(--vd-clay)',
  '#c4b9a0': 'var(--vd-dimmed)',
  '#4f6b4c': 'var(--vd-leaf-deep)',
  '#7f9a72': 'var(--vd-leaf-mid)',
  '#e5eedd': 'var(--vd-leaf-soft)',
  '#8f6626': 'var(--vd-amber-deep)',
  '#b4802f': 'var(--vd-amber)',
  '#c99a4c': 'var(--vd-amber)',
  '#f4e8ce': 'var(--vd-amber-bg)',
  '#e9f0e2': 'var(--vd-diff-add-bg)',
  '#eff4ea': 'var(--vd-diff-add-gutter)',
  '#4f7a45': 'var(--vd-diff-add-marker)',
  '#f6e5de': 'var(--vd-diff-del-bg)',
  '#faeee9': 'var(--vd-diff-del-gutter)',
  '#a34a33': 'var(--vd-diff-del-marker)',
  '#b9d2a8': 'var(--vd-toast-action)',
  '#efe6d4': 'var(--vd-bubble)',
  '#e2d6bd': 'var(--vd-bubble-hi)',
}

const RGBA = {
  'rgba(30, 24, 12, 0.26)': 'rgb(var(--vd-shadow) / 0.26)',
  'rgba(30, 24, 12, 0.13)': 'rgb(var(--vd-shadow) / 0.13)',
  'rgba(30, 24, 12, 0.46)': 'rgb(var(--vd-shadow) / 0.46)',
  'rgba(18, 15, 8, 0.88)': 'rgb(var(--vd-shadow) / 0.88)',
  'rgba(251, 247, 236, 0.72)': 'color-mix(in srgb, var(--vd-paper-hi) 72%, transparent)',
  'rgba(66, 56, 38, 0.06)': 'rgb(var(--vd-shadow) / 0.06)',
  'rgba(51, 48, 31, 0.5)': 'rgb(var(--vd-shadow) / 0.5)',
  'rgba(31, 31, 31, 0.32)': 'rgb(var(--vd-shadow) / 0.32)',
  'rgba(51, 48, 31, 0.62)': 'rgb(var(--vd-shadow) / 0.62)',
  'rgba(55, 74, 47, 0.13)': 'rgb(var(--vd-leaf-rgb) / 0.13)',
  'rgba(55, 74, 47, 0.16)': 'rgb(var(--vd-leaf-rgb) / 0.16)',
  'rgba(158, 68, 48, 0.07)': 'rgb(var(--vd-clay-rgb) / 0.07)',
  'rgba(55, 74, 47, 0.06)': 'rgb(var(--vd-leaf-rgb) / 0.06)',
  'rgba(55, 74, 47, 0.05)': 'rgb(var(--vd-leaf-rgb) / 0.05)',
  'rgba(35, 33, 27, 0.28)': 'rgb(var(--vd-shadow) / 0.28)',
  'rgba(55, 74, 47, 0.08)': 'rgb(var(--vd-leaf-rgb) / 0.08)',
  'rgba(51, 48, 31, 0.08)': 'rgb(var(--vd-shadow) / 0.08)',
  'rgba(250, 246, 235, 0.82)': 'color-mix(in srgb, var(--vd-paper-hi) 82%, transparent)',
  'rgba(246, 241, 228, 0.94)': 'color-mix(in srgb, var(--vd-paper-hi) 94%, transparent)',
  'rgba(240, 234, 210, 0.17)': 'rgb(var(--vd-paper-rgb) / 0.17)',
  'rgba(240, 234, 210, 0.1)': 'rgb(var(--vd-paper-rgb) / 0.1)',
  'rgba(240, 234, 210, 0.26)': 'rgb(var(--vd-paper-rgb) / 0.26)',
  'rgba(168, 196, 147, 0.1)': 'rgb(var(--vd-dew-rgb) / 0.1)',
  'rgba(168, 196, 147, 0.16)': 'rgb(var(--vd-dew-rgb) / 0.16)',
  'rgba(208, 140, 108, 0.16)': 'rgb(var(--vd-clay-rgb) / 0.16)',
  'rgba(185, 111, 82, 0.1)': 'rgb(var(--vd-clay-rgb) / 0.1)',
  'rgba(6, 8, 4, 0.52)': 'rgb(var(--vd-shadow) / 0.52)',
  'rgba(6, 8, 4, 0.24)': 'rgb(var(--vd-shadow) / 0.24)',
  'rgba(6, 8, 4, 0.56)': 'rgb(var(--vd-shadow) / 0.56)',
  'rgba(4, 5, 3, 0.9)': 'rgb(var(--vd-shadow) / 0.9)',
  'rgba(21, 23, 15, 0.72)': 'rgb(var(--vd-shadow) / 0.72)',
}

const palette = (mode) => P[mode].tokens
const HUES = { light: P.light.hues, dark: P.dark.hues }

function buildBlock(lines, mode) {
  const pal = palette(mode)
  const hues = HUES[mode]
  const out = []
  out.push(`  /* verdant · ${mode === 'dark' ? '林下夜色' : '晨光苗圃'}（站点色板） */`)
  for (const [k, v] of Object.entries(pal)) out.push(`  ${k}: ${v};` + (k.startsWith('--vd-') ? '' : ' !important'))
  for (const raw of lines) {
    const line = raw.trim()
    if (!line.startsWith('--dsw-')) continue
    const m = line.match(/^(--[a-z0-9-]+):\s*(.+?);?$/)
    if (!m) continue
    let name = m[1], value = m[2].replace(/;?$/, '')
    if (name.startsWith('--og-')) continue
    value = value.replaceAll('var(--og-', 'var(--vd-')
    // 直写色替换
    for (const [oldV, newV] of Object.entries(VALUE)) {
      if (value === oldV) value = newV
    }
    for (const [oldV, newV] of Object.entries(RGBA)) {
      if (value === oldV) value = newV
    }
    if (name.includes('static-')) value = recolor(value, name, hues)
    out.push(`  ${name}: ${value} !important;`)
  }
  return out.join('\n')
}

const lightOverrides = `
  /* —— 语义直写色：归位到新调色板 —— */
  --dsw-alias-card-tile-fill: color-mix(in srgb, var(--vd-paper-hi) 52%, transparent) !important;
  --dsw-alias-hovercard-state-error: var(--vd-clay) !important;
  --dsw-alias-code-diff-added: rgb(var(--vd-leaf-rgb) / 0.1) !important;
  --dsw-alias-code-diff-deleted: rgb(var(--vd-clay-rgb) / 0.08) !important;
  --dsw-specific-sidebar-fill: var(--vd-paper-lo) !important;
  --dsw-specific-sidebar-nav-item-active-accent: color-mix(in srgb, var(--vd-leaf) 22%, transparent) !important;
  --dsw-alias-label-deep-diving: var(--vd-leaf-deep) !important;
  --dsw-alias-label-deep-diving-shimmer: var(--vd-leaf-mid) !important;
  --dsw-alias-link: var(--vd-clay-deep) !important;
`

const darkOverrides = `
  /* —— 语义直写色：夜色里也归位 —— */
  --dsw-alias-bg-layer-1: var(--vd-card) !important;
  --dsw-alias-bg-layer-2: var(--vd-paper-hi) !important;
  --dsw-alias-bg-layer-3: var(--vd-card-hover) !important;
  --dsw-alias-bg-skeleton: rgb(var(--vd-ink-rgb) / 0.06) !important;
  --dsw-alias-border-inverted2: rgb(var(--vd-ink-rgb) / 0.08) !important;
  --dsw-alias-border-inverted: rgb(var(--vd-ink-rgb) / 0.06) !important;
  --dsw-alias-button-floating-hover: var(--vd-card-hover) !important;
  --dsw-alias-button-ghost-active-hover: var(--vd-card-hover) !important;
  --dsw-alias-button-tool-bar-fill: rgb(var(--vd-shadow) / 0.6) !important;
  --dsw-alias-button-tool-bar-fill-invisible: rgb(var(--vd-shadow) / 0.4) !important;
  --dsw-alias-button-tool-bar-hover: rgb(var(--vd-shadow) / 0.72) !important;
  --dsw-alias-card-fill: var(--vd-card) !important;
  --dsw-alias-card-fill-hover: var(--vd-card-hover) !important;
  --dsw-alias-card-tile-fill: color-mix(in srgb, var(--vd-paper-hi) 6%, transparent) !important;
  --dsw-alias-hovercard-bg: var(--vd-bark-soft) !important;
  --dsw-alias-hovercard-label-secondary: var(--vd-ink-soft) !important;
  --dsw-alias-hovercard-label-tertiary: var(--vd-ink-faint) !important;
  --dsw-alias-hovercard-state-error: var(--vd-clay) !important;
  --dsw-alias-illustration-background: var(--vd-paper-hi) !important;
  --dsw-alias-illustration-backing: var(--vd-card) !important;
  --dsw-alias-illustration-detail: var(--vd-dimmed) !important;
  --dsw-alias-illustration-inset: var(--vd-card-hover) !important;
  --dsw-alias-illustration-shadow: var(--vd-paper-lo) !important;
  --dsw-alias-illustration-surface: var(--vd-card) !important;
  --dsw-alias-interactive-bg-active: rgb(var(--vd-ink-rgb) / 0.13) !important;
  --dsw-alias-interactive-bg-hover-accent: rgb(var(--vd-ink-rgb) / 0.18) !important;
  --dsw-alias-interactive-bg-hover-danger: rgb(var(--vd-clay-rgb) / 0.14) !important;
  --dsw-alias-interactive-bg-hover-solid: var(--vd-card-hover) !important;
  --dsw-alias-interactive-bg-hover: rgb(var(--vd-ink-rgb) / 0.07) !important;
  --dsw-alias-json-tree-hover: rgb(var(--vd-ink-rgb) / 0.06) !important;
  --dsw-alias-json-tree-icon: var(--vd-ink-faint) !important;
  --dsw-alias-json-tree-keyword: var(--vd-leaf) !important;
  --dsw-alias-json-tree-number: var(--vd-amber) !important;
  --dsw-alias-json-tree-property: var(--vd-clay) !important;
  --dsw-alias-json-tree-punctuation: var(--vd-ink-soft) !important;
  --dsw-alias-json-tree-string: var(--vd-clay) !important;
  --dsw-alias-label-deep-diving: var(--vd-leaf) !important;
  --dsw-alias-label-deep-diving-shimmer: var(--vd-leaf-mid) !important;
  --dsw-alias-label-dimmed: var(--vd-dimmed) !important;
  --dsw-alias-label-primary-dimmed: var(--vd-ink) !important;
  --dsw-alias-label-primary-foreground: var(--vd-bark) !important;
  --dsw-alias-label-primary-inverted: var(--vd-bark) !important;
  --dsw-alias-label-shimmer: rgb(var(--vd-ink-rgb) / 0.42) !important;
  --dsw-alias-markdown-citation: var(--vd-paper-hi) !important;
  --dsw-alias-markdown-code-block: var(--vd-code-bg) !important;
  --dsw-alias-markdown-code-block-banner: var(--vd-code-banner) !important;
  --dsw-alias-markdown-code-segment-selected: var(--vd-card-hover) !important;
  --dsw-alias-markdown-code-segment-unselected: var(--vd-code-bg) !important;
  --dsw-alias-markdown-inline-code: var(--vd-code-bg) !important;
  --dsw-alias-markdown-placeholder: var(--vd-paper-hi) !important;
  --dsw-alias-scrollbar-bg-l1: var(--vd-scroll) !important;
  --dsw-alias-scrollbar-bg-l2: var(--vd-scroll) !important;
  --dsw-alias-scrollbar-hover-l1: var(--vd-scroll-hover) !important;
  --dsw-alias-scrollbar-hover-l2: var(--vd-scroll-hover) !important;
  --dsw-alias-state-error-secondary: var(--vd-clay) !important;
  --dsw-alias-state-idle-primary: var(--vd-dimmed) !important;
  --dsw-alias-state-success-secondary: var(--vd-leaf-mid) !important;
  --dsw-alias-state-warn-primary: var(--vd-amber) !important;
  --dsw-alias-state-warn-tertiary: var(--vd-amber-bg) !important;
  --dsw-alias-code-diff-added: rgb(var(--vd-leaf-rgb) / 0.14) !important;
  --dsw-alias-code-diff-deleted: rgb(var(--vd-clay-rgb) / 0.14) !important;
  --dsw-alias-file-diff-added-bg: var(--vd-diff-add-bg) !important;
  --dsw-alias-file-diff-added-gutter: var(--vd-diff-add-gutter) !important;
  --dsw-alias-file-diff-added-marker: var(--vd-diff-add-marker) !important;
  --dsw-alias-file-diff-deleted-bg: var(--vd-diff-del-bg) !important;
  --dsw-alias-file-diff-deleted-gutter: var(--vd-diff-del-gutter) !important;
  --dsw-alias-file-diff-deleted-marker: var(--vd-diff-del-marker) !important;
  --dsw-alias-switch-thumb: var(--vd-paper-hi) !important;
  --dsw-alias-toast-bg: var(--vd-bark-soft) !important;
  --dsw-alias-toast-action: var(--vd-dew) !important;
  --dsw-alias-tooltip-bg: var(--vd-bark-soft) !important;
  --dsw-alias-tooltip-key-bg: color-mix(in srgb, var(--vd-bark-soft), #fff 16%) !important;
  --dsw-alias-turn-trigger-bg: var(--vd-code-bg) !important;
  --dsw-alias-turn-trigger-bg-hover: rgb(var(--vd-ink-rgb) / 0.07) !important;
  --dsw-specific-bubble: var(--vd-bubble) !important;
  --dsw-specific-bubble-highlight: var(--vd-bubble-hi) !important;
  --dsw-specific-file-upload-track: rgb(var(--vd-shadow) / 0.12) !important;
  --dsw-specific-guide-hero: var(--vd-leaf-soft) !important;
  --dsw-specific-input-major: var(--vd-paper-hi) !important;
  --dsw-specific-login-input: var(--vd-paper-hi) !important;
  --dsw-specific-menu: color-mix(in srgb, var(--vd-paper-hi) 86%, transparent) !important;
  --dsw-alias-menu-group-header-fill: color-mix(in srgb, var(--vd-paper-hi) 95%, transparent) !important;
  --dsw-specific-selector: var(--vd-code-bg) !important;
  --dsw-specific-sidebar-fill: var(--vd-paper-lo) !important;
  --dsw-specific-sidebar-nav-item-active: var(--vd-leaf-soft) !important;
  --dsw-specific-sidebar-nav-item-active-accent: color-mix(in srgb, var(--vd-leaf) 26%, transparent) !important;
  --dsw-specific-tip: var(--vd-leaf-soft) !important;
`

const css = `/* ============================================================================
 * verdant — DSH 令牌表（由 palette.json 与宿主静态阶重算而来）
 * 色源：onlywhx.online / base.css（经 tools/sync-from-site.mjs 归一）
 * 昼：晨光苗圃 / 夜：林下夜色
 * ========================================================================= */

html,
html body {
${buildBlock(lightBlock, 'light')}
${lightOverrides}
}

html body[data-ds-dark-theme],
html:has(body[data-ds-dark-theme]) {
${buildBlock(darkBlock, 'dark')}
${darkOverrides}
}
`

fs.mkdirSync(path.join(ROOT, 'src'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'src', 'tokens.css'), css, 'utf8')
console.log('tokens.css', css.length, 'bytes')

