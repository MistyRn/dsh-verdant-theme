# 色板同步：与 onlywhx.online 保持一致

主题的色值不再散落在生成器里，而是统一来自站点的 `base.css`。

## 1. 单一色源

```
/var/lib/dsh/web/app/public/base.css
        │  tools/sync-from-site.mjs（读 :root 与 html[data-theme="dark"]）
        ▼
palette.json（昼/夜两套 --vd-* 令牌 + 色相表，唯一色源）
        │  tools/gen-tokens.mjs（叠加宿主 --dsw-* 静态阶与语义别名）
        ▼
src/tokens.css
        │  build.mjs（与 theme.css 内联，注入蒙版图形）
        ▼
client.js
```

站点改色后只需一条命令：

```bash
cd /var/lib/dsh/plugin-src/dsh-verdant
node tools/theme-sync.mjs          # 同步 → 重算 → 校验 → 打包
/var/lib/dsh/dsh-root-client restart_service dsh-web
```

## 2. 角色映射

| 站点角色 | 主题令牌 | 说明 |
| --- | --- | --- |
| `--paper` / `--paper-hi` / `--paper-lo` | `--vd-paper*` | 直接取站点值 |
| `--ink` / `--ink-2` / `--ink-3` | `--vd-ink*` | `ink-3` 只作提示级，不用于正文 |
| `--moss` / `--moss-deep` / `--sage` | `--vd-leaf*` / `--vd-moss*` | 深色模式 `leaf-deep` 压暗一档，保证深底可见 |
| `--accent` | `--vd-water` | 站点的强调绿，用作正文链接色 |
| `--clay` | `--vd-clay` | 直接取；`clay-deep` 深色模式改为提亮，保证链接可读 |
| `--ok` / `--warn` | `--vd-diff-add-*` / `--vd-amber` | 成功与告警按角色派生，不逐值照抄 |
| `--line` / `--line-2` | `--vd-line*` | 直接取站点透明度 |
| `--bark` | `--vd-bark` | 站点只定义未使用；按“深色容器底”角色取近黑暖调，**不取**站点浅棕 |

纯白/纯黑（阴影、磨砂、玻璃棱）不在站点色板内，按昼夜分别用白或黑混合。

## 3. 派生规则（可复现）

- `paper-deep` = 纸暗档再压暗
- `leaf-soft` = 纸亮档混入 17% 苔绿
- `card` = 纸亮档；`card-hover` 昼取纸暗档混合、夜提亮 4%
- `code-bg` / `scroll` / `diff-*` / `bubble` 由纸、墨、苔、黏土按固定比例混出
- 琥珀 = 黏土色相 +16°，饱和度 ×1.02，亮度 +1
- 对比度底线见 `tools/check-contrast.mjs`：正文 4.5:1、标题 7:1、提示级 3:1、黏土强调 3:1

## 4. 同步后的检查清单

- [ ] `node tools/check-contrast.mjs` 全部 ✓
- [ ] `client.js` 里搜不到上一版色值（如 `#f2f3e7`、`#0d1410`）
- [ ] 昼：纸底为 `#f2ede1`，正文 `#2b2a22`，链接为站点 accent 绿
- [ ] 夜：纸底为 `#191e18`，正文 `#e9e3d3`
- [ ] 侧栏、卡片、代码块、输入区磨砂、tooltip 五处无发灰或发绿的面板
- [ ] 深色 tooltip / 菜单 / 代码条仍是深底亮字
- [ ] 重启 `dsh-web` 后刷新页面，主题版本号已变

## 5. 回滚

```bash
ls src/tokens.css.bak-* client.js.bak-*
cp src/tokens.css.bak-<时间戳> src/tokens.css
cp client.js.bak-<时间戳> client.js
/var/lib/dsh/dsh-root-client restart_service dsh-web
```
