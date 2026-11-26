# verdant · 林间苗圃

> 给 DeepSeek Harness（DSH）的有机自然主义主题插件。
> 昼为「晨光苗圃」，夜为「林下夜色」；除图标内联一枚四叶草 PNG 外，其余不用位图、不嵌字体、不发网络请求。

![verdant · 林间苗圃 暗色空态](docs/preview-dark.png)

*暗色空态真机截图（已裁去侧栏与工作区列表，仅保留主题画面）。*

- 包名：`dsh-verdant-theme`
- 版本：`1.0.0`
- 宿主：DSH `0.2.2-rc3` 实测，`web` profile（Linux 服务侧）
- 形态：纯客户端主题（`platform: web`），无 Host 逻辑
- 体量：`client.js` 约 133.3 KiB（含约 117.2 KiB 内联 CSS），纯文本；唯一图片是内联四叶草 PNG，无外部图片、无字体文件
- 许可：MIT

## 一眼看懂的改动

| 位置 | 原宿主 | verdant |
| --- | --- | --- |
| 侧栏品牌图标 | 鲸鱼 | 用户四叶草（透明底 PNG，CSS mask 取新芽绿；24px） |
| 侧栏字标小牌 | `HARNESS` | 原位 `verdant` 小牌 |
| 空态标题 | 探索未至之境 | 播撒智慧之种 |
| 空态大图标 | 大鲸鱼 | 同一枚大四叶草，7.4s 轻摆 |
| 预览版小牌 | 宿主原生灰绿小胶囊 | 回归原生几何与字号，只修标题渐变裁字下的填充色 |
| 空态模式 / 底栏触发器 | 单层按钮 | 保留最外层框；图标、文字不再被套上第二、三层框 |
| 输入区 | 不透明纸色木槽 | iOS 式磨砂玻璃：背后 20px 模糊、半透明纸色、1px 渐变玻璃棱 |
| 运行状态图标 | 鲸鱼尾巴 | 动态浇水壶：1.9em、左右镜像后朝右倾倒，3.4s 周期、细水流、四滴水珠（不套胶囊） |
| 运行状态文案 | 深度求索中 | 细心栽培中；文字辉光与浇水同周期 |
| 会话小节标志 | 绿色菱形 | 一级五瓣花；二级带中脉与侧脉的线稿叶 |

整体：暗色墨绿纸底 + 细颗粒纸纤维；叶尖式不对称圆角；茎线、露珠、叶脉、水色与黏土色点缀；所有按钮、页签、菜单项、侧栏行都有悬停反馈。

## 本机安装状态

已装入 `web` profile（源码在 `/var/lib/dsh/plugin-src/dsh-verdant`，目录名沿用旧称，包名已改为 `dsh-verdant-theme`）：

- `package.json` 依赖：`"dsh-verdant-theme": "file:/var/lib/dsh/plugin-src/dsh-verdant"`
- `dsh.profile.bundles` 末位：`dsh-verdant-theme`
- `node_modules/dsh-verdant-theme` 是指向本目录的符号链接

改包名后须停服、`pnpm install`、再起服；hoisted 依赖不会自己更新。旧主题包已清理，备份在 `profiles/_legacy-verdant-backup-20261120-1418`。

## 安装

前提：DSH 宿主 `0.2.2-rc3` 以上；profile 目录以 `/var/lib/dsh/profiles/web` 为例。

### 方式一：装 Release 里的 .tgz（推荐）

1. 备份 profile 的清单：

   ```bash
   cd /var/lib/dsh/profiles/web
   cp -p package.json package.json.bak
   ```

2. 停服后安装（hoisted 依赖不重启不更新）：

   ```bash
   sudo systemctl stop dsh-web
   pnpm add /path/to/dsh-verdant-theme-1.0.0.tgz
   sudo systemctl start dsh-web
   ```

3. 在 `package.json` 的 `dsh.profile.bundles` 数组末位加一项 `"dsh-verdant-theme"`；`dependencies` 由 `pnpm add` 自动写入。

### 方式二：挂源码目录（开发用）

```bash
pnpm add "file:/var/lib/dsh/plugin-src/dsh-verdant"
```

源码目录名沿用旧称 `dsh-verdant`，包名以 `package.json` 的 `name` 为准，两者不必一致。

### 核对 Cordis patch

`cordis.patch.yml` 里同 id 的条目只留一条，本包使用：

```yaml
- insert:
    - id: verdant
      name: 'dsh-verdant-theme'
```

改完完全重启 DSH（`systemctl restart dsh-web`）方才生效。也可以走 DSH「插件」页的「添加本地目录」，选中本目录；两种方式不要同时重复添加。

## 构建

```bash
cd /var/lib/dsh/plugin-src/dsh-verdant
node build.mjs          # src → client.js
node --check client.js  # 语法自检
npm run pack            # 重建比对 + 出 .tgz
```

`build.mjs` 会把 `src/tokens.css` + `src/theme.css` 内联进 `client.js`，并把用户四叶草 PNG、双叶与三叶小枝 SVG、五瓣花与藤蔓以 base64 注入 CSS。图标源在 `tools/user-clover.png`（512×512 透明底，来自 `0e07e71965acf381.webp`）；只取 alpha 轮廓，颜色由 `--vd-leaf` 决定。换图只需替换该 PNG 后重新构建。`src/tokens.css` 由 `tools/gen-tokens.mjs` 生成；它读 `tools/host-tokens.css` 的宿主令牌名，不依赖旧皮肤。

## 卸载

1. 从 profile 的 `dsh.profile.bundles` 移除 `dsh-verdant-theme`。
2. 从 `dependencies` 移除对应条目（`file:` 或版本号）。
3. `pnpm remove dsh-verdant-theme`，顺带清掉 `node_modules/dsh-verdant-theme` 链接。
4. 重启 DSH。

## 色板：跟随 onlywhx.online

主题的纸、墨、苔绿、黏土四组色值不再写死在生成器里，而是从站点的 `base.css` 归一而来：

```
base.css ──tools/sync-from-site.mjs──▶ palette.json ──tools/gen-tokens.mjs──▶ src/tokens.css ──build.mjs──▶ client.js
```

- 昼取站点默认色板（纸 `#f2ede1`、墨 `#2b2a22`、苔 `#4c6b4f`、黏土 `#b26a45`）；夜取 `html[data-theme="dark"]`（纸 `#191e18`、墨 `#e9e3d3`、苔 `#93b189`、黏土 `#cf8a62`）。
- 状态色按角色派生：成功取站点 `--ok`，告警取黏土，错误取 `clay-deep`，琥珀由黏土色相 +16° 推得；diff、骨架、代码底由纸墨按比例混出。
- 站点 `--bark` 只定义未使用，主题里的 `--vd-bark` 是深色容器底，因此保持近黑暖调，不取站点浅棕。
- 生成器里的中性色相从旧绿调 `136` 改为站点纸底的暖调 `42`，`deepseek`／`green` 组跟苔绿 `126`。

同步与校验：

```bash
node tools/theme-sync.mjs     # 同步 → 重算 → 对比度校验 → 打包
node tools/check-contrast.mjs # 只跑校验
```

对比度底线与检查清单见 `docs/PALETTE.md`。

## 文件地图

```
dsh-verdant-theme/
├─ package.json            # dsh-verdant-theme / platform web / immediately true
├─ client.js               # 构建产物：CSS + 文案改写 + 水壶注入
├─ palette.json            # 站点色板单一色源（由 base.css 归一）
├─ src/
│  ├─ client.src.js        # 客户端源码
│  ├─ tokens.css           # 昼/夜 --vd-* 与 --dsw-* 令牌
│  └─ theme.css            # 主设计层
├─ build.mjs               # 构建
├─ tools/
│  ├─ gen-tokens.mjs       # 令牌生成（读 palette.json）
│  ├─ sync-from-site.mjs   # 从站点 base.css 生成 palette.json
│  ├─ check-contrast.mjs   # WCAG 对比度校验
│  ├─ theme-sync.mjs       # 同步 + 校验 + 打包一条命令
│  ├─ host-tokens.css      # 宿主令牌名/明暗参考
│  ├─ user-clover.png      # 用户四叶草，512×512 透明底
│  ├─ user-leaf.png        # 用户三叶小枝参考位图（108×102，未参与构建）
│  └─ make-preview.mjs     # 设计样张
├─ docs/
│  ├─ DETAIL.md            # 设计说明与验证边界
│  ├─ PALETTE.md           # 色板映射、同步流程与检查清单
│  ├─ preview-dark.png     # 暗色空态真机预览
│  └─ palette.svg          # 配色/字形设计样张（非宿主截图）
├─ icon.svg                # 插件图标（内嵌新四叶草 PNG）
├─ index.js                # Host 半边空 apply
└─ cordis.patch.yml        # insert id verdant
```

## 已知边界

- 昼夜双态都做了令牌；真实窗口已核验暗色主界面与空态。亮色已用同源 CSS 的静态 fixture 检查，尚未在真实宿主切换截图。
- 空态的大四叶草、`播撒智慧之种`、宿主原生 `预览版` 小牌、单层叶色输入托盘见 `docs/preview-dark.png`，是裁去侧栏后的真机截图。
- 四叶草原图背景是棋盘格像素，已做软键控去底，只剩透明底与叶形；透明边缘统一压成叶色，避免白边。图标按主题 `--vd-leaf` 着色，不保留原图橄榄色。
- 预览版小牌只用 `-webkit-text-fill-color: currentColor` 修正标题裁字影响，其余几何、字号、边框、背景全部回归宿主原生；不再有虚线、斜体或旋转。
- 空态「标准模式」与底栏权限/模型触发器只保留最外层框；子图标与文字没有边框、底色和圆角。根源是原先的子串选择器同时命中了 `button`、`svg`、`span`。
- 输入区改为磨砂玻璃：`composerSeat` 背景置空，磨砂落在 `::before` 上（20px 模糊 + 64% 纸色 + 顶部 22px 渐入），卡片半透明；轮廓用 `::after` + 双层 mask 扣出 1px 渐变棱。不支持 `backdrop-filter` 或 `mask-composite` 时各自退回不透明纸面与无棱细边。
- 会话小节：H1 用五瓣花 mask，H2 用带中脉、两对侧脉与短茎的线稿叶 mask；两者都由 `--vd-leaf` 着色，随主题明暗走。
- 运行状态保留浇水壶与「细心栽培中」文案，但不再套玻璃胶囊：行高、左对齐与文字排布都是宿主原生，只有图标、水流与辉光作装饰；此前的胶囊与 34px 高度覆写已撤除。
- 0.2.2-rc.1 的 CSS Modules 类名是「哈希在前」（`uV2eYG_card`、`uV2eYG_add`），旧写法要求 `_card_` 这种「名字带尾下划线」的子串，因此输入卡的玻璃与棱线此前没有落上。现改用宿主属性 `[data-composer-card]`、`[data-composer-input]`、`[data-composer-placeholder]` 作锚点；加号与发送键仍走旧子串，如需恢复主题按钮样式，也要换锚点。
- 若宿主升级改动 `BrandWordmark` viewBox、`RunningStatus` 类名或 `HeroShell` 的 fish 尺寸，需要同步调整 `theme.css` 百分比与 `client.js` 插入锚点。
- `prefers-reduced-motion: reduce` 下停止倾倒、水珠与文字闪烁，壶身静止在 -14°。
