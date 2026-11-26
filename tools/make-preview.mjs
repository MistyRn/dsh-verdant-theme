/**
 * 生成 docs/palette.svg：配色与字形样张。
 * 这是一张设计样张，不是宿主截图；不冒充 DSH 运行页。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const leafPath =
  'M12 11.55C10.25 10.2 8.3 7.95 8.7 5.7 8.95 4.0 10.55 3.2 12 4.6 13.45 3.2 15.05 4.0 15.3 5.7 15.7 7.95 13.75 10.2 12 11.55Z';

const clover = `<g fill="url(#cloverGrad)">
    <path d="${leafPath}"/>
    <path d="${leafPath}" transform="rotate(90 12 12)"/>
    <path d="${leafPath}" transform="rotate(180 12 12)"/>
    <path d="${leafPath}" transform="rotate(270 12 12)"/>
  </g>
  <path d="M12.2 14.2c.4 2.7.75 5.1 1.2 8.1" fill="none" stroke="#C9E9B0" stroke-opacity=".8" stroke-width="1.05" stroke-linecap="round"/>`;

const swatches = [
  ['新芽绿', '#8EC57E', 'leaf'],
  ['露色', '#C9E9B0', 'dew'],
  ['水色', '#8FC6BE', 'water'],
  ['黏土', '#D9A273', 'clay'],
  ['林下夜', '#0D1410', 'paper'],
  ['叶面', '#16211A', 'card'],
  ['叶脉', '#5F9B66', 'vein'],
  ['晨光纸', '#F2F3E7', 'light'],
];

const swatchSvg = swatches
  .map(([name, hex, key], i) => {
    const x = 96 + (i % 4) * 190;
    const y = 470 + Math.floor(i / 4) * 112;
    return `<g transform="translate(${x} ${y})">
      <rect width="164" height="82" rx="14" fill="${hex}" stroke="#FFFFFF" stroke-opacity="${key === 'light' ? '.18' : '.10'}"/>
      <text x="12" y="30" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="12" fill="${key === 'light' ? '#1E2A20' : '#C9E9B0'}" opacity=".68">${name}</text>
      <text x="12" y="62" font-family="&quot;Cascadia Mono&quot;,Consolas,monospace" font-size="15" letter-spacing="1" fill="${key === 'light' ? '#1E2A20' : '#E9F1DF'}">${hex}</text>
    </g>`;
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="780" viewBox="0 0 1200 780" role="img" aria-label="verdant 林间苗圃 配色与字形样张">
  <defs>
    <radialGradient id="bg" cx="18%" cy="8%" r="92%">
      <stop offset="0" stop-color="#1B2B20"/>
      <stop offset=".58" stop-color="#0D1410"/>
      <stop offset="1" stop-color="#090F0B"/>
    </radialGradient>
    <linearGradient id="cloverGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#C9E9B0"/>
      <stop offset=".55" stop-color="#8EC57E"/>
      <stop offset="1" stop-color="#5F9B66"/>
    </linearGradient>
    <linearGradient id="titleGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#E9F1DF"/>
      <stop offset=".42" stop-color="#8EC57E"/>
      <stop offset=".58" stop-color="#C9E9B0"/>
      <stop offset="1" stop-color="#E9F1DF"/>
    </linearGradient>
    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8EC57E" stop-opacity=".55"/>
      <stop offset="1" stop-color="#8EC57E" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="780" fill="url(#bg)"/>
  <rect x="40" y="40" width="1120" height="700" rx="26" fill="none" stroke="#CDE1C3" stroke-opacity=".08"/>
  <path d="M0 660 C 220 630 380 690 590 664 C 810 636 1000 686 1200 656" fill="none" stroke="#CDE1C3" stroke-opacity=".06" stroke-width="1"/>

  <g transform="translate(96 92)" fill="#8EC57E" opacity=".92">
    <g transform="scale(4.2)">${clover}</g>
  </g>

  <text x="216" y="132" font-family="Georgia,&quot;Palatino Linotype&quot;,serif" font-size="56" letter-spacing="2" fill="url(#titleGrad)">verdant</text>
  <text x="218" y="174" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="17" letter-spacing="5" fill="#B4C1AA">林间苗圃 / ORGANIC NATURALISM</text>
  <path d="M218 196 H 604" stroke="url(#lineGrad)" stroke-width="1"/>

  <text x="620" y="126" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="13" letter-spacing="3" fill="#7D8B78">DSH THEME · 昼 / 夜双态</text>
  <text x="620" y="180" font-family="Georgia,&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,serif" font-size="42" letter-spacing="6" fill="#E9F1DF">播撒智慧之种</text>
  <text x="620" y="222" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="13" fill="#7D8B78" letter-spacing="1">空态标题：墨色向新芽绿与露色缓慢流动</text>

  <g transform="translate(620 282)">
    <g fill="none" stroke="#8EC57E" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6.8 5.8h6.6l.7 6.2c.1.8-.6 2.1-1.3 2.1H7.4c-.7 0-1.4-.3-1.3-2.1l.7-6.2Z" fill="#8EC57E" fill-opacity=".9"/>
      <path d="M6.9 7.3 3 4.9l-.4.9 3 2.7 1.3-1.2Z" fill="#8EC57E" fill-opacity=".9"/>
      <path d="M3.2 4.7 1.2 3.8l.2 2.6 1.8-.8V4.7Z" fill="#8EC57E" fill-opacity=".9"/>
      <path d="M8.8 5.8c0-1.8.8-2.8 2.1-2.8s2.1 1 2.1 2.8" stroke-width=".8"/>
    </g>
    <text x="27" y="13" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="22" fill="#8EC57E" letter-spacing="2">细心栽培中</text>
    <text x="27" y="38" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="11.5" fill="#7D8B78" letter-spacing="-.2"> WATERING · 3.4s 倾倒与文字辉光同周期</text>
  </g>

  <text x="96" y="296" font-family="Georgia,&quot;Palatino Linotype&quot;,serif" font-size="13" letter-spacing="2.6" fill="#7D8B78">MATERIAL / 材质</text>
  <text x="96" y="330" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="14" fill="#B4C1AA">晨光苗圃的纸、林下夜色的玻璃、</text>
  <text x="96" y="354" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="14" fill="#B4C1AA">叶尖的不对称圆角与一道断续茎线。</text>

  <text x="96" y="414" font-family="Georgia,&quot;Palatino Linotype&quot;,serif" font-size="13" letter-spacing="2.6" fill="#7D8B78">PALETTE / 调色</text>
  ${swatchSvg}

  <text x="96" y="720" font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif" font-size="11" letter-spacing="1.8" fill="#5F715E">设计样张 · 非宿主截图 · 实际以 DSH 运行页为准</text>
  <text x="1104" y="720" text-anchor="end" font-family="Georgia,serif" font-size="11" letter-spacing="2" fill="#5F715E">dsh-verdant-theme · 1.0.0</text>
</svg>`;

fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs', 'palette.svg'), svg, 'utf8');
console.log('docs/palette.svg written', Buffer.byteLength(svg, 'utf8'), 'bytes');
