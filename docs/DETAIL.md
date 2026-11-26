# verdant · 林间苗圃 — 设计说明

> 一套给 DeepSeek Harness（DSH）的有机自然主义主题。
> 昼为「晨光苗圃」，夜为「林下夜色」；除图标内联一枚四叶草 PNG 外，其余不用位图、不嵌字体、不发网络请求。

## 1. 视觉骨架

- **底材**：不是纯色，而是两层很慢的径向光（晨光／林隙）加一层 180px 的 SVG `fractalNoise` 纸纤维颗粒；亮色 5.5%、暗色 6.8% 不透明度，避免像规则点阵，也避免发脏。
- **主色**：新芽绿 `#8EC57E`，露色 `#C9E9B0`，水色 `#8FC6BE`，黏土 `#D9A273`；夜色纸底 `#0D1410`，叶面 `#16211A`。
- **形状**：叶尖式不对称圆角，例如输入卡 `22px 22px 22px 7px`、用户气泡 `18px 18px 6px 18px`、代码块 `14px 14px 14px 5px`。不是全套胶囊。
- **纹理语言**：茎线、露珠、叶脉、藤蔓；不用大面积霓虹渐变。唯一例外是输入区的磨砂玻璃：背后 20px 模糊、半透明纸色、上缘一线高光。
- **字体**：拉丁标题用 Iowan / Palatino / Georgia，中文标题跟宋体；正文用「拉丁衬线 + 中文无衬线」混排，兼顾自然感与小字号可读性。全部系统字体，不内嵌。

## 2. 指定改动与修正

| 位置 | 原宿主 | verdant |
| --- | --- | --- |
| 侧栏品牌图标 | 鲸鱼 `FishLogo` | 用户四叶草（透明底 PNG，CSS mask 取新芽绿；24px） |
| 侧栏字标小牌 | `HARNESS` 白字矩形 | 原位 `verdant`（细描边小牌，不遮挡 `deepseek` 字标） |
| 列表标记 | 黑色叶形项目符号 | 三叶小枝（`--vd-leaf-mark` SVG 蒙版，1em 见方，颜色随 `--vd-leaf-mid`） |
| 运行状态图标 | 鲸鱼尾巴 `RunningWhaleTail` | 动态浇水壶（1.9em，左右镜像后朝右，3.4s 倾倒、水流、四滴水珠；不套胶囊） |
| 运行状态文案 | 深度求索中，用时… | 细心栽培中，用时…（改写宿主词典 `chat.deepDiving` / `chat.deepDivingFor`，文字辉光与壶同周期） |
| 二级标题图标 | 线稿单叶 | 双叶（`--vd-twoleaf`，上扬大叶 + 侧展小叶，叶脉镂空） |
| 分隔线 `hr` | 左右淡出的渐变直线 | 藤蔓（`--vd-vine` 横向平铺，48×14px，细波浪茎 + 交替小叶） |
| 空态标题 | 探索未至之境 | 播撒智慧之种 |
| 空态大图标 | 大鲸鱼 | 同一枚大四叶草，7.4s 轻摆 |
| 预览版小牌 | 原生灰绿小胶囊 | 回归原生几何：12px/18px、`1px 7px 0` 内边距、0.5px 边框、无斜体无旋转 |
| 空态模式 / 底栏触发器 | 单层按钮 | 只保留最外层框；子 `svg` / `span` 不再带描边、底色、999px 圆角 |
| 输入区 | 不透明纸色木槽 | iOS 式磨砂玻璃：背后 20px 模糊 + 半透明纸色 + 1px 渐变玻璃棱 |
| 会话小节标志 | 绿色菱形 | H1 五瓣花；H2 带中脉与侧脉的线稿叶 |

## 3. DOM 锚点与实现

### 3.1 四叶草

- 品牌：`[class*="_brandMark"] svg`；空态：`svg[class*="_fish"]`。
- 隐藏原 `<path>`，给 `svg` 刷 `background-color: var(--vd-leaf)`，再用 `mask-image` 套四叶草。这样颜色永远跟主题走，不依赖宿主给 svg 的 fill。
- 品牌 svg 强制 24×24，空态 1.2em；空态 `transform-origin: 50% 82%`，慢摆。
- 图标为 512×512 透明底 PNG，源文件 `tools/user-clover.png`，来自用户提供的 `0e07e71965acf381.webp`。原图背景是棋盘格像素，先按 chroma 软键控去底，再把非透明像素统一压成叶色，避免白边；输出只保留 alpha 轮廓与短茎。
- `build.mjs` 的 `CLOVER` 是 PNG Buffer，`b64()` 用 `Buffer.from(data).toString('base64')`，替换 `__VD_CLOVER__`；契约仍是「无外部图片、无网络请求」。四片不规则心形叶 + 右下短茎，24px 下仍能读出四叶。主题按 `--vd-leaf` 着色，不保留原图橄榄色。

### 3.2 verdant 小牌

- `BrandWordmark` 的 viewBox 是 `26 0 156 24`，小牌 rect 在 `x=129.348`，换算到元素坐标是 `103.348px`，即 `66.25%`。
- 隐藏 `rect` 与 `g[clip-path*="badge"]`，在 `[class*="_brandName"]::after` 用同样的百分比几何写 `verdant`。
- 百分比跟随 wordmark 高度缩放，不写死 px；小牌保留描边与极浅叶色底，`deepseek` 字标不动。

### 3.3 浇水壶

- 运行状态结构：`[data-chat-running] > … > [class*="_runningContent"]`，内含隐藏的 `runningIcon` 与 `TextShimmer`。
- CSS 先隐藏 `runningIcon` / `runningWhale`；`client.js` 在 `_runningContent` 里优先插到 `runningIcon` 之前，其次是 shimmer 文本之前，保证水壶在文字左侧。
- `.vd-can` 内是 inline SVG（实心壶身、长嘴、壶口、提梁）＋ `.vd-stream` ＋ 4 个 `.vd-drop`。壶身单独摆动，水流与落点留在原位，避免旋转把水珠带走。
- 尺寸 `1.9em`（约 26px，宿主 `runningContent` 高 28px 恰好容得下），外边距 `0.12em`，与文字的 6px `gap` 合计约 8px。
- 整只 `.vd-can` 加 `transform: scaleX(-1)` 左右镜像，壶身、长嘴、水流与四滴水珠一起翻到右侧；镜像在容器层完成，不必重写 `left` / `translate` 坐标。
- 运行状态行不套玻璃胶囊，保持宿主原生 28px 行高与左对齐排布；只让图标、水流与文字辉光承担装饰。
- 周期统一 `3.4s`；倾倒峰值在 32%–62%，文字辉光峰值在 48%，看起来是「倾倒 → 浇到 → 文字亮起」。四滴水珠延迟 0 / 0.42 / 0.84 / 1.26s。
- `prefers-reduced-motion` 下壶身静止在 -14°，镜像后视觉上即 +14°（朝右倾倒），水珠与水流隐藏，文字不闪。

### 3.4 文案改写

- `client.js` 只扫描两处界面：`[data-chat-running]` 与空态 `[class*="_headline"]`；用 `TreeWalker` 改文本节点，跳过 `SCRIPT/STYLE/TEXTAREA/INPUT/OPTION/CODE/PRE/SVG/MATH/NOSCRIPT` 与 `contenteditable`。不扫聊天正文，避免把用户消息里的“深度求索”也改掉。
- 同时改 `data-shimmer-text`、`title`、`aria-label`、`placeholder`，保证扫光层、悬停提示和无障碍读到的都是新文案。
- 运行状态文案走宿主 `locale` 词典注入（`chat.deepDiving` 两条，仅中文词条），宿主每秒重绘读到的就是「细心栽培中」；词典不可用时退回 MutationObserver 同步改写，仍在绘制前完成。
- `MutationObserver` 观察 `documentElement`，只处理新增/变更节点；另设 900ms 低频兜底补运行状态与漏网 shimmer。卸载时反向映射并移除水壶。

### 3.5 预览版与嵌套框

- 宿主 `HeroShell.module.css` 的 `.previewBadge` 本身是 `12px/18px`、`padding: 1px 7px 0`、`0.5px` 描边、`999px` 圆角的小胶囊，无斜体、无旋转。主题原先额外加了虚线、叶色底、10.4px 字、`rotate(-1.4deg)`，视觉上偏离原生。
- 现在只保留 `-webkit-text-fill-color: currentColor`，抵消标题 `background-clip: text` 对子元素文字填充的影响；其余 display、padding、border、radius、background、font、transform 全部交回宿主。真实空态计算样式与宿主原生一致。
- 嵌套框的根因是子串选择器过宽：`[class*="_seat"]` 同时命中 `button.m2hUqa_seat`、`svg.m2hUqa_seatIcon`、`span.m2hUqa_seatLabel`；`[class*="_86kJGG_trigger"]` 与 `[class*="_9r0rkG_trigger"]` 也命中各自内部的 icon / label / effort。三层都拿到同一套 `border`、`background`、`999px`，于是出现三层套框。
- 现在把 `_seat` 与两个触发器都收窄到 `button[...]`；外层按钮保留一枚描边胶囊，内层图标与文字不再有边框、底色和圆角。底栏权限、提示词、AI 控制电脑与模型触发器均已在真实空态核对。

### 3.6 输入区：磨砂玻璃

- 宿主 `ConversationRoot.module.css` 的 `.composerSeat` 用固定 `36px` 的 `linear-gradient(180deg, transparent 0px, var(--dsw-alias-bg-base) 36px)` 让正文在输入区下方淡出。主题早先覆盖成百分比渐变，窗口高度变化时与固定像素不一致，底部出现过横向色带，因此一度把背景完全交回宿主。
- 这次按「iOS 式磨砂玻璃」重做：`composerSeat` 自身背景置为 `none`，磨砂落在 `::before` 上——`backdrop-filter: blur(20px) saturate(1.55)` ＋ 同几何的 `36px` 纸色渐变（64% 不透明度）＋ 顶部 `22px` 的 `mask-image` 渐入，避免磨砂边界出现硬切。
- 磨砂层给 `z-index: -1`，`composerSeat` 自身加 `isolation: isolate` 建层叠上下文，保证磨砂在卡片之下、正文之上；磨砂放在伪元素上，不裁切卡片内容。
- 输入卡本身改为半透明纸色（70% / 58% / 52%），模糊统一由背后那层提供，卡片不再叠加第二层 `backdrop-filter`，避免嵌套模糊发糊、也减少合成开销。文字输入区直接坐在玻璃上，不再套第二层输入框，避免盒中盒。
- 卡片锚点改挂宿主稳定属性 `[data-composer-card]`，并保留旧的 `[class*="_card_"]` 兜底。0.2.2-rc.1 的 CSS Modules 命名是 `uV2eYG_card` 这种「哈希在前」形式，旧的 `_card_` 子串匹配不到，此前玻璃与棱线实际没有落到卡片上；这次一并纠正。占位符同理改用 `[data-composer-placeholder]`。
- 轮廓反光由 `::after` 承接：`padding: 1px` 加双层 mask（`content-box` 与整块相减）扣出真正 1px 的环，`inset: -1px` 压在卡片边框上。渐变取 152°，上缘最亮、左右渐弱、下缘一条暗线，形成受光不均的玻璃棱。四档颜色收进令牌 `--vd-rim-hi / mid / lo / shade`，暗色与亮色各自分档（暗色白 0.5、亮色白 0.78）。
- 原先的 `inset 0 1px` 上缘高光已撤掉，避免与棱线叠成双白边；顶部露水线保留，透明度降到 0.42，只作一点绿意。
- 不支持 `backdrop-filter` 的浏览器：磨砂层 `display: none`，`composerSeat` 回到不透明 36px 纸色渐变，卡片回到实心纸色，正文可读性不受影响。
- `html::before` 的底色仍是单一 `var(--vd-paper)`，上方的两团径向光晕与纸纤维颗粒保留；磨砂层只改输入区，不影响正文区底色。

### 3.7 会话小节标志

- 一级标题 `h1::before`：5 个半径 `3.55` 的圆围绕中心并集，加中央 `3.1` 圆，再用半径 `1.85` 的圆挖出花心；整体是五瓣花剪影，尺寸 `0.8em`（24px 标题下约 19.2px）。
- 二级标题 `h2::before`：实心双叶，上扬大叶 + 侧展小叶，叶脉以 `0.6–0.68` 的黑描边在蒙版上镂空，短茎 `1.2`；尺寸 `1.3em`（19.5px 标题下约 25.4px）。保留原有的 58px 叶色下划线。
- 图标都用 `mask-image` 上色（`--vd-flower` / `--vd-twoleaf` / `--vd-leaf-mark`），颜色取 `--vd-leaf` 与 `--vd-leaf-mid`；双叶与三叶小枝由 `build.mjs` 的 `TWOLEAF` / `SPRIG` 常量以 base64 注入。H1 与 H2 的 `padding-left` 分别增到 `1.12em` / `1.62em`，给图标留出呼吸位。

### 3.8 侧栏：顶栏与「新会话」结构性固定

- **不用 `position:sticky`**。粘顶要求顶部两行本身在滚动容器里，flex 容器与宿主类名一变就可能静默失效（2026-11-26 三版皆栽在此处，按钮被一起滚走）。现改为结构性固定：按钮根本不在滚动容器里，位移做不出来。
- 分区：侧栏根（`_root` 且直接挂着 `<nav class=_panelList>`，`:has(> [class*="_panelList"])` 定位）`overflow:hidden`、上下内边距归零；`_logoRow`、`_newSession`、`_footArea` 一律 `flex:0 0 auto`。
- 滚动归属：`_regionArea`、`_regionArea > _root`、`_listArea` 依次 `flex:1 1 auto` + `min-height:0` + `overflow:hidden`，滚动落进 `_list`（`overflow-y:auto`、`scrollbar-gutter:stable`，选择器走后代，因为列表隔着 `_treeBody`）。整栏唯一滚动条即这一条。
- `_panelList` 给 `flex:0 1 auto; min-height:0; overflow-y:auto`：正常不滚，只有窗口矮到装不下时才让出高度自己滚一段，免得把会话区挤成零高、把底条顶出栏外。代价写明白：工具栏不再与会话行共用同一条滚动流。
- 按钮彻底钉死：`position:relative; top:auto; transform:none`，并 `:hover / :focus-visible / :active` 一并 `transform:none !important`，掐掉全局那 1px 上浮（要「固定」就不该有移动）。
- 底条 `_footArea` / `_settingsArea` 底色改成不透明纸色（宿主首个色标是 `transparent`，滚到底会透出来）。

### 3.9 新会话按钮内部排版

- **不给快捷键提示**：`[class*="_newSessionShortcut"]{ display:none !important }`，宿主原本只在悬停/聚焦时显形的提示也一并封掉。
- 标题居中：宿主把内容按 `100cqw` 撑满、提示又排在内容之后，两者相加超宽 —— 提示被 `overflow:hidden` 切在右边，标题随之偏左。现改为 `_newSessionLabelMask` 做 `display:flex; justify-content:center`，`_newSessionContent` 的 `width` 收回 `auto`，图标与文字在按钮里真正居中。宿主那道「悬停削淡标题右缘」的 `mask-image` 一并置空，否则末字会被咬掉。
- 卸掉 `container-type`：按钮自带的 `container-type: inline-size` 只为已删除的 `@container` 收缩逻辑服务。`inline-size` 会给元素套上 containment，个别浏览器据此干扰元素自身的 `position:sticky` 定位；提示删掉后它已无用途，改为 `container-type: normal !important`。
- 展开态补不透明底（`--vd-paper-hi` + 一道极淡上投影）并限定 `:not([class*="_collapsed"])` —— 窄栏折叠态宿主要的是「无底、只剩图标」，补底会变成实心方块。

## 4. 悬停反馈矩阵

- **所有 button / role=button**：上浮 1px，底色加 9% 叶色，按下回弹 0.985。
- **所有 button 内的直接 svg**：悬停旋转 -5°；新建会话的加号旋转 90°。
- **主发送键**：上浮 2px、轻微放大、提高饱和度与叶色投影。
- **侧栏导航/项目/会话行**：只加 7% 叶色底与 2px 左缘苔痕，不改行高；选中行左缘为实心叶绿。
- **会话页签**：下划线从左生长到 46%，激活态 100%。
- **菜单项**：10% 叶色底 + 叶深色文字；不位移，避免菜单抖动。
- **输入区工具键 / 模式键**：9% 叶色底、26% 叶色描边；加号变 90°。
- **底部小按钮 / 提示条 / 文件 chip**：各自的叶色或水色描边与底色。
- **全局键盘焦点**：1px 叶色 outline，offset 2px。

## 5. 工程边界

- 包名、Cordis patch、client id、profile dependency、bundles 条目、`node_modules/dsh-verdant-theme` 链接，六处统一为 `dsh-verdant-theme`。
- 不手写 profile 的 `package.json` 是官方建议；本包同时提供「插件页添加本地目录」和「手工 link + bundles」两种安装说明。手工安装前必须备份 profile 的 `package.json`。
- `src/tokens.css` 由 `tools/gen-tokens.mjs` 生成，色值来自 `palette.json`（站点 `base.css` 归一，见 `docs/PALETTE.md`）；`tools/host-tokens.css` 是从旧皮肤抽出的宿主令牌名参考（只保留令牌名与明暗关系，不含旧视觉）。删掉旧皮肤后，生成器仍可独立运行。
- `build.mjs` 负责把 `tokens.css` + `theme.css` 内联进 `client.js`，并把用户四叶草 PNG、双叶（`--vd-twoleaf`）、三叶小枝（`--vd-leaf-mark`）、藤蔓（`--vd-vine`）、五瓣花转成 base64；除四叶草外均以蒙版绘制，颜色随 `--vd-leaf` / `--vd-leaf-mid`。`client.js` 约 127.2 KiB（CSS 约 111.4 KiB），纯文本。
- 唯一图片是内联的四叶草 PNG；插件图标 `icon.svg` 也内嵌同一枚 PNG；无外部图片、无字体文件、无 `fetch`、无定时网络请求；只有一个 900ms 的本地兜底定时器，卸载即清。

## 6. 验证边界

已在真实 DSH 0.2.2-rc3（desktop profile，Windows，窗口 2584×1612 高缩放截图）核验：

- 插件成功加载，`dsh-verdant-theme` 出现在 profile bundles 中。
- 暗色主画布为墨绿夜色，侧栏四叶草、`deepseek` + `verdant` 小牌、单层新会话描边、页签/正文对比度均正常。
- 背景为细颗粒纸纤维，不是规则点阵；真实窗口截图像素采样确认底色 `#0D1410`。
- 空态：大四叶草 + `播撒智慧之种` + 宿主原生 `预览版` 小牌（12px/18px、0.5px 描边、无旋转），真实窗口截图见 `docs/preview-dark.png`。
- 「标准模式」只保留外层按钮框；`seatIcon` 与 `seatLabel` 计算样式为 `border: 0`、`background: transparent`、`border-radius: 0`。底栏权限/模型触发器的 icon、label 同样无内框。
- 输入区底缘：`composerSeat` 已回到宿主固定 36px 淡出；`html::before` 底部为单一纸色。真实 2558×1600 空态截图与正常窗口截图均确认输入卡下缘、页底没有横向色带或断层。
- 会话 H2 已在真实宿主命中：`mask-image` 为线稿叶 data URI，宽高约 `17.55px`，图标颜色 `#8EC57E`；H1 五瓣花用同结构 fixture 核验（真实会话暂无 H1 文档标题）。
- 新四叶草已在真实窗口核验：侧栏 24px 与空态约 38px 均为透明 PNG 的 alpha 掩膜，无棋盘格残留、无白边；形状为四片不规则心形叶 + 右下短茎。
- 悬停「新会话」时描边与底色有可见增强（真实窗口 PrintWindow 截图对比）。

未在真实宿主逐页核验、但已完成组件级核对的：

- 运行态「浇水壶 + 细心栽培中 + 文字辉光」按真实 `_runningContent` 结构做组件级核对；运行状态行不再套胶囊，保持宿主原生行高。
- 空态标题仍由 DOM 同步改写（`探索未至之境 → 播撒智慧之种`），只在 `[class*="_headline"]` 范围内生效，不扫聊天正文。
- 亮色「晨光苗圃」：令牌与对比度按同一套规则生成，已用同源 CSS 的静态 fixture 检查文字/色板，尚未在真实宿主切换亮色截图。
- 输入区磨砂玻璃与玻璃棱：改动后已重建 `client.js` 并通过 `node --check`、CSS 花括号与占位符校验；本机无无头浏览器，玻璃实际观感、卡片周围边缘与 iOS 端 `backdrop-filter`、`mask-composite` 表现待真机刷新确认。
- H1 五瓣花尚未在真实文档标题出现（当前会话只到 H2）；已用与真实 `_markdown_` 相同的容器、字号与 `::before` 规则做组件级 fixture，形状与留白正常。

- 「侧栏结构性固定」（§3.8、§3.9）：2026-11-26 三次迭代后弃用 `position:sticky`（真机仍见按钮随滚动位移），改为顶栏与按钮不进滚动流、只有会话列表滚；同日删除快捷键提示、标题居中、卸掉按钮 `container-type`、掐掉按钮 hover 位移。
- 同日验收口径：已重建 `client.js`、`node --check` 与花括号／占位符校验通过，并抓取服务端下发的组合包确认新规则在包内（`rev` 随之变化）。本机 chromium 缺 `libatk-1.0.so.0` 等系统库起不来，实际观感交由真机刷新确认；此后未再收到新的位移反馈，按现状定稿。

若宿主版本改动 `BrandWordmark` 的 viewBox、`RunningStatus` 的类名或 `HeroShell` 的 fish 尺寸，需要同步调整 `theme.css` 中的百分比与 `client.js` 的插入锚点。
