/**
 * verdant · 林间苗圃 — DSH Client 半边
 *
 * 三件事，全部可回收：
 *   1. 注入主题 CSS（令牌表 + 主设计层，构建时内联）。
 *   2. 把界面文案改成苗圃口径（深度求索中 → 细心栽培中；
 *      探索未至之境 → 播撒智慧之种）：运行状态优先注入宿主 locale 词典，
 *      宿主重绘直接读到新文案；词典不可用时退回同步 DOM 改写（绘制前完成），
 *      两条路都不与宿主每秒重绘抢帧。
 *   3. 在运行状态行挂一把会倾倒的浇水壶，与文字辉光同周期。
 *
 * 不联网、不读会话、不写宿主数据；纯前端装饰。
 */
window.__ModuleLoader__.load({
  id: 'dsh-verdant-theme',
  factory() {
    const CSS = __VD_CSS__;
    const VERSION = '1.1.0';
    const ROOT_FLAG = 'data-verdant';
    const STYLE_ID = 'dsh-verdant-theme';

    /* 文案映射：先长后短，避免短词抢先。 */
    const PHRASES = [
      ['探索未至之境', '播撒智慧之种'],
      ['探索未至之镜', '播撒智慧之种'],
      ['深度求索中', '细心栽培中'],
      ['深度求索', '细心栽培'],
      ['探索未至之', '播撒智慧之'],
    ];
    const REVERSE = [
      ['播撒智慧之种', '探索未至之境'],
      ['播撒智慧之', '探索未至之'],
      ['细心栽培中', '深度求索中'],
      ['细心栽培', '深度求索'],
    ];
    /* 源头注入：宿主运行状态的文案由词典键 chat.deepDiving / chat.deepDivingFor 决定，
       React 每秒重绘时重新读词典。直接改词典，重绘读到的就是「细心栽培中」，
       不必再和宿主抢 DOM 文字，也就不会来回闪。仅改中文词条，其他语种不动。 */
    const LOCALE_PATCHES = {
      chat: {
        'chat.deepDiving': '细心栽培中',
        'chat.deepDivingFor': '细心栽培中，用时 {duration} ···',
      },
    };
    const localeOriginals = new Map();

    function patchLocale(runtime) {
      if (!runtime || !runtime.dicts || typeof runtime.publish !== 'function') return false;
      let changed = false;
      for (const [ns, table] of Object.entries(LOCALE_PATCHES)) {
        const locales = runtime.dicts.get(ns);
        if (!locales) continue;
        for (const [locale, dict] of locales) {
          if (!String(locale).toLowerCase().startsWith('zh') || !dict) continue;
          for (const [key, value] of Object.entries(table)) {
            if (!Object.prototype.hasOwnProperty.call(dict, key)) continue;
            if (dict[key] === value) continue;
            let saved = localeOriginals.get(dict);
            if (!saved) {
              saved = new Map();
              localeOriginals.set(dict, saved);
            }
            if (!saved.has(key)) saved.set(key, dict[key]);
            dict[key] = value;
            /* 词典若被冻结，赋值会静默失败；此时退回同步 DOM 兜底。 */
            if (dict[key] !== value) {
              saved.delete(key);
              if (saved.size === 0) localeOriginals.delete(dict);
              continue;
            }
            changed = true;
          }
        }
      }
      if (changed) {
        try {
          runtime.publish(runtime.snapshot.active, false);
        } catch (err) {
          /* 发布失败只影响本次刷新，词典本身已改。 */
        }
      }
      return changed;
    }

    function restoreLocale(runtime) {
      if (!runtime || localeOriginals.size === 0) return;
      let changed = false;
      for (const [dict, saved] of localeOriginals) {
        for (const [key, value] of saved) {
          if (dict[key] !== value) {
            dict[key] = value;
            changed = true;
          }
        }
      }
      localeOriginals.clear();
      if (changed) {
        try {
          runtime.publish(runtime.snapshot.active, false);
        } catch (err) {
          /* 卸载阶段的失败不影响后续。 */
        }
      }
    }

    const ATTRS = ['data-shimmer-text', 'title', 'aria-label', 'placeholder'];
    const SKIP_TAGS = new Set([
      'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION',
      'CODE', 'PRE', 'SVG', 'MATH', 'NOSCRIPT',
    ]);

    /* 一把实心简笔浇水壶：壶身、长嘴、壶口与提梁，14px 下也能读出轮廓。 */
    const CAN_HTML =
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '<path d="M8.4 9.55h8.2l.9 7.7c.12.98-.66 1.75-1.64 1.75H9.14c-.98 0-1.76-.77-1.64-1.75l.9-7.7Z" fill="currentColor"/>' +
        '<path d="M8.5 11.4 3.5 8.15l-.55 1.3 3.75 3.35 1.8-1.4Z" fill="currentColor"/>' +
        '<path d="M3.9 7.85 1.15 6.7l.3 3.55 2.45-1.05V7.85Z" fill="currentColor"/>' +
        '<path d="M10.9 9.55c0-2.2 1-3.45 2.65-3.45s2.65 1.25 2.65 3.45" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round"/>' +
      '</svg>' +
      '<span class="vd-stream"></span>' +
      '<span class="vd-drop"></span>' +
      '<span class="vd-drop"></span>' +
      '<span class="vd-drop"></span>' +
      '<span class="vd-drop"></span>';

    function allowed(node) {
      let el = node.parentElement;
      while (el) {
        if (SKIP_TAGS.has(el.tagName)) return false;
        if (el.isContentEditable) return false;
        if (el.hasAttribute('data-verdant-ignore')) return false;
        el = el.parentElement;
      }
      return true;
    }

    function mapText(value, table) {
      let out = value;
      for (const [from, to] of table) {
        if (out.includes(from)) out = out.split(from).join(to);
      }
      return out;
    }

    function rewriteNode(node, table) {
      if (!node || node.nodeType !== 3 || !allowed(node)) return;
      const before = node.nodeValue;
      const after = mapText(before, table);
      if (after === before) return;
      node.nodeValue = after;
      const parent = node.parentElement;
      if (parent && parent.hasAttribute('data-shimmer-text')) {
        parent.setAttribute('data-shimmer-text', after);
      }
    }

    function rewriteAttrs(el, table) {
      if (!el || el.nodeType !== 1) return;
      if (el.isContentEditable || el.hasAttribute('data-verdant-ignore')) return;
      for (const name of ATTRS) {
        if (!el.hasAttribute(name)) continue;
        const before = el.getAttribute(name);
        const after = mapText(before, table);
        if (after !== before) el.setAttribute(name, after);
      }
    }

    function rewriteTree(root, table) {
      if (!root) return;
      if (root.nodeType === 3) {
        rewriteNode(root, table);
        return;
      }
      if (root.nodeType !== 1) return;
      rewriteAttrs(root, table);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          return allowed(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        },
      });
      let node = walker.nextNode();
      while (node) {
        rewriteNode(node, table);
        node = walker.nextNode();
      }
      if (root.querySelectorAll) {
        root.querySelectorAll('[data-shimmer-text], [title], [aria-label], [placeholder]')
          .forEach((el) => rewriteAttrs(el, table));
      }
    }

    /* 文案只改两处宿主界面：运行状态与空态标题。
       不扫正文，避免把用户消息里的“深度求索”也改掉。 */
    function uiScope() {
      const running = document.querySelector('[data-chat-running]');
      const hero = document.querySelector('[class*="_composerHero"] [class*="_headline"]')
        || document.querySelector('[class*="_headline"]');
      return [running, hero].filter(Boolean);
    }

    function inUiScope(node) {
      const el = node && (node.nodeType === 3 ? node.parentElement : node);
      if (!el || !el.closest) return false;
      return Boolean(el.closest('[data-chat-running]') || el.closest('[class*="_headline"]'));
    }

    function refreshUiText(table) {
      for (const root of uiScope()) rewriteTree(root, table);
    }

    function attachCan() {
      const content = document.querySelector('[data-chat-running] [class*="_runningContent"]');
      if (!content || content.querySelector('.vd-can')) return;
      const can = document.createElement('span');
      can.className = 'vd-can';
      can.setAttribute('aria-hidden', 'true');
      can.setAttribute('data-verdant-can', 'on');
      can.innerHTML = CAN_HTML;
      const label = content.querySelector('[data-shimmer]') ||
        content.querySelector('[class*="_runningText"]');
      const icon = content.querySelector('[class*="_runningIcon"]') ||
        content.querySelector('[class*="_runningWhale"]');
      if (icon) {
        content.insertBefore(can, icon);
      } else if (label && label.parentElement === content) {
        content.insertBefore(can, label);
      } else if (label && label.parentElement) {
        label.parentElement.insertBefore(can, label);
      } else {
        content.prepend(can);
      }
    }

    function removeCans(root) {
      (root || document).querySelectorAll('.vd-can').forEach((el) => el.remove());
    }

    return {
      inject: [],
      apply(ctx) {
        let disposed = false;
        let sweep = 0;

        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.setAttribute('data-plugin', 'dsh-verdant-theme');
        style.textContent = CSS;

        const attach = () => {
          if (disposed) return;
          const existing = document.getElementById(STYLE_ID);
          if (existing && existing !== style) existing.remove();
          if (!style.isConnected) document.head.appendChild(style);
          else document.head.appendChild(style);
          document.documentElement.setAttribute(ROOT_FLAG, 'on');
          document.documentElement.setAttribute('data-verdant-version', VERSION);
        };

        attach();
        if (typeof queueMicrotask === 'function') queueMicrotask(attach);

        refreshUiText(PHRASES);
        attachCan();

        /* 词典注入：locale 服务可能比本插件晚就绪，先立刻试一次，之后在兜底轮询里补。 */
        let runtime = null;
        const tryPatchLocale = () => {
          if (disposed) return;
          if (!runtime) {
            try {
              runtime = ctx.locale || null;
            } catch (err) {
              runtime = null;
            }
          }
          if (runtime) patchLocale(runtime);
        };

        tryPatchLocale();
        if (typeof queueMicrotask === 'function') queueMicrotask(tryPatchLocale);
        for (const delay of [80, 350, 1200]) {
          window.setTimeout(() => {
            if (!disposed) tryPatchLocale();
          }, delay);
        }
        try {
          if (typeof ctx.on === 'function') ctx.on('locale/change', tryPatchLocale);
        } catch (err) {
          /* 事件挂不上时靠兜底轮询补。 */
        }

        /* 兜底：宿主重绘后在同一帧内（绘制之前）改回，肉眼看不到原文；
           词典注入生效时这里是空操作。 */
        const observer = new MutationObserver((records) => {
          if (disposed) return;
          for (const record of records) {
            if (record.type === 'characterData') {
              rewriteNode(record.target, PHRASES);
            } else if (record.type === 'attributes') {
              rewriteAttrs(record.target, PHRASES);
            } else {
              record.addedNodes.forEach((node) => {
                if (node.nodeType !== 1 && node.nodeType !== 3) return;
                if (inUiScope(node)) rewriteTree(node, PHRASES);
              });
            }
          }
          attachCan();
        });

        observer.observe(document.documentElement, {
          subtree: true,
          childList: true,
          characterData: true,
          attributes: true,
          attributeFilter: ATTRS,
        });

        /* 低频兜底：补词典注入（locale 服务若迟到）、运行状态与空态标题。 */
        sweep = window.setInterval(() => {
          if (disposed) return;
          tryPatchLocale();
          refreshUiText(PHRASES);
          attachCan();
        }, 900);

        const dispose = () => {
          if (disposed) return;
          disposed = true;
          observer.disconnect();
          if (sweep) window.clearInterval(sweep);
          removeCans(document);
          try {
            if (runtime) restoreLocale(runtime);
          } catch (err) {
            /* 词典可能随宿主一起卸载；失败不影响后续。 */
          }
          try {
            refreshUiText(REVERSE);
          } catch (err) {
            /* 卸载时宿主可能已拆 DOM；失败不影响后续。 */
          }
          style.remove();
          document.documentElement.removeAttribute(ROOT_FLAG);
          document.documentElement.removeAttribute('data-verdant-version');
        };

        try {
          if (typeof ctx.effect === 'function') ctx.effect(() => dispose);
          else if (typeof ctx.on === 'function') ctx.on('dispose', dispose);
        } catch (err) {
          /* 挂不上卸载钩子不影响注入；刷新页面会清理。 */
        }
      },
    };
  },
});
