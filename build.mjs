/**
 * 构建：令牌表 + 主设计层 → client.js 内联 CSS；同时把用户四叶草 PNG、双叶与三叶
 * 小枝 SVG、一级花朵与线稿叶脉以 base64 写入 CSS 占位符。
 *
 * 用法：node build.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = here;

/* 用户提供的四叶草：已去棋盘格底，只保留透明底与叶形。 */
const CLOVER = await readFile(join(root, 'tools', 'user-clover.png'));

const LEAF = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10"><path d="M9.15 1.05C6.2 1.35 2.4 3.15 1.45 8.5c5.1-1.85 7.4-5 7.7-7.45Z" fill="#000"/></svg>`;

/* 一级标题：五瓣花，花瓣用五圆并集，中心挖空。 */
const FLOWER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><mask id="m"><g fill="#fff"><circle cx="12" cy="6.9" r="3.55"/><circle cx="17.7" cy="11" r="3.55"/><circle cx="15.5" cy="17.4" r="3.55"/><circle cx="8.5" cy="17.4" r="3.55"/><circle cx="6.3" cy="11" r="3.55"/><circle cx="12" cy="12" r="3.1"/></g><circle cx="12" cy="12" r="1.85" fill="#000"/></mask></defs><rect width="24" height="24" fill="#000" mask="url(#m)"/></svg>`;

/* 二级标题：双叶（上扬大叶 + 侧展小叶，叶脉镂空），按用户附图重绘为透明蒙版。 */
const TWOLEAF = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="s"><g fill="#fff"><path d="M12.8 20.8C6.2 18.4 1.6 12.6 4 3 13.2 7.4 14.4 14.6 12.8 20.8Z"/><path d="M13.4 20.7C16 15.6 18.8 13.4 22 11.4 21.8 16.6 18.6 20.1 13.4 20.7Z"/></g><g stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M12.6 20.5C12.7 21.6 12.8 22.5 13 23.4"/></g><g stroke="#000" stroke-width="0.68" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12.3 20.1C10.2 14.4 8.4 8.2 7.4 3.6"/><path d="M10.4 14.2C8 14 5.8 12.9 4 11.4"/><path d="M9 9.2C7.4 8.4 6 7.2 5 6.2"/><path d="M13.9 20.3C16.6 16.2 19 14 21.4 12"/><path d="M17 17C18.8 16.8 20.2 16.1 21.2 15.2"/></g></mask><rect width="24" height="24" fill="#fff" mask="url(#s)"/></svg>`;

/* 列表标记：三叶小枝（三片填充叶 + 镂空叶脉 + 短茎），与双叶同一画风。 */
const SPRIG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="s"><g fill="#fff"><path d="M12.4 20.8C5.6 18.4 1.9 10.6 6.6 2.6 12.8 7.2 13.9 15 12.4 20.8Z"/><path d="M11.6 21.2C8 22.6 2.8 21.8 1.4 17.4 6 16.2 9.8 18.4 11.6 21.2Z"/><path d="M13.8 20.8C16.6 16 19.6 14 22.2 12.4 21.6 17.8 18 20.6 13.8 20.8Z"/></g><g stroke="#fff" stroke-width="1.15" stroke-linecap="round" fill="none"><path d="M12.3 20.5C12.4 21.6 12.6 22.5 12.8 23.4"/></g><g stroke="#000" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 20C9.8 14 7.8 7.6 6.9 3.2"/><path d="M10.2 14C7.8 13.9 5.2 12.8 3.8 11.2"/><path d="M8.8 9C7 8.2 5.8 7.1 4.9 6.2"/><path d="M11 20.9C8 20.2 4.2 19.4 2.2 17.8"/><path d="M6.8 19.8C5.4 19.3 4.2 18.7 3.3 18.1"/><path d="M14.2 20.4C16.8 17.4 19.2 15 21.4 12.9"/><path d="M17 17.4C18.6 17.1 20 16.4 21 15.4"/></g></mask><rect width="24" height="24" fill="#fff" mask="url(#s)"/></svg>`;

/* 分隔线：一条可横向平铺的藤蔓（细波浪主茎 + 交替小叶）。 */
const VINE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 14"><mask id="v"><g fill="#fff" stroke="#fff" stroke-linecap="round"><path d="M0 8.2C6 4.2 12 4.2 18 8.2S30 12.2 36 8.2 42 4.2 48 8.2" stroke-width="0.95" fill="none"/><path d="M14.2 5.6C10.8 5.3 8 2.9 7.2 0c3.6.2 6.4 2.5 7 5.6Z" stroke="none"/><path d="M33.8 8.4c3.4.3 6.2 2.7 7 5.6-3.6-.2-6.4-2.5-7-5.6Z" stroke="none"/></g></mask><rect width="48" height="14" fill="#fff" mask="url(#v)"/></svg>`;

const b64 = (data) => Buffer.from(data).toString('base64');

const theme = (await readFile(join(root, 'src', 'theme.css'), 'utf8'))
  .replaceAll('__VD_CLOVER__', b64(CLOVER))
  .replaceAll('__VD_LEAF__', b64(LEAF))
  .replaceAll('__VD_SPRIG__', b64(SPRIG))
  .replaceAll('__VD_FLOWER__', b64(FLOWER))
  .replaceAll('__VD_TWOLEAF__', b64(TWOLEAF))
  .replaceAll('__VD_VINE__', b64(VINE));

const tokens = await readFile(join(root, 'src', 'tokens.css'), 'utf8');
const css = `${tokens}\n\n${theme}`;

let depth = 0;
for (const ch of css) {
  if (ch === '{') depth += 1;
  if (ch === '}') depth -= 1;
  if (depth < 0) throw new Error('CSS 出现多余的右花括号');
}
if (depth !== 0) throw new Error(`CSS 花括号不平衡，剩余深度 ${depth}`);
if (/__VD_[A-Z0-9_]+__/.test(css)) {
  throw new Error('CSS 仍有未替换的资产占位符');
}

const src = await readFile(join(root, 'src', 'client.src.js'), 'utf8');
if (!src.includes('__VD_CSS__')) throw new Error('client.src.js 缺少 __VD_CSS__ 占位符');

const out = src.replace('__VD_CSS__', JSON.stringify(css));
await writeFile(join(root, 'client.js'), out, 'utf8');

const kb = (Buffer.byteLength(out, 'utf8') / 1024).toFixed(1);
const cssKb = (Buffer.byteLength(css, 'utf8') / 1024).toFixed(1);
console.log(`client.js 已生成：${kb} KiB（内联 CSS ${cssKb} KiB，${css.split('\n').length} 行）`);
