/**
 * 一条命令完成「站点色板 → 主题令牌 → 对比度校验 → 打包」。
 *
 * 用法：
 *   node tools/theme-sync.mjs                     # 用默认站点路径
 *   node tools/theme-sync.mjs --site /path/base.css
 *   node tools/theme-sync.mjs --skip-build        # 只更新令牌，不打包
 *
 * 任一步失败即停，不覆盖上一版 client.js。
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const argv = process.argv.slice(2)
const siteIdx = argv.indexOf('--site')
const siteArgs = siteIdx > -1 ? ['--site', argv[siteIdx + 1]] : []
const skipBuild = argv.includes('--skip-build')

const steps = [
  ['同步站点色板', 'tools/sync-from-site.mjs', siteArgs],
  ['重算令牌表', 'tools/gen-tokens.mjs', []],
  ['对比度校验', 'tools/check-contrast.mjs', []],
]
if (!skipBuild) steps.push(['打包 client.js', 'build.mjs', []])

for (const [label, script, args] of steps) {
  console.log(`\n▶ ${label}`)
  const r = spawnSync(process.execPath, [path.join(ROOT, script), ...args], { cwd: ROOT, stdio: 'inherit' })
  if (r.status !== 0) {
    console.error(`\n✗ ${label} 失败，已中止；上一版 client.js 未被覆盖。`)
    process.exit(r.status || 1)
  }
}

console.log('\n✓ 完成。DSH 已通过软链读取本目录，重启 dsh-web 后生效。')
