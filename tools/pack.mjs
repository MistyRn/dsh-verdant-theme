/**
 * 出包：在临时目录按 src 重新构建 client.js，与工作区成品逐字节比对；
 * 一致才 npm pack 出可安装的 .tgz，避免把与源码脱节的旧产物打进去。
 *
 * 用法：
 *   npm run pack                       # 输出到包目录
 *   node tools/pack.mjs --out <dir>    # 输出到指定目录
 */
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..')
const SKIP = /(^|\/)(node_modules|\.git)(\/|$)|\.bak(-|$)/
const outIdx = process.argv.indexOf('--out')
const OUT = outIdx > -1 ? path.resolve(process.argv[outIdx + 1]) : ROOT

const tmp = await mkdtemp(path.join(tmpdir(), 'dsh-verdant-pack-'))
let code = 0

try {
  await cp(ROOT, tmp, {
    recursive: true,
    filter: (src) => src === ROOT || !SKIP.test(path.relative(ROOT, src)),
  })

  const build = spawnSync(process.execPath, [path.join(tmp, 'build.mjs')], {
    cwd: tmp,
    stdio: 'inherit',
  })
  if (build.status !== 0) {
    console.error('\n✗ 临时构建失败，未出包。')
    code = 1
  } else {
    const a = await readFile(path.join(ROOT, 'client.js'))
    const b = await readFile(path.join(tmp, 'client.js'))
    if (!a.equals(b)) {
      console.error(
        '\n✗ 临时构建结果与工作区 client.js 不一致，未出包。\n' +
          '  先在工作区跑 node build.mjs 重建，再复查 src 改动。',
      )
      code = 1
    } else {
      console.log('\n✓ 构建比对一致，开始出包。')
      const r = spawnSync('npm', ['pack', '--pack-destination', OUT], {
        cwd: ROOT,
        stdio: 'inherit',
      })
      code = r.status ?? 1
    }
  }
} finally {
  await rm(tmp, { recursive: true, force: true })
}

process.exit(code)
