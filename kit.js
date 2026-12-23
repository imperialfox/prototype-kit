/* Prototype kit 1.2.0 · MIT · https://github.com/imperialfox/prototype-kit
   Shared frame, controls, inspector and editing tools for clickable app prototypes, for any app.
   Prototype-only: nothing here is ever built into an app.
   Use: put the app in one element (e.g. <div id="app">), then call Kit.start({ app: 'Your app', root: '#app', controls: [...] }). */
(function () {
  'use strict';

  const DEV = {
    iphone: { w: 402, h: 874, r: 54, b: 10, label: 'iPhone' },
    ipad: { w: 820, h: 1180, r: 30, b: 14, label: 'iPad' },
    mac: { w: 1440, h: 900, r: 12, b: 3, label: 'Mac' }
  };
  const STY = { 68: 'Big numeral', 56: 'Big numeral', 44: 'Big numeral', 34: 'Large title', 28: 'Title 1', 22: 'Title 2', 20: 'Title 3', 17: 'Body', 16: 'Callout', 15: 'Subhead', 13: 'Footnote', 12: 'Caption 1', 11: 'Caption 2' };
  const PINK = '#e0457b', BLUE = '#007aff', RED = '#ff3b30', NS = 'http://www.w3.org/2000/svg';
  const RO = 'This version is read-only. Use “Make this the draft” to change it.', LOCKED = 'Locked. Double-click it to unlock.';
  const VERSION = '1.2.0';
  const AN = { l: 'Align left', c: 'Align centre', r: 'Align right', t: 'Align top', m: 'Align middle', b: 'Align bottom' };

  const S = {
    opts: null, root: null, el: {}, device: 'iphone', look: 0, motion: 0, inspect: false, flip: null, find: '', size: null, rz: null, guidesOn: true, ruler: 'auto', tab: 'props', folds: {}, solid: 0, skel: false, onion: 1, onionDepth: 2, userGuides: [], gd: null, lastTx: null, tweening: false, custom: {},
    phone: false, open: true, scale: 1,
    sel: [], key: null, multi: false, snap: true, alignTo: 'key', original: false, versions: [], viewing: -1, draftModel: null, saving: false, lastTap: null,
    model: { v: 1, edits: {} }, undo: [], redo: [], lastNudge: 0, nextGroup: 1,
    hover: null, ptr: null, guides: [], cursor: null, err: '', status: '', showText: false, copied: null,
    clean: false, box: false, popOpen: false, secs: {}, tok: new Map(), touched: new Set(), raf: 0, lsKey: '',
    corners: {}, partFlips: {}, real: {}, realMode: 0, realStrength: 1
  };

  /* ---------- small helpers ---------- */
  const r1 = v => Math.round(v);
  const fmt = v => { const n = Math.round(v * 10) / 10; return String(Number.isInteger(n) ? n : n.toFixed(1)); };
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
    return e;
  }
  function sv(tag, attrs, txt) {
    const e = document.createElementNS(NS, tag);
    for (const k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }
  function icon(k) {
    const s = sv('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    const L = (a, b, c, d) => s.appendChild(sv('line', { x1: a, y1: b, x2: c, y2: d }));
    const R = (x, y, w, hh) => s.appendChild(sv('rect', { x, y, width: w, height: hh, rx: 1 }));
    const P = d => s.appendChild(sv('path', { d }));
    switch (k) {
      case 'sliders': L(2, 4, 14, 4); L(2, 8, 14, 8); L(2, 12, 14, 12);
        [[5, 4], [11, 8], [7, 12]].forEach(([x, y]) => s.appendChild(sv('circle', { cx: x, cy: y, r: 1.8, fill: 'currentColor' }))); break;
      case 'chev': P('M6 3l5 5-5 5'); break;
      case 'min': P('M9.5 2.5v4h4M6.5 13.5v-4h-4'); break;
      case 'l': L(2, 2, 2, 14); R(4, 4, 9, 3); R(4, 9, 6, 3); break;
      case 'c': L(8, 2, 8, 14); R(3, 4, 10, 3); R(5, 9, 6, 3); break;
      case 'r': L(14, 2, 14, 14); R(3, 4, 9, 3); R(6, 9, 6, 3); break;
      case 't': L(2, 2, 14, 2); R(4, 4, 3, 9); R(9, 4, 3, 6); break;
      case 'm': L(2, 8, 14, 8); R(4, 3, 3, 10); R(9, 5, 3, 6); break;
      case 'b': L(2, 14, 14, 14); R(4, 3, 3, 9); R(9, 6, 3, 6); break;
      case 'dx': L(2, 2, 2, 14); L(14, 2, 14, 14); R(5, 5, 2, 6); R(9, 5, 2, 6); break;
      case 'dy': L(2, 2, 14, 2); L(2, 14, 14, 14); R(5, 5, 6, 2); R(5, 9, 6, 2); break;
      case 'insp': s.appendChild(sv('path', { d: 'M2.5 6V3.5a1 1 0 011-1H6M10 2.5h2.5a1 1 0 011 1V6M2.5 10v2.5a1 1 0 001 1H6' })); P('M8.5 8.5l5.5 2-2.3.9-.9 2.3z'); break;
      case 'iphone': s.appendChild(sv('rect', { x: 4.5, y: 1.5, width: 7, height: 13, rx: 2 })); L(7, 12.5, 9, 12.5); break;
      case 'ipad': s.appendChild(sv('rect', { x: 2.5, y: 1.5, width: 11, height: 13, rx: 2 })); L(6.8, 12.5, 9.2, 12.5); break;
      case 'mac': s.appendChild(sv('rect', { x: 2, y: 3, width: 12, height: 8, rx: 1.5 })); L(.8, 13.2, 15.2, 13.2); break;
      case 'light': s.appendChild(sv('circle', { cx: 8, cy: 8, r: 2.8 })); [[8, .9, 8, 2.3], [8, 13.7, 8, 15.1], [.9, 8, 2.3, 8], [13.7, 8, 15.1, 8], [3, 3, 4, 4], [12, 12, 13, 13], [13, 3, 12, 4], [4, 12, 3, 13]].forEach(a => L(...a)); break;
      case 'dark': P('M13.2 9.6A5.6 5.6 0 016.4 2.8a5.6 5.6 0 106.8 6.8z'); break;
      case 'side': s.appendChild(sv('rect', { x: 1.8, y: 2.8, width: 12.4, height: 10.4, rx: 2 })); L(6, 3, 6, 13); break;
      case 'eye': P('M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8z'); s.appendChild(sv('circle', { cx: 8, cy: 8, r: 1.9 })); break;
      case 'full': P('M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10'); break;
      case 'find': s.appendChild(sv('circle', { cx: 7, cy: 7, r: 4.3 })); L(10.3, 10.3, 13.8, 13.8); break;
      case 'tButton': s.appendChild(sv('rect', { x: 1.8, y: 5, width: 12.4, height: 6, rx: 3 })); break;
      case 'tText': P('M3.5 3.5h9M8 3.5v9'); break;
      case 'tHeading': P('M4 3v10M12 3v10M4 8h8'); break;
      case 'tImage': s.appendChild(sv('rect', { x: 2, y: 3, width: 12, height: 10, rx: 1.5 })); P('M2.5 11l3.5-3.5 3 3 2-2 2.5 2.5'); break;
      case 'tList': L(5.5, 4, 14, 4); L(5.5, 8, 14, 8); L(5.5, 12, 14, 12); L(2, 4, 2.2, 4); L(2, 8, 2.2, 8); L(2, 12, 2.2, 12); break;
      case 'tBox': s.appendChild(sv('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 2, 'stroke-dasharray': '2.2 2' })); break;
      case 'undo': P('M5 3.5L2 6.5l3 3M2 6.5h8a4 4 0 010 8H8'); break;
      case 'redo': P('M11 3.5l3 3-3 3M14 6.5H6a4 4 0 000 8h2'); break;
    }
    return s;
  }
  const store = (() => { try { const t = '__kit_t'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return localStorage; } catch (e) { return null; } })();

  /* ---------- keys, names, geometry ---------- */
  function pathOf(el) {
    const parts = []; let e = el;
    while (e && e !== S.root) { const p = e.parentElement; if (!p) return null; parts.unshift(e.__ki != null ? e.__ki : [...p.children].indexOf(e)); e = p; }
    return parts.join('.');
  }
  // Every key carries its page's ID after @@, so a change made on one page can't land on another. Copies (d:) go by their original's page.
  const AT = '@@';
  const pageNow = () => { const o = S.opts; try { if (o.page) return String(o.page() || ''); } catch (e) { return ''; } return o.pages.length ? (pageList()[S.pageAt || 0] || {}).id || '' : ''; };
  const pageOf = k => { const i = k.indexOf(AT); return i < 0 ? '' : k.slice(i + AT.length); };
  const homeOf = k => { for (let n = 0; n < 9 && k.startsWith('d:'); n++) { const e = S.model.edits[k]; if (!e || !e.dup) return ''; k = e.dup.of; } return pageOf(k); };
  function keyOf(el) { const k = keyOn(el), p = k.startsWith('d:') ? '' : pageNow(); return p ? k + AT + p : k; }
  function keyOn(el) {
    if (el.dataset && el.dataset.kitDup) return 'd:' + el.dataset.kitDup;
    const n = el.getAttribute && el.getAttribute('data-name');
    if (n && S.root.querySelectorAll('[data-name="' + CSS.escape(n) + '"]').length === 1) return 'n:' + n;
    return 'p:' + pathOf(el);
  }
  function elOf(k) {
    if (!k) return null;
    const pg = pageOf(k), now = pageNow();
    if (pg ? pg !== now : now && !k.startsWith('d:')) return null;
    return find(pg ? k.slice(0, k.indexOf(AT)) : k);
  }
  function find(k) {
    if (k.startsWith('d:')) return S.root.querySelector('[data-kit-dup="' + CSS.escape(k.slice(2)) + '"]');
    if (k.startsWith('n:')) return S.root.querySelector('[data-name="' + CSS.escape(k.slice(2)) + '"]:not([data-kit-dup])');
    let e = S.root;
    for (const i of k.slice(2).split('.')) { if (i === '') continue; e = e && ([...e.children].find(x => x.__ki === +i) || e.children[+i]); }
    return e && e !== S.root ? e : null;
  }
  function nameOf(el) {
    if (!el) return '';
    const n = el.getAttribute('data-name'); if (n) return n;
    const al = el.getAttribute('aria-label');
    const tag = el.tagName.toLowerCase(), role = el.getAttribute('role');
    const txt = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
    const short = txt.length > 24 ? txt.slice(0, 23) + '…' : txt;
    const near = () => { const p = el.parentElement && el.parentElement.closest('[data-name]'); return p && S.root.contains(p) ? p.getAttribute('data-name') : 'screen'; };
    if (tag === 'button' || role === 'button' || role === 'tab') return 'Button: ' + (al || short || 'icon');
    if (tag === 'a') return 'Link: ' + (al || short || 'link');
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return 'Text box' + (el.placeholder ? ': ' + el.placeholder : '');
    if (/^h[1-6]$/.test(tag)) return 'Heading: ' + (short || 'empty');
    if (tag === 'img') return 'Image' + (el.alt ? ': ' + el.alt : '');
    if (tag === 'svg') return al ? 'Icon: ' + al : 'Icon in ' + near();
    if (el instanceof SVGElement) return tag === 'text' ? 'Chart text: ' + short : 'Shape in ' + near();
    if (tag === 'li' || role === 'listitem') return 'Row: ' + (short || 'empty');
    if (tag === 'ul' || tag === 'ol') return 'List in ' + near();
    const own = [...el.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
    if (own && short) return 'Text: ' + short;
    return 'Box in ' + near();
  }
  const scr = () => S.el.screen;
  function sRect() { return scr().getBoundingClientRect(); }
  function sc() { const r = sRect(); return (r.width / (scr().offsetWidth || 1)) || 1; }
  function rectOf(el) { const a = el.getBoundingClientRect(), b = sRect(), s = sc(); return { x: (a.left - b.left) / s, y: (a.top - b.top) / s, w: a.width / s, h: a.height / s }; }
  function pt(cx, cy) { const b = sRect(), s = sc(); return { x: (cx - b.left) / s, y: (cy - b.top) / s }; }
  function bounds(list) {
    const rs = list.map(o => (o.nodeType ? rectOf(o) : o));
    const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y));
    return { x, y, w: Math.max(...rs.map(r => r.x + r.w)) - x, h: Math.max(...rs.map(r => r.y + r.h)) - y };
  }
  function contentBox(el) {
    const r = rectOf(el), cs = getComputedStyle(el), n = p => parseFloat(cs[p]) || 0;
    const l = n('borderLeftWidth') + n('paddingLeft'), t = n('borderTopWidth') + n('paddingTop');
    return { x: r.x + l, y: r.y + t, w: r.w - l - n('borderRightWidth') - n('paddingRight'), h: r.h - t - n('borderBottomWidth') - n('paddingBottom') };
  }
  function scrollable(el) {
    let e = el;
    while (e && e !== scr()) {
      if (e.nodeType === 1) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) return e; }
      e = e.parentElement;
    }
    return null;
  }
  const liveSel = () => { S.sel = S.sel.filter(e => e.isConnected && S.root.contains(e)); return S.sel; };

  /* ---------- the edit model ---------- */
  function E(el) { const k = keyOf(el); return S.model.edits[k] || (S.model.edits[k] = { name: nameOf(el) }); }
  function peek(el) { return S.model.edits[keyOf(el)] || null; }
  const isLocked = el => !!(peek(el) || {}).lock;
  function prune() {
    const ed = S.model.edits;
    for (const k in ed) {
      const e = ed[k];
      if (e.dx && Math.abs(e.dx) < 0.05) delete e.dx; if (e.dy && Math.abs(e.dy) < 0.05) delete e.dy;
      if (e.dx === 0) delete e.dx; if (e.dy === 0) delete e.dy;
      ['w', 'h', 'r'].forEach(f => {
        if (e[f] == null) { delete e[f]; delete e[f + '0']; }
        else if (e[f + '0'] != null && Math.abs(e[f] - e[f + '0']) < 0.5) { delete e[f]; delete e[f + '0']; }
      });
      if (e.note != null && !String(e.note).trim()) delete e.note;
      if (e.order && e.order.every((v, i) => v === i)) { delete e.order; delete e.moved; }
      if (e.order) continue;
      if (!e.g) delete e.g;
      if (!e.lock) delete e.lock;
      if (!e.dx && !e.dy && e.w == null && e.h == null && e.r == null && !e.note && !e.g && !e.lock && !e.dup) delete ed[k];
    }
  }
  function applyEl(el, e) {
    if (!el) return;
    if (!el.__kitOrig) { const st = el.style; el.__kitOrig = { translate: st.translate, width: st.width, height: st.height, borderRadius: st.borderRadius, boxSizing: st.boxSizing, flex: st.flex }; }
    const o = el.__kitOrig, st = el.style;
    const on = e && !S.original;
    st.translate = on && (e.dx || e.dy) ? `${e.dx || 0}px ${e.dy || 0}px` : o.translate;
    const sized = on && (e.w != null || e.h != null);
    st.boxSizing = sized ? 'border-box' : o.boxSizing;
    st.flex = sized ? '0 0 auto' : o.flex;
    st.width = on && e.w != null ? e.w + 'px' : o.width;
    st.height = on && e.h != null ? e.h + 'px' : o.height;
    st.borderRadius = on && e.r != null ? e.r + 'px' : o.borderRadius;
  }
  function makeClone(src, id, name) {
    const c = src.cloneNode(true);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    c.querySelectorAll('[data-name],[data-kit-dup]').forEach(n => { n.removeAttribute('data-name'); n.removeAttribute('data-kit-dup'); });
    c.setAttribute('data-name', name); c.dataset.kitDup = id; c.setAttribute('aria-hidden', 'true'); c.classList.add('kit-copy');
    const o = src.__kitOrig || {}, st = c.style;
    st.translate = o.translate || ''; st.position = 'absolute'; st.left = src.offsetLeft + 'px'; st.top = src.offsetTop + 'px';
    st.width = src.offsetWidth + 'px'; st.height = src.offsetHeight + 'px'; st.margin = '0'; st.boxSizing = 'border-box'; st.zIndex = '1';
    src.after(c); return c;
  }
  function syncDups() {
    // Copies made with Option-drag live in the model, so undo, versions and reloads bring them back or take them away.
    const want = new Set();
    for (const k in S.model.edits) {
      const e = S.model.edits[k]; if (!e.dup) continue;
      const pg = homeOf(k); if (pg && pg !== pageNow()) continue; // its page isn't open, so neither is the copy
      const id = k.slice(2); want.add(id);
      const src = elOf(e.dup.of); if (!(src instanceof HTMLElement)) continue;
      const have = S.root.querySelector('[data-kit-dup="' + CSS.escape(id) + '"]');
      // Re-seat existing copies on their original each time, so a reload or a layout change can't leave them adrift.
      if (have) { have.style.left = src.offsetLeft + 'px'; have.style.top = src.offsetTop + 'px'; continue; }
      makeClone(src, id, e.name);
    }
    S.root.querySelectorAll('[data-kit-dup]').forEach(c => { if (!want.has(c.dataset.kitDup)) { S.touched.delete(c); c.remove(); } });
  }
  function applyOrder(el, order) {
    const kids = [...el.children].filter(x => !(x.dataset && x.dataset.kitDup)); if (!kids.some(x => x.__ki != null)) { if (!order) return; kids.forEach((x, i) => { x.__ki = i; }); }
    const by = [...kids].sort((a, b) => (a.__ki ?? 1e3) - (b.__ki ?? 1e3)), want = order && order.length === kids.length ? order.map(i => by[i]) : by;
    if (want.every((x, i) => x === kids[i])) return; want.forEach(x => el.append(x));
  }
  // Changes saved by kit 1.1 don't say which page they're from: each goes to the first page that has its part, and stays there.
  function claim() {
    const p = pageNow(); if (!p) return; let hit = false;
    const all = [S.model, S.draftModel].concat(S.versions.map(v => v.model)).filter(Boolean), old = new Set(all.flatMap(m => Object.keys(m.edits)).filter(k => !k.startsWith('d:') && !pageOf(k)));
    old.forEach(k => {
      const el = find(k), named = all.map(m => m.edits[k]).find(Boolean); if (!el || nameOf(el) !== named.name || !el.getClientRects().length) return; hit = true;
      all.forEach(m => { const e = m.edits[k]; if (e) { delete m.edits[k]; if (!m.edits[k + AT + p]) m.edits[k + AT + p] = e; } Object.values(m.edits).forEach(x => { if (x.dup && x.dup.of === k) x.dup.of = k + AT + p; }); });
    });
    if (hit) { save(); saveVersions(); }
  }
  function applyAll() {
    claim();
    S.scrollers = null; const ord = new Set(); for (const k in S.model.edits) { const o = S.model.edits[k].order, el = o && elOf(k); if (el) { ord.add(el); applyOrder(el, S.original ? null : o); } }
    (S.ordered || []).forEach(el => { if (!ord.has(el) && el.isConnected) applyOrder(el, null); }); S.ordered = ord;
    syncDups();
    const seen = new Set();
    for (const k in S.model.edits) { const el = elOf(k); if (el) { seen.add(el); S.touched.add(el); applyEl(el, S.model.edits[k]); } }
    S.touched.forEach(el => { if (!seen.has(el)) { applyEl(el, null); if (!el.isConnected) S.touched.delete(el); } });
  }
  function members(el) {
    const e = peek(el);
    if (!e || !e.g) return [el];
    const out = [];
    for (const k in S.model.edits) if (S.model.edits[k].g === e.g) { const m = elOf(k); if (m) out.push(m); }
    return out.length ? out : [el];
  }
  function units() {
    const m = new Map();
    liveSel().forEach(o => { const e = peek(o); const k = e && e.g ? 'g' + e.g : o; if (!m.has(k)) m.set(k, []); m.get(k).push(o); });
    return [...m.values()];
  }
  function changeList() {
    const out = [];
    for (const k in S.model.edits) {
      const e = S.model.edits[k];
      if (!e.dx && !e.dy && e.w == null && e.h == null && e.r == null && !e.note && !e.dup && !e.order) continue;
      const el = elOf(k);
      out.push({ k, e, el, r: el ? rectOf(el) : { x: 0, y: 1e9 } });
    }
    return out.sort((a, b) => (a.r.y - b.r.y) || (a.r.x - b.r.x));
  }
  function groupsList() {
    const m = new Map();
    for (const k in S.model.edits) { const e = S.model.edits[k]; if (e.g) { if (!m.has(e.g)) m.set(e.g, []); m.get(e.g).push(e.name); } }
    return [...m.values()].filter(g => g.length > 1);
  }
  function changesText() {
    const list = changeList(), gs = groupsList();
    if (!list.length && !gs.length) return '';
    const lines = headerLines().concat(['']);
    list.forEach((c, i) => {
      const k = c.k, e = c.e, parts = [], mv = [];
      if (e.dup) {
        const se = S.model.edits[e.dup.of] || {}, ox = (e.dx || 0) - (se.dx || 0), oy = (e.dy || 0) - (se.dy || 0), om = [];
        if (ox) om.push((ox > 0 ? 'right ' : 'left ') + fmt(Math.abs(ox))); if (oy) om.push((oy > 0 ? 'down ' : 'up ') + fmt(Math.abs(oy)));
        parts.push(`add a copy of ${e.dup.ofName}, ` + (om.length ? 'placed ' + om.join(', ') + ' from it' : 'on top of it'));
      } else {
        if (e.dx) mv.push((e.dx > 0 ? 'right ' : 'left ') + fmt(Math.abs(e.dx)));
        if (e.dy) mv.push((e.dy > 0 ? 'down ' : 'up ') + fmt(Math.abs(e.dy)));
      }
      if (mv.length) parts.push('move ' + mv.join(', '));
      if (e.w != null) parts.push(`width ${fmt(e.w0)} → ${fmt(e.w)}`);
      if (e.h != null) parts.push(`height ${fmt(e.h0)} → ${fmt(e.h)}`);
      if (e.order && e.moved) parts.push(e.moved);
      if (e.r != null) { const n = S.opts.parts && cornerName(e.r); parts.push(n ? `use \`${n}\` (${fmt(e.r)}) for its corners, was ${fmt(e.r0)}` : `corners ${fmt(e.r0)} → ${fmt(e.r)}` + (S.opts.parts ? ', not a kit corner' : '')); }
      let line = `${i + 1}. ${homeOf(k) ? homeOf(k) + ' › ' : ''}${e.name}` + (parts.length ? ': ' + parts.join('; ') : '');
      if (e.note) line += (parts.length ? '\n   ' : ' · ') + 'Note: ' + e.note.trim();
      lines.push(line);
    });
    if (gs.length) { lines.push(''); gs.forEach(g => lines.push('Grouped: ' + g.join(', '))); }
    return lines.join('\n');
  }

  // How this app's settings, springs and timings differ from the parts kit's own (not counting the ones flipped here)
  function partsDiffer() {
    if (!S.opts.parts || !window.Parts) return ''; let d = [];
    try { d = Parts.differences({ root: S.root }).filter(x => x.kind !== 'element' && !(x.name in S.partFlips)); } catch (e) { }
    return d.length ? ` The app differs from the parts kit: ${d.slice(0, 12).map(x => x.name + ' ' + (typeof x.app === 'object' ? JSON.stringify(x.app) : x.app)).join(', ')}${d.length > 12 ? ` and ${d.length - 12} more` : ''}.` : '';
  }
  function headerLines() {
    // The shared header (SHARED.md, note format v1): pasted changes and stored notes say the same things.
    const d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const o = S.opts, scrn = o.title || o.screen ? `${o.title || o.screen}${o.title && o.screen ? ' (' + o.screen + ')' : ''}` : '';
    const ver = (o.version ? o.version + ', ' : '') + (S.viewing >= 0 ? `version “${S.versions[S.viewing].name}”` : 'Draft');
    const bits = ['Source: prototype', o.app ? 'App: ' + o.app : '', scrn ? 'Screen: ' + scrn : '', 'Prototype: ' + o.id, 'Version: ' + ver, 'Kit ' + VERSION].filter(Boolean);
    if (S.opts.parts && window.Parts) { bits.push('Parts kit ' + Parts.version); Object.keys(S.partFlips).forEach(k => bits.push(`Setting \`${k}\` → ${S.partFlips[k].to}`)); }
    return [`Prototype changes · note format v1 · ${d}`, bits.join(' · '), `Measured in ${DEV[S.device].label} points.` + partsDiffer()];
  }

  /* ---------- undo and saving ---------- */
  const snapM = () => ({ m: JSON.stringify(S.model), sel: liveSel().map(keyOf), key: S.key ? keyOf(S.key) : null });
  function saveVersions() { if (!store) return; try { store.setItem(S.lsKey + ':versions', JSON.stringify(S.versions)); } catch (e) { S.err = "Couldn't keep the versions on this device"; } }
  function save(fromStore) {
    if (S.viewing >= 0) return; seeParts();
    if (!fromStore) SYNC.t = Math.max(Date.now(), SYNC.t + 1);
    if (store) try { store.setItem(S.lsKey, JSON.stringify(S.model)); store.setItem(S.lsKey + ':t', String(SYNC.t)); } catch (e) { S.err = "Couldn't keep your changes on this device"; }
    if (!fromStore) pushSoon();
  }
  function load() {
    if (!store) return;
    try {
      const raw = store.getItem(S.lsKey); if (!raw) return;
      const m = JSON.parse(raw); if (!m || typeof m !== 'object' || !m.edits || typeof m.edits !== 'object') return;
      const ok = cleanEdits(m.edits);
      S.model = { v: 1, edits: ok };
      S.nextGroup = 1 + Math.max(0, ...Object.values(ok).map(e => e.g || 0));
    } catch (e) { /* unreadable saved changes are ignored; the prototype opens clean */ }
    try {
      const v = JSON.parse(store.getItem(S.lsKey + ':versions') || '[]');
      if (Array.isArray(v)) S.versions = v.filter(x => x && typeof x.name === 'string' && x.model && x.model.edits && typeof x.model.edits === 'object').slice(0, 30).map(x => ({ name: x.name.slice(0, 24), model: { v: 1, edits: cleanEdits(x.model.edits) } }));
    } catch (e) { S.versions = []; }
  }
  function cleanEdits(edits) {
    const ok = {};
    for (const k in edits) {
      const e = edits[k]; if (!e || typeof e !== 'object' || !/^[npd]:/.test(k)) continue;
      const c = { name: String(e.name || 'Box').slice(0, 80) };
      ['dx', 'dy', 'w', 'h', 'r', 'w0', 'h0', 'r0', 'g'].forEach(f => { if (Number.isFinite(e[f])) c[f] = e[f]; });
      if (Array.isArray(e.order) && e.order.length < 200 && e.order.every(Number.isInteger)) { c.order = e.order; c.moved = String(e.moved || '').slice(0, 600); }
      if (typeof e.note === 'string') c.note = e.note.slice(0, 500);
      if (e.lock === true) c.lock = true;
      if (k.startsWith('d:') && e.dup && typeof e.dup.of === 'string') c.dup = { of: e.dup.of.slice(0, 300), ofName: String(e.dup.ofName || 'a part').slice(0, 80) };
      if (k.startsWith('d:') && !c.dup) continue;
      ok[k] = c;
    }
    return ok;
  }
  function commit(name, fn) {
    const before = snapM();
    fn(); prune(); applyAll();
    if (before.m !== JSON.stringify(S.model)) { S.undo.push({ name, st: before }); if (S.undo.length > 300) S.undo.shift(); S.redo = []; save(); }
    render();
  }
  function restore(st) { S.model = JSON.parse(st.m); S.sel = st.sel.map(elOf).filter(Boolean); S.key = st.key ? elOf(st.key) : null; applyAll(); save(); }
  function undo() { S.err = ''; if (S.viewing >= 0) { S.err = 'Go back to Draft to undo'; return render(); } if (!S.undo.length) { S.status = 'Nothing to undo'; return render(); } const u = S.undo.pop(); S.redo.push({ name: u.name, st: snapM() }); restore(u.st); S.status = 'Undid ' + u.name.toLowerCase(); render(); }
  function redo() { S.err = ''; if (S.viewing >= 0) { S.err = 'Go back to Draft to redo'; return render(); } if (!S.redo.length) { S.status = 'Nothing to redo'; return render(); } const u = S.redo.pop(); S.undo.push({ name: u.name, st: snapM() }); restore(u.st); S.status = 'Redid ' + u.name.toLowerCase(); render(); }

  /* ---------- notes in the shared format (SHARED.md, note format v1) ---------- */
  const TYPED = el => !el || el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName);
  function elPath(el) {
    const out = []; let e = el;
    while (e && e !== S.root && out.length < 6) {
      const c = [...(e.classList || [])].filter(x => !x.startsWith('kit-')).slice(0, 2);
      out.unshift(e.tagName.toLowerCase() + (c.length ? '.' + c.join('.') : '')); e = e.parentElement;
    }
    return out.join(' > ');
  }
  function elDetail(el) {
    if (!el) return null;
    const cs = getComputedStyle(el), txt = TYPED(el) ? '' : (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    return { tag: el.tagName.toLowerCase(), cls: [...el.classList].filter(x => !x.startsWith('kit-')).join(' '), text: txt, path: elPath(el),
      style: { font: cs.fontSize + ' ' + cs.fontWeight, lh: cs.lineHeight, color: cs.color, bg: cs.backgroundColor, pad: cs.padding, radius: cs.borderTopLeftRadius } };
  }
  function hashOf(t) { let x = 5381; for (let i = 0; i < t.length; i++) x = ((x * 33) ^ t.charCodeAt(i)) >>> 0; return x.toString(36); }
  const noteId = k => 'p-' + k.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 40) + '-' + hashOf(k);
  function editsOf(e) {
    const o = {};
    if (e.dx || e.dy) o.move = { dx: e.dx || 0, dy: e.dy || 0 };
    if (e.w != null) o.width = [e.w0, e.w]; if (e.h != null) o.height = [e.h0, e.h]; if (e.r != null) o.corners = [e.r0, e.r];
    if (e.dup) o.copyOf = e.dup.ofName; if (e.order) { o.order = e.order; o.moved = e.moved; }
    return o;
  }
  const GEO = new Map(); // where each changed part last was: a note is often saved, or saved again, after its page has closed
  function seeParts() {
    const W = scr().offsetWidth || 1, H = scr().offsetHeight || 1, f = v => Math.round(v * 10) / 10;
    for (const k in S.model.edits) {
      const el = elOf(k), r = el && rectOf(el); if (!r || (!r.w && !r.h)) continue;
      GEO.set(k, { part: el.getAttribute('data-name') && !el.dataset.kitDup ? el.getAttribute('data-name') : null, device: S.device, element: elDetail(el),
        box: { x: +(r.x / W).toFixed(4), y: +(r.y / H).toFixed(4), w: +(r.w / W).toFixed(4), h: +(r.h / H).toFixed(4) }, px: { x: f(r.x), y: f(r.y), w: f(r.w), h: f(r.h) } });
    }
  }
  function noteRecords() {
    // One record per part with a note or a change, in the draft as it is on screen now.
    const out = new Map(), none = { x: 0, y: 0, w: 0, h: 0 }; seeParts();
    for (const k in S.model.edits) {
      const e = S.model.edits[k], ed = editsOf(e);
      if (!e.note && !Object.keys(ed).length) continue;
      const id = noteId(k), g = GEO.get(k) || SYNC.notes.get(id) || {}, pg = homeOf(k), page = pg && pageList().find(p => p.id === pg);
      out.set(id, {
        v: 1, source: 'prototype', app: S.opts.app || '', screen: pg || S.opts.screen || '', screenTitle: page ? page.name : S.opts.title || '',
        part: g.part || null, name: e.name, key: k,
        text: (e.note || '').trim(), kind: '', status: 'open',
        box: g.box || none, px: g.px || none, device: g.device || S.device,
        element: g.element || null, edits: ed,
        from: { prototype: S.opts.id, version: S.opts.version || '', kit: VERSION }
      });
    }
    return out;
  }
  const sigOf = r => JSON.stringify([r.text, r.edits, r.part, r.name]);

  /* ---------- the page's own store on claude.ai, so Claude can read the notes ---------- */
  const SYNC = { db: null, state: 'local', t: 0, by: Math.random().toString(36).slice(2, 10), timer: 0, ready: false, notes: new Map(), notesIn: false, busy: false, again: false };
  function pushSoon(ms) { if (!SYNC.db || !SYNC.ready) return; clearTimeout(SYNC.timer); SYNC.timer = setTimeout(push, ms == null ? 500 : ms); }
  async function push() {
    if (S.viewing >= 0) return; // notes describe the draft; they catch up on the way back to Draft
    if (!SYNC.notesIn) return pushSoon(300);
    if (SYNC.busy) { SYNC.again = true; return; }
    SYNC.busy = true;
    const db = SYNC.db, now = new Date().toISOString();
    try {
      await db.doc('kit/draft').set({ v: 1, model: { v: 1, edits: S.model.edits }, t: SYNC.t, by: SYNC.by, updated: now, kit: VERSION, prototype: S.opts.id });
      const want = noteRecords(); let n = Math.max(0, ...[...SYNC.notes.values()].map(x => x.n || 0));
      for (const [id, r] of want) {
        const old = SYNC.notes.get(id);
        r.n = old && old.n ? old.n : ++n;
        r.created = old && old.created || now;
        // Claude or Ivan may have set a status; keep it, unless the note or change itself has changed since.
        if (old && old.status) r.status = sigOf(old) === sigOf(r) || !['fixed', 'dismissed'].includes(old.status) ? old.status : 'open';
        const same = old && JSON.stringify(Object.assign({}, old, { updated: 0 })) === JSON.stringify(Object.assign({}, r, { updated: 0 }));
        if (same) continue;
        r.updated = now;
        await db.collection('notes').doc(id).set(r); SYNC.notes.set(id, r);
      }
      for (const [id, old] of [...SYNC.notes]) if (old.source === 'prototype' && !want.has(id)) { await db.collection('notes').doc(id).delete(); SYNC.notes.delete(id); }
      SYNC.state = 'ok';
    } catch (e) { SYNC.state = 'error'; SYNC.code = e && e.code; }
    SYNC.busy = false; if (SYNC.shown !== SYNC.state) renderPanel();
    if (SYNC.again) { SYNC.again = false; pushSoon(0); }
  }
  function adopt(v, live) {
    const m = { v: 1, edits: cleanEdits((v.model && v.model.edits) || {}) };
    SYNC.t = Math.max(SYNC.t, v.t || 0);
    const cur = S.viewing >= 0 ? S.draftModel : S.model;
    if (JSON.stringify(m.edits) === JSON.stringify(cur.edits)) return;
    if (S.viewing >= 0) S.draftModel = m;
    else {
      if (live) { S.undo.push({ name: 'Changes from another device', st: snapM() }); S.redo = []; S.status = 'Updated with changes made on another device'; }
      S.model = m; S.sel = S.sel.filter(el => el.isConnected); applyAll();
    }
    S.nextGroup = 1 + Math.max(0, ...Object.values(m.edits).map(e => e.g || 0));
    if (store) try { store.setItem(S.lsKey, JSON.stringify(m)); store.setItem(S.lsKey + ':t', String(SYNC.t)); } catch (e) { }
    render();
  }
  async function connectStore() {
    let db = null;
    try { if (typeof claude !== 'undefined' && claude && claude.use) db = await claude.use('db'); } catch (e) { }
    if (!db) { SYNC.state = 'local'; renderPanel(); return; }
    SYNC.db = db; SYNC.state = 'loading'; renderPanel();
    let first = true;
    try {
      db.collection('notes').onSnapshot(snap => { SYNC.notes = new Map(snap.docs.map(d => [d.id, d.data()])); SYNC.notesIn = true; }, () => { });
      db.doc('kit/draft').onSnapshot(d => {
        const v = d.exists ? d.data() : null;
        if (first) {
          first = false; SYNC.ready = true; SYNC.state = 'ok';
          // Whichever is newer wins: what this device has, or what the page keeps.
          if (v && v.model && (v.t || 0) > SYNC.t) adopt(v, false);
          pushSoon(0);
          renderPanel(); return;
        }
        if (v && v.model && v.by !== SYNC.by && (v.t || 0) > SYNC.t && !S.ptr) adopt(v, true);
      }, e => { SYNC.state = 'error'; SYNC.code = e && e.code; renderPanel(); });
    } catch (e) { SYNC.state = 'error'; renderPanel(); }
  }
  const NOPARTS = 'The parts kit isn’t on this page, so parts: true does nothing. Load parts-kit.css and parts-kit.js before Kit.start.';
  function storeLine() {
    const t = { local: 'Notes and changes are kept on this device', loading: 'Connecting to this page’s store…', ok: 'Notes and changes are kept on this page, so Claude can read them', error: 'Couldn’t reach this page’s store' + (SYNC.code ? ' (' + SYNC.code + ')' : '') + '. Kept on this device for now' }[SYNC.state];
    SYNC.shown = SYNC.state;
    const lost = S.opts.parts && !window.Parts;
    return h('div', { class: 'kit-foot' }, h('div', { class: 'kit-store is-' + SYNC.state, role: 'status' }, t), h('div', null, `Prototype kit ${VERSION}` + (S.opts.parts && !lost ? ` · Parts kit ${Parts.version}` : '')), lost ? h('div', { class: 'kit-bad' }, NOPARTS) : '');
  }

  /* ---------- the real app, from the Atlas, over or beside the prototype ---------- */
  function realSrc() { return S.real[S.device] || ''; }
  function setReal(src) {
    S.real = !src ? {} : typeof src === 'string' ? { iphone: src } : Object.assign({}, src);
    S.el.realImg.removeAttribute('src'); S.el.realSide.querySelector('img').removeAttribute('src');
    if (!Object.keys(S.real).filter(k => DEV[k] && S.real[k]).length) S.realMode = 0;
    renderPanel(); applyReal();
  }
  function applyReal() {
    const src = realSrc(), mode = src ? (S.phone && S.realMode === 2 ? 1 : S.realMode) : 0;
    const over = S.el.realImg, side = S.el.realSide, simg = side.querySelector('img');
    if (mode && over.getAttribute('src') !== src) { over.src = src; simg.src = src; }
    over.style.display = mode === 1 && !S.original ? 'block' : 'none';
    over.style.opacity = String([0.3, 0.5, 0.8][S.realStrength]);
    side.style.display = mode === 2 ? 'block' : 'none';
    document.body.classList.toggle('kit-beside', mode === 2);
  }

  /* ---------- the parts kit link ---------- */
  // The named corners, read from the parts kit in force, so an app's own values count.
  const CORNER = { '--r-small': 10, '--r-medium': 14, '--r-card': 20, '--r-large': 26, '--r-actions': 28, '--r-alert': 34, '--r-sheet': 46 };
  function readCorners() { const cs = getComputedStyle(scr()); S.corners = {}; for (const n in CORNER) { const v = parseFloat(cs.getPropertyValue(n)); S.corners[n] = Number.isFinite(v) ? v : CORNER[n]; } }
  const cornerName = v => Object.keys(S.corners).find(k => Math.abs(S.corners[k] - v) < .5) || '';
  // Class → name and number in the Parts gallery. The first match wins, so the most particular come first.
  const PK = [['Tab bar', 4, 'tabbar tab tab-ind'], ['Tab bar, folded away', 5, 'tab-pill'], ['Tab bar with search', 6, 'search-circle search-field search-close dock'], ['Pushed page', 10, 'push'],
    ['Soft edge under bars', 51, 'edge edge-blur edge-bottom'], ['Top bar', 2, 'topbar topbar-title bar-slot'], ['Large title', 3, 'large-title date-line'], ['Chips', 18, 'chip chip-add chips'], ['Badges', 19, 'badge tag'],
    ['Switch', 21, 'switch switch-knob switch-row'], ['Slider', 22, 'slider slider-track slider-fill slider-thumb'], ['Segmented control', 23, 'seg seg-ind'], ['Stepper', 24, 'stepper stepper-value stepper-div'], ['Progress', 25, 'progress spinner ring'],
    ['Search field', 26, 'search'], ['Text area', 29, 'area'], ['Text field', 27, 'field field-clear'], ['Swipe actions', 39, 'swipe swipe-front swipe-actions'], ['Reorderable list', 40, 'reorder grip'],
    ['Menu with submenu', 45, 'submenu'], ['Pull-down menu', 16, 'menu menu-item menu-label'], ['Popover', 44, 'popover'], ['Action sheet', 47, 'actions actions-group action'], ['Alert', 48, 'alert alert-btn'], ['Toast', 49, 'toast toast-undo'],
    ['Full-screen cover', 43, 'cover cover-body'], ['Sheet', 41, 'sheet sheet-body sheet-head sheet-close grabber'], ['List row', 35, 'row tile row-text row-value chev'], ['Grouped section', 36, 'section-head section-foot list'], ['Divider', 38, 'divider'],
    ['Glass container', 33, 'container'], ['Card', 34, 'card'], ['Buttons on a bar', 15, 'group press-bar'], ['Prominent button', 13, 'tinted'], ['Solid press', 14, 'press-solid'], ['Glass button', 12, 'btn'], ['Glass material', 1, 'glass']].map(([n, i, c]) => [n, i, c.split(' ').map(x => 'pk-' + x)]);
  const partOf = el => (S.opts.parts && PK.find(p => p[2].some(c => el.classList.contains(c)))) || null;
  function partsFollow() {
    if (!S.opts.parts || !window.Parts) return; const d = S.look === 1; scr().classList.toggle('pk-dark', d); scr().classList.toggle('pk-light', !d); scr().classList.toggle('glass-solid', !!S.solid);
    readCorners(); Parts.motion.setSpeed(S.motion === 1 ? 4 : 1); Parts.motion.setReduced(S.motion === 2); Parts.refresh();
  }
  function partSettings() {
    const out = [], walk = (sc, cur, path) => Object.keys(sc).forEach(k => { const w = sc[k], p = path ? path + '.' + k : k; if (!path && ['app', 'root', 'own', 'springs', 'motion'].includes(k)) return; if (Array.isArray(w)) out.push([p, w, cur[k]]); else if (w === 'boolean') out.push([p, [true, false], cur[k]]); else if (w && typeof w === 'object') walk(w, cur[k], p); });
    walk(Parts.SCHEMA, Parts.current, ''); return out;
  }
  const PWORDS = { 'tabBar.fold': 'Tab bar folds on scroll', 'tabBar.bubble.on': 'Tab bar glass bubble', 'tabBar.bubble.anchor': 'Bubble stretches from', 'tabBar.bubble.invert': 'Bubble anchor opposite the finger', 'tabBar.bubble.icons': 'Icons stretch as', 'tabBar.bubble.mirror': 'Bubble keeps its area' };
  // Flipped back to where it started, a setting is no longer a change
  function flipPart(p, from, to) {
    const s = {}, ks = p.split('.'); let q = s; ks.forEach((k, i) => { q = q[k] = i === ks.length - 1 ? to : {}; });
    const f = S.partFlips, was = p in f ? f[p].from : from; if (was === to) delete f[p]; else f[p] = { from: was, to };
    Parts.settings(s); Parts.refresh(); renderPanel(); render();
  }
  function partsUI() {
    const w = h('details', { class: 'kit-tune', open: !!S.partsOpen, ontoggle: e => { S.partsOpen = e.target.open; } }, h('summary', null, 'Parts kit ' + Parts.version)), all = partSettings(), here = all.filter(x => S.opts.partSettings ? S.opts.partSettings.some(p => x[0].startsWith(p)) : true);
    w.append(h('div', { class: 'kit-hint', style: 'margin-top:4px' }, 'Flip a setting to try it here. The app doesn’t change.'));
    here.forEach(([p, opts, cur]) => w.append(h('div', { class: 'kit-gl' }, PWORDS[p] || p), h('div', { class: 'kit-seg', role: 'group', 'aria-label': p }, opts.map(o => h('button', { type: 'button', class: o === cur ? 'on' : '', 'aria-pressed': String(o === cur), onclick: () => flipPart(p, cur, o) }, o === true ? 'On' : o === false ? 'Off' : o)))));
    return w;
  }

  /* ---------- pages, flip and tune ---------- */
  const pageList = () => S.opts.pages.flatMap(g => g.pages.map(p => Object.assign({ group: g.name, tag: p.id || '' }, p, { id: String(p.id || p.name) })));
  function goPage(i) { const L = pageList(); if (!L[i]) return; S.pageAt = i; try { L[i].open && L[i].open(); } catch (e) { console.error(e); } S.pageId = pageNow(); S.sel = []; S.key = null; applyAll(); render(); renderPanel(); fire(); }
  // The prototype moved itself to another page: put that page's changes on, and mark it in the list.
  function seePage() { const id = pageNow(); if (id === S.pageSeen) return; S.pageSeen = id; S.sel = []; S.key = null; applyAll(); renderPanel(); render(); }
  function pageIndex() { const L = pageList(), id = pageNow(); if (L[S.pageAt] && id === S.pageId) return S.pageAt; return L.findIndex(p => p.id === id); }
  function stepPage(d) { const n = pageList().length, i = pageIndex(); if (n) goPage(((i < 0 ? 0 : i + d) + n) % n); }
  function remember(name, from, to) { if (from !== to && name !== 'Device' && name !== 'Version') S.flip = { name, a: from, b: to }; }
  function flip() { const f = S.flip, g = f && groups().find(x => x.name === f.name); if (!g) return; const to = g.get() === f.b ? f.a : f.b; g.set(to); renderPanel(); fire(); }
  function flipWords() { const f = S.flip, g = f && groups().find(x => x.name === f.name); return g ? [g.options[g.get()], g.options[g.get() === f.b ? f.a : f.b], g.name] : null; }
  function setTune(t, v) { v = Math.min(t.max, Math.max(t.min, +v)); S.tune[t.name] = v; if (t.var) S.root.style.setProperty(t.var, v + (t.unit || '')); try { t.onChange && t.onChange(v); } catch (e) { console.error(e); } }
  const tuneText = () => S.opts.tune.map(t => `${t.name}: ${S.tune[t.name]}${t.unit || ''}${S.tune[t.name] === t.value ? '' : ` (was ${t.value}${t.unit || ''})`}`).join('\n');
  // One slider for Tune and Transform. A dot marks the default; dragging near it, or near a mark, clicks onto it; double-click goes back to it.
  // Arrow keys never click on, or they could never leave the dot.
  function dotSlider(o) {
    const at = v => `left:calc(9px + (100% - 18px)*${Math.min(1, Math.max(0, (v - o.min) / (o.max - o.min)))})`, near = (o.max - o.min) * .02; let drag = false;
    const inp = h('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.value, disabled: o.disabled, 'aria-label': o.label,
      onpointerdown: () => { drag = true; }, oninput: () => { let v = +inp.value; if (drag) { const m = [o.def, ...(o.marks || [])].find(x => Math.abs(v - x) <= near); if (m != null) v = m; } inp.value = v; o.live(v); },
      onchange: () => { drag = false; o.done && o.done(); }, ondblclick: o.reset });
    return h('div', { class: 'kit-sl' }, inp, (o.marks || []).map(m => h('i', { class: 'tick', style: at(m) })), h('i', { class: o.grey ? 'grey' : '', style: at(o.def) }));
  }
  function tuneUI() {
    const w = h('details', { class: 'kit-tune', open: !!S.tuneOpen, ontoggle: e => { S.tuneOpen = e.target.open; } }, h('summary', null, 'Tune'));
    S.opts.tune.forEach(t => { const out = h('output', null, S.tune[t.name] + (t.unit || ''));
      w.append(h('div', { class: 'kit-tr' }, h('div', null, h('span', null, t.name), out), dotSlider({ min: t.min, max: t.max, step: t.step, value: S.tune[t.name], def: t.value, label: t.name, live: v => { setTune(t, v); out.textContent = S.tune[t.name] + (t.unit || ''); }, reset: () => { setTune(t, t.value); renderPanel(); } }))); });
    const cp = h('button', { type: 'button', class: 'kit-ib', onclick: () => { const say = x => { cp.textContent = x; setTimeout(() => { cp.textContent = 'Copy values'; }, 1600); }; try { navigator.clipboard.writeText(tuneText()).then(() => say('Copied'), () => say("Couldn't copy")); } catch (e) { say("Couldn't copy"); } } }, 'Copy values');
    w.append(h('div', { class: 'kit-ih' }, cp, h('button', { type: 'button', class: 'kit-ib', onclick: () => { S.opts.tune.forEach(t => setTune(t, t.value)); renderPanel(); } }, 'Reset'))); return w;
  }

  /* ---------- controls panel ---------- */
  function groups() {
    const devs = ['iphone', 'ipad'].concat(S.opts.mac ? ['mac'] : []);
    const g = [
      { name: 'Device', options: devs.map(d => DEV[d].label), get: () => devs.indexOf(S.device), set: i => setDevice(devs[i]) },
      { name: 'Look', options: ['Light', 'Dark'], get: () => S.look, set: i => { S.look = i; applyLook(); render(); } },
      { name: 'Motion', options: ['Normal', 'Slow', 'Reduce'], get: () => S.motion, set: i => { S.motion = i; applyMotion(); } },
      ...(S.opts.parts && window.Parts ? [{ name: 'Transparency', options: ['Normal', 'Reduce'], get: () => S.solid, set: i => { S.solid = i; partsFollow(); } }] : []),
      { name: 'View', options: ['Normal', 'Skeleton'], get: () => (S.skel ? 1 : 0), set: i => setSkel(i === 1) }
    ];
    if (S.versions.length) g.push({ name: 'Version', options: ['Draft'].concat(S.versions.map(v => v.name)), get: () => S.viewing + 1, set: i => setViewing(i - 1) });
    if (S.versions.length) g.push({ name: 'Onion skin', options: ['Off', 'Before', 'Both'], get: () => S.onion, set: i => { S.onion = i; savePrefs(); render(); } });
    if (S.versions.length && S.onion) g.push({ name: 'Layers', options: ['1', '2'], get: () => S.onionDepth - 1, set: i => { S.onionDepth = i + 1; savePrefs(); render(); } });
    if (Object.keys(S.real).some(k => DEV[k] && S.real[k])) {
      const opts = S.phone ? ['Off', 'Over'] : ['Off', 'Over', 'Beside'];
      g.push({ name: 'Real app', options: opts, get: () => Math.min(S.realMode, opts.length - 1), set: i => { S.realMode = i; layout(); applyReal(); render(); } });
      if (S.realMode === 1 || (S.phone && S.realMode)) g.push({ name: 'Strength', options: ['30%', '50%', '80%'], get: () => S.realStrength, set: i => { S.realStrength = i; applyReal(); } });
    }
    S.opts.controls.forEach(c => g.push({ name: c.name, own: true, options: c.options, get: () => S.custom[c.name], set: i => { S.custom[c.name] = i; try { c.onChange && c.onChange(i, c.options[i]); } catch (e) { console.error(e); } if (S.skel) markText(); applyAll(); render(); } }));
    return g;
  }
  function pick1(g, i) { remember(g.name, g.get(), i); g.set(i); renderPanel(); fire(); }
  function segOf(g, icons) { const cur = g.get(); return h('div', { class: 'kit-seg' + (icons ? ' kit-ico' : ''), role: 'group', 'aria-label': g.name }, g.options.map((o, i) => h('button', { type: 'button', class: i === cur ? 'on' : '', 'aria-label': o, 'aria-pressed': String(i === cur), 'data-tip': icons ? `${o}||` : null, onclick: () => pick1(g, i) }, icons ? icon(icons[i]) : o))); }
  const labelled = g => h('div', { class: 'kit-grp' + (g.own ? ' own' : '') }, h('div', { class: 'kit-gl' }, g.name), segOf(g));
  function renderBar() {
    const B = S.el.bar; B.textContent = ''; if (!S.wide) return; const gs = groups(), by = n => gs.find(g => g.name === n), L = pageList(), i = pageIndex(), p = L[i], fw = flipWords();
    const btn = (k, lab, tip, fn, on, words) => h('button', { type: 'button', class: 'kit-bb' + (on ? ' on' : '') + (words ? ' w' : ''), 'aria-label': lab, 'aria-pressed': on == null ? null : String(!!on), 'data-tip': `${lab}|${tip}`, onclick: fn }, icon(k), words ? h('span', null, words) : '');
    B.append(h('div', { class: 'kit-bl' }, btn('side', S.open ? 'Hide pages' : 'Show pages', '|P', () => setOpen(!S.open), S.open), h('span', { class: 'kit-bt' }, S.opts.app || 'Prototype', S.opts.title ? h('small', null, S.opts.title) : '')));
    B.append(h('div', { class: 'kit-bc' }, L.length ? [h('button', { type: 'button', class: 'kit-bb', 'aria-label': 'Previous page', 'data-tip': 'Previous page||[', onclick: () => stepPage(-1) }, '‹'), h('button', { type: 'button', class: 'kit-bp', 'data-tip': 'Find a page||⌘K', onclick: findPage }, h('b', null, p ? p.name : 'Choose a page'), p && p.tag ? h('small', null, p.tag) : ''), h('button', { type: 'button', class: 'kit-bb', 'aria-label': 'Next page', 'data-tip': 'Next page||]', onclick: () => stepPage(1) }, '›')] : ''));
    const rest = gs.filter(g => !g.own && g.name !== 'Device' && g.name !== 'Look'), off = rest.filter(g => g.name !== 'Version' && g.get() > 0 && !(g.name === 'Onion skin' || g.name === 'Layers' || g.name === 'Strength')).length;
    const pop = h('div', { class: 'kit-pop', hidden: !S.popOpen }, rest.map(labelled), S.versions.length && S.onion ? onionKey() : '', h('div', { class: 'kit-pk' }, h('span', null, 'Just the prototype'), h('kbd', null, '\\'), h('span', null, 'Find a page'), h('kbd', null, '⌘K'), h('span', null, 'Inspect'), h('kbd', null, 'I'), h('span', null, 'Flip the last choice'), h('kbd', null, 'F')));
    B.append(h('div', { class: 'kit-br' }, fw ? h('button', { type: 'button', class: 'kit-bb w', 'data-tip': `Flip|Back and forth between ${fw[2].toLowerCase()} ${fw[0]} and ${fw[1]}|F`, onclick: flip }, `⇄ ${fw[1]}`) : '',
      segOf(by('Device'), S.opts.mac ? ['iphone', 'ipad', 'mac'] : ['iphone', 'ipad']), segOf(by('Look'), ['light', 'dark']),
      h('div', { class: 'kit-pw' }, h('button', { type: 'button', class: 'kit-bb' + (S.popOpen ? ' on' : ''), 'aria-label': 'View', 'aria-expanded': String(S.popOpen), 'data-tip': 'View|Motion, transparency, skeleton, versions|', onclick: () => { S.popOpen = !S.popOpen; renderBar(); } }, icon('sliders'), off ? h('i', { class: 'kit-dotn' }, off) : ''), pop),
      btn('full', 'Just the prototype', 'Hides everything else. Press \\ or Esc to come back|\\', () => setClean(true)),
      btn('insp', 'Inspect', S.inspect ? 'On: taps pick parts|I' : 'Tap parts to look at them, change them and leave notes|I', () => setInspect(!S.inspect), S.inspect, 'Inspect')));
  }
  function onionKey() { const nb = onionNeighbours(), key = h('div', { class: 'kit-onion-key' }), sw = (col, li) => h('i', { style: `background:${col};opacity:${li ? .4 : .85}` }); nb.before.forEach((f, li) => key.append(h('span', null, sw(ONION.before, li), (li ? 'Before that: ' : 'Before: ') + f.name))); nb.after.forEach((f, li) => key.append(h('span', null, sw(ONION.after, li), (li ? 'After that: ' : 'After: ') + f.name))); if (!nb.before.length && !nb.after.length) key.append(h('span', null, 'Nothing to compare on this side')); return key; }
  function setClean(v) { S.clean = !!v; S.popOpen = false; if (v && S.inspect) setInspect(false); document.body.classList.toggle('kit-clean', S.clean); layout(); if (v) { const t = S.el.back; if (!S.wide) t.textContent = 'Tap with two fingers to bring the button back';  t.classList.add('on'); clearTimeout(S.backT); S.backT = setTimeout(() => t.classList.remove('on'), 2600); } else if (S.fabWake) S.fabWake(); }
  function findPage() { if (!pageList().length) return; if (S.clean) setClean(false); if (!S.open) setOpen(true); const q = S.el.panel.querySelector('.kit-find'); if (q) { q.focus(); q.select(); } }
  // the page list, always there on a computer: search, arrows and Return, the page you're on marked
  function sidePages(p) {
    const L = pageList(), at = pageIndex(), top = S.plTop || 0, was = S.plAt; let hot = -1, shown = [];
    const list = h('div', { class: 'kit-pl', role: 'listbox', 'aria-label': 'Pages', onscroll: e => { if (e.target.isConnected) S.plTop = e.target.scrollTop; } }), mark = () => shown.forEach((b, k) => { b.classList.toggle('hot', k === hot); if (k === hot) b.scrollIntoView({ block: 'nearest' }); });
    const fill = () => { list.textContent = ''; shown = []; const q = S.find.trim().toLowerCase(); let last = '';
      L.forEach((x, k) => { if (q && !(x.name + ' ' + x.id + ' ' + x.group).toLowerCase().includes(q)) return; if (x.group !== last) { last = x.group; list.append(h('div', { class: 'kit-gh' }, last)); }
        const b = h('button', { type: 'button', role: 'option', class: k === at ? 'on' : '', 'aria-selected': String(k === at), onclick: () => { S.find = ''; goPage(k); if (!S.wide) setOpen(false); } }, h('span', null, x.name), h('small', null, x.tag)); shown.push(b); list.append(b); }); if (!shown.length) list.append(h('div', { class: 'kit-gh' }, 'No page matches that')); hot = q ? 0 : -1; mark(); };
    fill(); const inp = h('input', { class: 'kit-find', type: 'search', placeholder: `Find one of ${L.length} pages`, 'aria-label': 'Find a page', 'data-kp': 'find', value: S.find, oninput: e => { S.find = e.target.value; fill(); }, onkeydown: e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hot = Math.max(0, Math.min(shown.length - 1, hot + (e.key === 'ArrowDown' ? 1 : -1))); mark(); } else if (e.key === 'Enter' && shown[Math.max(0, hot)]) { e.preventDefault(); shown[Math.max(0, hot)].click(); } else if (e.key === 'Escape') { e.preventDefault(); S.find = ''; e.target.value = ''; fill(); e.target.blur(); } } });
    p.append(h('div', { class: 'kit-fw' }, icon('find'), inp), list); S.el.pl = list; list.scrollTop = top; S.plAt = at;
    if (at !== was) { const on = list.querySelector('.on'); if (on) { const a = on.offsetTop - list.offsetTop; if (a < list.scrollTop + 30 || a > list.scrollTop + list.clientHeight - 40) list.scrollTop = a - list.clientHeight / 2; S.plTop = list.scrollTop; } }
  }
  // One sheet for a phone: the page and the way to the next one, look, Inspect, then Pages or Controls
  function renderSheet(p) {
    p.classList.toggle('full', !!S.sheetFull); const L = pageList(), at = L[pageIndex()], gs = groups(), by = n => gs.find(g => g.name === n), fw = flipWords();
    const bb = (cls, lab, fn, ...kids) => h('button', { type: 'button', class: 'kit-bb ' + cls, 'aria-label': lab, onclick: fn }, ...kids);
    const g = h('button', { type: 'button', class: 'kit-grab', 'aria-label': S.sheetFull ? 'Make smaller' : 'Make bigger' }); sheetDrag(g, p, up => { if (up) S.sheetFull = true; else if (S.sheetFull) S.sheetFull = false; else return setOpen(false); p.classList.toggle('full', S.sheetFull); }, () => { S.sheetFull = !S.sheetFull; p.classList.toggle('full', S.sheetFull); }); p.append(g);
    if (L.length) p.append(h('div', { class: 'kit-pr' }, bb('', 'Previous page', () => stepPage(-1), '‹'), h('button', { type: 'button', class: 'kit-bp', onclick: () => { S.sheetTab = 'pages'; S.plAt = null; renderPanel(); } }, h('b', null, at ? at.name : 'Choose a page'), at && at.tag ? h('small', null, at.tag) : ''), bb('', 'Next page', () => stepPage(1), '›')));
    p.append(h('div', { class: 'kit-pr' }, segOf(by('Look'), ['light', 'dark']), fw ? bb('w', `Flip ${fw[2]} to ${fw[1]}`, flip, `⇄ ${fw[1]}`) : '', bb('w go', 'Inspect', () => { S.open = false; S.inspFull = false; showPanel(); setInspect(true); }, icon('insp'), h('span', null, 'Inspect'))));
    const tab = L.length ? S.sheetTab || 'pages' : 'controls';
    if (L.length) p.append(h('div', { class: 'kit-seg', style: 'flex:none', role: 'group', 'aria-label': 'Show' }, [['pages', 'Pages'], ['controls', 'Controls']].map(([v, l]) => h('button', { type: 'button', class: tab === v ? 'on' : '', 'aria-pressed': String(tab === v), onclick: () => { S.sheetTab = v; S.plAt = null; renderPanel(); } }, l))));
    if (tab === 'pages') { const w = h('div', { class: 'kit-pg' }); p.append(w); sidePages(w); w.querySelector('.kit-find').addEventListener('focus', () => { S.sheetFull = true; p.classList.add('full'); }); return; }
    const c = h('div', { class: 'kit-pc', onscroll: e => { if (e.target.isConnected) S.pcTop = e.target.scrollTop; } }), own = gs.filter(x => x.own);
    if (own.length) c.append(h('div', { class: 'kit-sfh' }, 'This prototype'), ...own.map(labelled));
    c.append(h('div', { class: 'kit-sfh' }, 'How it’s shown'), ...gs.filter(x => !x.own && x.name !== 'Look').map(labelled), S.versions.length && S.onion ? onionKey() : '');
    if (S.opts.tune.length) c.append(tuneUI()); if (S.opts.parts && window.Parts) c.append(partsUI());
    c.append(h('button', { type: 'button', class: 'kit-hidebtn', onclick: () => { S.open = false; showPanel(); setClean(true); } }, 'Just the prototype'), h('div', { class: 'kit-hint', style: 'margin:8px 0 12px' }, 'Hides the round button too. Tap with two fingers to bring it back.'), storeLine());
    p.append(c); c.scrollTop = S.pcTop || 0;
  }
  // Pull a sheet by its handle: it follows the finger, then settles bigger or smaller. A tap on the handle does the same as before.
  function sheetDrag(g, sheet, done, tap) {
    let d = null; g.addEventListener('pointerdown', e => { d = { y: e.clientY, h: sheet.offsetHeight, m: false }; try { g.setPointerCapture(e.pointerId); } catch (x) { } });
    g.addEventListener('pointermove', e => { if (!d) return; const dy = e.clientY - d.y; if (!d.m && Math.abs(dy) < 5) return; d.m = true; sheet.classList.add('drag'); if (dy > 0) { sheet.style.translate = `0 ${dy}px`; sheet.style.height = ''; } else { sheet.style.translate = ''; sheet.style.height = Math.min(window.innerHeight - 28, d.h - dy) + 'px'; } });
    const end = e => { if (!d) return; const dy = e.clientY - d.y, m = d.m; d = null; sheet.classList.remove('drag'); sheet.style.translate = ''; sheet.style.height = ''; if (!m) return tap(); g.addEventListener('click', x => x.stopImmediatePropagation(), { once: true, capture: true }); if (Math.abs(dy) > 44) done(dy < 0); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', () => { d = null; sheet.classList.remove('drag'); sheet.style.translate = sheet.style.height = ''; });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
  }
  // The round button: drag it anywhere, it settles on the nearer side, then tucks half away and fades until it's wanted
  function bindFab() {
    const f = S.el.fab = h('button', { type: 'button', class: 'kit-fab', 'aria-label': 'Prototype controls' }, icon('sliders')); document.body.append(f); let d = null, t = 0;
    try { const q = JSON.parse((store && store.getItem('kit:fab')) || 'null'); if (q && Number.isFinite(q.y)) S.fab = { r: !!q.r, y: Math.max(0, Math.min(1, q.y)) }; } catch (e) { }
    S.fab = S.fab || { r: true, y: .66 }; const at = () => { const W = window.innerWidth, H = window.innerHeight, idle = f.classList.contains('idle'); return [S.fab.r ? W - 48 - 10 + (idle ? 32 : 0) : 10 - (idle ? 32 : 0), Math.max(56, Math.min(H - 150, S.fab.y * H))]; };
    const put = () => { const [x, y] = at(); f.style.translate = `${x}px ${y}px`; }, wake = () => { f.classList.remove('idle'); clearTimeout(t); t = setTimeout(() => { f.classList.add('idle'); put(); }, 2600); put(); }; S.fabWake = wake; wake(); window.addEventListener('resize', put);
    f.addEventListener('pointerdown', e => { const q = f.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, l: q.left, t: q.top, m: false }; clearTimeout(t); try { f.setPointerCapture(e.pointerId); } catch (x) { } });
    f.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.m && Math.hypot(dx, dy) < 6) return; d.m = true; f.classList.remove('idle'); f.classList.add('drag'); f.style.translate = `${d.l + dx}px ${d.t + dy}px`; });
    f.addEventListener('pointerup', e => { if (!d) return; const m = d.m, y = d.t + e.clientY - d.y; d = null; f.classList.remove('drag'); if (m) { S.fab = { r: e.clientX > window.innerWidth / 2, y: y / window.innerHeight }; try { store && store.setItem('kit:fab', JSON.stringify(S.fab)); } catch (x) { } f.dataset.moved = '1'; setTimeout(() => delete f.dataset.moved, 60); } wake(); });
    f.addEventListener('pointercancel', () => { d = null; f.classList.remove('drag'); wake(); });
    f.addEventListener('click', () => { if (f.dataset.moved) return; S.plAt = null; setOpen(true); });
    document.addEventListener('touchstart', e => { if (S.clean && e.touches.length === 2) setClean(false); }, { passive: true, capture: true });
  }
  // Slide the prototype so the picked part is never under the card
  function clearCard() {
    const cv = S.el.canvas, el = liveSel()[0], k = [liveSel().map(keyOf).join(), S.inspFull, S.typing, S.inspect, S.wide, window.innerHeight].join('|'); if (k === S.cardKey) return; S.cardKey = k; if (!S.wide && S.inspect && el && el.isConnected) {
      const I = S.el.insp, r0 = el.getBoundingClientRect(), now = parseFloat((getComputedStyle(cv).translate || '').split(' ')[1]) || 0, c = I.getBoundingClientRect(), top = r0.top - now, bot = r0.bottom - now; let y = 0;
      if (S.typing) { const lo = c.height + 30; y = top < lo || bot > window.innerHeight * .5 ? lo - top : 0; } else { const hi = window.innerHeight - c.height - 14; if (bot > hi && window.innerHeight >= 500) y = Math.max(hi - bot, Math.min(0, 24 - top)); }
      cv.style.translate = y ? `0 ${Math.round(y)}px` : '';
    } else if (cv.style.translate) cv.style.translate = '';
  }
  function renderSide(p) {
    if (S.opts.pages.length) sidePages(p);
    const own = groups().filter(g => g.own), foot = h('div', { class: 'kit-sf' });
    if (own.length) foot.append(h('div', { class: 'kit-sfh' }, 'This prototype'), ...own.map(g => h('div', { class: 'kit-so' + (g.options.length < 3 && g.options.join('').length < 14 ? ' kit-two' : '') }, h('span', null, g.name), segOf(g))));
    if (S.opts.tune.length) foot.append(tuneUI()); if (S.opts.parts && window.Parts) foot.append(partsUI()); foot.append(storeLine()); p.append(foot);
  }
  function renderPanel() {
    const p = S.el.panel; p.textContent = '';
    renderBar(); if (S.wide) renderSide(p); else renderSheet(p);
  }
  function showPanel() {
    S.el.panel.classList.toggle('shut', !S.open); document.body.classList.toggle('kit-sheet', S.open && !S.wide);
    S.el.panel.setAttribute('aria-hidden', String(!S.open)); renderBar();
  }
  function setOpen(v) { S.open = v; if (!v) { S.sheetFull = false; S.find = ''; } showPanel(); renderPanel(); layout(); if (S.fabWake) S.fabWake(); }
  function fire() { window.dispatchEvent(new CustomEvent('kit:change', { detail: api.get() })); }
  function applyLook() { scr().classList.toggle('dark', S.look === 1); scr().style.colorScheme = S.look ? 'dark' : 'light'; buildTokenMap(); partsFollow(); }
  function applyMotion() { scr().style.setProperty('--k', S.motion === 1 ? '4' : '1'); scr().classList.toggle('motion-reduced', S.motion === 2); partsFollow(); }
  function setDevice(d) { S.size = null; S.sizeT = null; S.device = d; ['iphone', 'ipad', 'mac'].forEach(x => scr().classList.toggle('is-' + x, x === d)); layout(); applyAll(); renderPanel(); render(); }
  function setSkel(v) { S.skel = !!v; scr().classList.toggle('kit-skel', S.skel); if (S.skel) markText(); render(); }
  function setInspect(v) {
    S.inspect = !!v; if (!v) { S.typing = false; S.multi = S.wide && S.multi; if (S.el.canvas) S.el.canvas.style.translate = ''; S.cardKey = ''; if (S.fabWake) S.fabWake(); } else if (!S.wide) { S.open = false; S.tab = 'props'; S.inspFull = false; showPanel(); } if (v && S.clean) { S.clean = false; document.body.classList.remove('kit-clean'); } document.body.classList.toggle('kit-edit', S.inspect);
    if (!S.inspect) { S.cursor = null; S.hover = null; S.ptr = null; S.guides = []; tipHide(true); }
    savePrefs();
    renderPanel(); layout(); render(); fire();
  }
  function markText() { S.root.querySelectorAll('*').forEach(el => { if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) el.classList.add('kit-txt'); }); }

  /* ---------- layout ---------- */
  const RZ = ['iphone', 'ipad', 'mac'];
  const devsOn = () => RZ.filter(x => x !== 'mac' || S.opts.mac);
  // Any point between two devices, 0 = the first, 1 = the next; sizes, corners and bezel blend along the way.
  function sizeAt(t) { const L = devsOn(), i = Math.min(L.length - 2, Math.max(0, Math.floor(t))), f = t - i, A = DEV[L[i]], B = DEV[L[i + 1]], m = k => A[k] + (B[k] - A[k]) * f; return { w: Math.round(m('w')), h: Math.round(m('h')), r: m('r'), b: m('b'), label: DEV[L[Math.round(t)]].label }; }
  const BAR = 48, isWide = () => window.innerWidth >= 900 && window.innerHeight >= 500;
  function room() { const c = S.clean, l = !c && S.open ? 248 : 0, R = !c && S.inspect ? 304 : 0; return { l: l + (S.inspect ? 60 : 20), r: window.innerWidth - R - 20, t: (c ? 0 : BAR) + (S.inspect ? 32 : 16), b: window.innerHeight - 16 }; }
  function fitScale(d) { if (isWide()) { const m = room(); return Math.max(.2, Math.min(1, (m.r - m.l) / (d.w + 2 * d.b), (window.innerHeight - 16 - (S.clean ? 16 : BAR + 32)) / (d.h + 2 * d.b))); } return Math.max(.2, Math.min(1, Math.max(220, window.innerWidth - 24 - 56) / (d.w + 2 * d.b), Math.max(320, window.innerHeight - 50) / (d.h + 2 * d.b))); }
  const shownW = t => { const d = sizeAt(t); return (d.w + 2 * d.b) * fitScale(d); };
  const leftFor = w => { const m = room(), x = (window.innerWidth - w) / 2; return Math.round(Math.max(m.l, Math.min(x, m.r - w))); };
  function setT(t) {
    const L = devsOn(), n = L[Math.round(t)]; S.rz.t = t; S.size = sizeAt(t);
    if (n !== S.device) { S.device = n; RZ.forEach(x => scr().classList.toggle('is-' + x, x === n)); applyAll(); renderPanel(); fire(); }
    layout(); hud();
  }
  function hud() {
    const el = S.el.hud; el.classList.toggle('on', !!S.rz); if (!S.rz) return; const L = devsOn(), d = S.size || DEV[S.device];
    el.textContent = ''; el.append(h('div', null, h('b', null, DEV[S.device].label), ` ${d.w} × ${d.h}`), h('div', { class: 'kit-hud-t' }, L.map((x, i) => h('i', { style: `left:${i / (L.length - 1) * 100}%` })), h('u', { style: `left:${S.rz.t / (L.length - 1) * 100}%` })), h('small', null, S.rz.alt ? 'Let go to stay at this size' : `Let go for ${DEV[S.device].label} · hold Option for any size`));
  }
  function bindResize() {
    ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(side => {
      const z = h('div', { class: 'kit-rz kit-rz-' + side, 'aria-hidden': 'true' }, side.length === 1 ? h('i') : ''); S.el.box.append(z);
      z.addEventListener('pointerdown', ev => {
        if (ev.button > 0 || S.phone) return; ev.preventDefault(); ev.stopPropagation(); cancelAnimationFrame(S.rzRaf); try { z.setPointerCapture(ev.pointerId); } catch (e) { }
        const max = devsOn().length - 1, t0 = S.rz ? S.rz.t : S.size && S.sizeT != null ? S.sizeT : devsOn().indexOf(S.device), w0 = shownW(t0), e0 = side.includes('w') ? -leftFor(w0) : leftFor(w0) + w0, x0 = ev.clientX, y0 = ev.clientY; let last = ev, raf = 0;
        S.rz = { t: t0, alt: false }; document.body.classList.add('kit-rzing'); tipHide(true); hud();
        const step = () => { raf = 0; const dx = (last.clientX - x0) * (side.includes('w') ? -1 : 1), dy = (last.clientY - y0) * (side.includes('n') ? -1 : 1); S.rz.alt = last.altKey; let t;
          if (/[ew]/.test(side)) { // the edge under the pointer stays under it: find the size whose edge lands there
            const W = side.includes('w'), edge = q => { const w = shownW(q), l = leftFor(w); return W ? -l : l + w; }, want = isWide() ? e0 + dx : w0 + dx * 2; let a = 0, b = max; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; (isWide() ? edge(m) : shownW(m)) < want ? a = m : b = m; } t = (a + b) / 2; if (t < .004) t = 0; if (t > max - .004) t = max; }
          else t = Math.min(max, Math.max(0, t0 + dy / 220));
          setT(t); };
        const mv = e => { if (e.pointerId !== ev.pointerId) return; last = e; if (!raf) raf = requestAnimationFrame(step); };
        const up = e => { if (e.pointerId !== ev.pointerId) return; z.removeEventListener('pointermove', mv); z.removeEventListener('pointerup', up); z.removeEventListener('pointercancel', up); if (raf) { cancelAnimationFrame(raf); step(); } settle(last.altKey); };
        z.addEventListener('pointermove', mv); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
      });
    });
  }
  function settle(keep) {
    const end = () => { document.body.classList.remove('kit-rzing'); const t = S.rz.t, n = Math.round(t); S.rz = null; if (keep && Math.abs(t - n) > .01) S.sizeT = t; else { S.size = null; S.sizeT = null; } hud(); layout(); applyAll(); renderPanel(); render(); fire(); };
    const a = S.rz.t, b = Math.round(a); if (keep || Math.abs(a - b) < .002 || S.motion === 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return end();
    const ms = 340 * (S.motion === 1 ? 4 : 1), s0 = performance.now(); const go = n => { const p = Math.min(1, (n - s0) / ms), e = 1 - Math.pow(1 - p, 3); setT(a + (b - a) * e); if (p < 1) S.rzRaf = requestAnimationFrame(go); else end(); }; S.rzRaf = requestAnimationFrame(go);
  }
  function layout() {
    const d = S.size || DEV[S.device], wide = isWide(), turned = S.wide !== wide; S.wide = wide; document.body.classList.toggle('kit-wide', wide); document.body.classList.toggle('kit-small', !wide); if (turned) S.open = wide;
    S.phone = !wide && (window.innerWidth <= 600 || (window.innerHeight < 500 && matchMedia('(pointer:coarse)').matches)) && S.device === 'iphone' && !S.rz && !S.size;
    document.body.classList.toggle('kit-phone', S.phone);
    const sc_ = scr(), dv = S.el.device, bx = S.el.box;
    if (S.phone) {
      const W = window.innerWidth, H = window.innerHeight;
      sc_.style.width = W + 'px'; sc_.style.height = H + 'px'; sc_.style.borderRadius = '0';
      dv.style.borderWidth = '0'; dv.style.borderRadius = '0'; dv.style.transform = 'none';
      bx.style.width = W + 'px'; bx.style.height = H + 'px'; S.scale = 1;
    } else {
      const b = d.b;
      sc_.style.width = d.w + 'px'; sc_.style.height = d.h + 'px'; sc_.style.borderRadius = Math.max(0, d.r - b) + 'px';
      dv.style.borderWidth = b + 'px'; dv.style.borderRadius = d.r + 'px';
      const side = 0;
      const beside = S.realMode === 2 && realSrc();
      const availW = Math.max(220, (window.innerWidth - 24 - side - 56 - (beside ? 24 : 0)) / (beside ? 2 : 1));
      const availH = Math.max(320, window.innerHeight - 24 - 26);
      const m = room(), s = wide ? Math.min(fitScale(d), beside ? ((m.r - m.l - 24) / 2) / (d.w + 2 * b) : 9) : Math.max(0.2, Math.min(1, availW / (d.w + 2 * b), availH / (d.h + 2 * b)));
      S.scale = s; dv.style.transform = `scale(${s})`;
      bx.style.width = (d.w + 2 * b) * s + 'px'; bx.style.height = (d.h + 2 * b) * s + 'px';
      const rs = S.el.realSide;
      rs.style.left = ((d.w + 2 * b) * s + 24) + 'px'; rs.style.width = (d.w + 2 * b) * s + 'px'; rs.style.height = (d.h + 2 * b) * s + 'px';
      rs.style.setProperty('--b', b * s + 'px'); rs.style.setProperty('--ir', Math.max(0, d.r - b) * s + 'px'); rs.style.borderRadius = d.r * s + 'px';
      if (beside) bx.style.width = (2 * (d.w + 2 * b) * s + 24) + 'px';
    }
    const cv = S.el.canvas; if (wide) { const w = parseFloat(bx.style.width), hh = parseFloat(bx.style.height), m = room(), base = S.clean ? 0 : BAR + 16; cv.style.left = leftFor(w) - 48 + 'px'; cv.style.top = Math.round(Math.max(S.clean ? 16 : BAR + 32, base + (window.innerHeight - base - hh) / 2)) - 22 + 'px'; } else { cv.style.left = cv.style.top = ''; }
    if (S.el.realImg) applyReal(); if (turned) renderPanel();
    positionRulers(); showPanel(); drawRulers(); drawOv();
  }
  function positionRulers() {
    const rt = S.el.rt, rl = S.el.rl;
    if (S.phone) {
      const W = window.innerWidth, H = window.innerHeight;
      Object.assign(rt.style, { left: '0px', top: '0px', width: W + 'px', height: '16px' }); rt.setAttribute('width', W); rt.setAttribute('height', 16);
      Object.assign(rl.style, { left: '0px', top: '0px', width: '30px', height: H + 'px' }); rl.setAttribute('width', 30); rl.setAttribute('height', H);
      return;
    }
    const d = S.size || DEV[S.device], s = S.scale, off = d.b * s;
    Object.assign(rt.style, { left: (48 + off) + 'px', top: '2px', width: d.w * s + 'px', height: '18px' }); rt.setAttribute('width', d.w * s); rt.setAttribute('height', 18);
    Object.assign(rl.style, { left: '18px', top: (22 + off) + 'px', width: '28px', height: d.h * s + 'px' }); rl.setAttribute('width', 28); rl.setAttribute('height', d.h * s);
  }

  /* ---------- rulers ---------- */
  // Which scrolling areas the rulers follow: the picked part's, else the one under the pointer, else the page's main one.
  function mainScroller() { let best = null, a = 0; const list = S.scrollers || (S.scrollers = [...S.root.querySelectorAll('*')].filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY))); list.forEach(e => { if (!e.isConnected || e.scrollHeight <= e.clientHeight + 1) return; const n = e.clientWidth * e.clientHeight; if (n >= a) { a = n; best = e; } }); return best; }
  function scrollers(el) {
    const o = { x: null, y: null }; if (S.ruler === 'screen') return o;
    let e = el; while (e && e !== scr()) { if (e.nodeType === 1) { const cs = getComputedStyle(e); if (!o.y && /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) o.y = e; if (!o.x && /(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1) o.x = e; } e = e.parentElement; }
    return o;
  }
  function rulerCtx() { const sel = liveSel()[0]; if (S.ruler === 'page') return { x: null, y: mainScroller() }; if (sel) return scrollers(sel); const o = scrollers(S.hover); if (!S.hover && S.ruler === 'auto') o.y = mainScroller(); return o; }
  const offY = o => (o.y ? o.y.scrollTop : 0), offX = o => (o.x ? o.x.scrollLeft : 0);
  const gScroller = g => (g.s ? elOf(g.s) : null);
  const gShown = g => !g.s || !!gScroller(g);
  const gPos = g => { const e = gScroller(g); return g.v - (e ? (g.a === 'x' ? e.scrollLeft : e.scrollTop) : 0); };
  function drawScale(rt, rl, s, W, H, LX, LY) {
    // One path per ruler, long enough for the whole page, so following a scroll only slides it.
    rt.textContent = ''; rl.textContent = ''; const TH = S.phone ? 16 : 18, LW = S.phone ? 30 : 28;
    const tick = 'fill:none;stroke:var(--k-tick);stroke-width:.7', lab = 'font-size:11px;fill:var(--k-fg2)', len = v => (v % 100 ? (v % 50 ? 3 : 6) : 9);
    let a = '', b = ''; for (let v = 0; v <= LX; v += 10) a += `M${v * s} ${TH}v${-len(v)}`; for (let v = 0; v <= LY; v += 10) b += `M${LW} ${v * s}h${-len(v)}`;
    const box = (r, w, hh) => { const c = sv('svg', { x: -14, y: 0, width: w + 14, height: hh, viewBox: `-14 0 ${w + 14} ${hh}`, overflow: 'hidden' }), g = sv('g'); c.append(g); r.append(c); return g; };
    const gt = box(rt, W * s, TH), gl = box(rl, LW, H * s); gt.append(sv('path', { d: a, style: tick })); gl.append(sv('path', { d: b, style: tick }));
    for (let v = 100; v < LX - 12; v += 100) gt.append(sv('text', { x: v * s, y: 9, 'text-anchor': 'middle', style: lab }, v));
    for (let v = 100; v < LY - 8; v += 100) gl.append(sv('text', { x: LW - 11, y: v * s + 4, 'text-anchor': 'end', style: lab }, v));
    rt.append(sv('g')); rl.append(sv('g')); S.rulerG = [gt, gl];
  }
  function drawRulers() {
    const RT = S.el.rt, RL = S.el.rl, s = S.scale, W = scr().offsetWidth, H = scr().offsetHeight;
    const cx = S.inspect ? rulerCtx() : { x: null, y: null }, ox = offX(cx), oy = offY(cx), at = [W, H, s, S.phone].join(), M = S.rulerMax && S.rulerMax.at === at ? S.rulerMax : (S.rulerMax = { at, x: W, y: H });
    // The scale only ever grows, so going from a long list to a fixed bar and back doesn't redraw it
    const LX = M.x = Math.max(M.x, cx.x ? cx.x.scrollWidth : 0), LY = M.y = Math.max(M.y, cx.y ? cx.y.scrollHeight : 0), sig = [at, LX, LY].join(); if (sig !== S.rulerSig) { S.rulerSig = sig; drawScale(RT, RL, s, W, H, LX, LY); }
    S.rulerG[0].setAttribute('transform', `translate(${-ox * s} 0)`); S.rulerG[1].setAttribute('transform', `translate(0 ${-oy * s})`);
    const rt = RT.lastChild, rl = RL.lastChild; if (rt.firstChild) rt.textContent = ''; if (rl.firstChild) rl.textContent = '';
    const TH = S.phone ? 16 : 18, LW = S.phone ? 30 : 28;
    if (cx.y && !S.phone) {
      // fixed bars over the page keep screen numbers: their stretch is shaded
      S.root.querySelectorAll('nav,header,footer,[role="tablist"],.pk-topbar,.pk-dock').forEach(n => { if (cx.y.contains(n)) return; const r = rectOf(n); if (r.h > 4 && r.h < 200 && r.y < H && r.y + r.h > 0 && getComputedStyle(n).visibility !== 'hidden') rl.append(sv('rect', { class: 'kit-fixed', x: 0, y: r.y * s, width: LW, height: r.h * s, style: 'fill:var(--k-fg2);opacity:.22' })); });
      const vis = cx.y.clientHeight / cx.y.scrollHeight; if (vis < .995) rl.append(sv('rect', { x: LW - 2, y: oy / cx.y.scrollHeight * H * s, width: 2, height: vis * H * s, rx: 1, style: 'fill:var(--k-acc);opacity:.75' }));
      if (Date.now() - (S.scrolledAt || 0) < 900) { const t = 'Scrolled ' + Math.round(oy); const g = sv('g', { class: 'kit-scrolled' }); g.append(sv('rect', { x: LW + 14, y: 26, width: t.length * 6.4 + 14, height: 19, rx: 9.5, style: 'fill:#1c1c1e' }), sv('text', { x: LW + 21, y: 39, style: 'font-size:11px;font-weight:600;fill:#fff' }, t)); rl.append(g); }
    }
    const sel = S.inspect ? liveSel() : [];
    if (sel.length) {
      const b = bounds(sel), acc = 'fill:var(--k-acc)';
      rt.append(sv('rect', { x: b.x * s, y: 0, width: Math.max(0, b.w * s), height: TH, style: 'fill:var(--k-acc);opacity:.16' }));
      rl.append(sv('rect', { x: 0, y: b.y * s, width: LW, height: Math.max(0, b.h * s), style: 'fill:var(--k-acc);opacity:.16' }));
      [[b.x, 'end', -2], [b.x + b.w, 'start', 2]].forEach(([v, a, o]) => { rt.append(sv('line', { x1: v * s, x2: v * s, y1: 0, y2: TH, style: 'stroke:var(--k-acc)' })); if (!S.phone) rt.append(sv('text', { x: v * s + o, y: -3, 'text-anchor': a, style: 'font-size:11px;' + acc }, fmt(v + ox))); });
      [b.y, b.y + b.h].forEach(v => { rl.append(sv('line', { y1: v * s, y2: v * s, x1: 0, x2: LW, style: 'stroke:var(--k-acc)' })); if (!S.phone) rl.append(sv('text', { x: -3, y: v * s + 4, 'text-anchor': 'end', style: 'font-size:11px;' + acc }, fmt(v + oy))); });
    }
    if (S.cursor && !S.ptr) {
      const c = S.cursor, st = 'font-size:11px;font-weight:600;fill:var(--k-fg)';
      rt.append(sv('line', { x1: c.x * s, x2: c.x * s, y1: 0, y2: TH, style: 'stroke:var(--k-fg)' }));
      rl.append(sv('line', { y1: c.y * s, y2: c.y * s, x1: 0, x2: LW, style: 'stroke:var(--k-fg)' }));
      if (!S.phone) { rt.append(sv('text', { x: c.x * s, y: -3, 'text-anchor': 'middle', style: st }, Math.round(c.x + ox))); rl.append(sv('text', { x: -3, y: c.y * s + 4, 'text-anchor': 'end', style: st }, Math.round(c.y + oy))); }
    }
  }

  /* ---------- onion skin ---------- */
  const ONION = { before: '#ff453a', after: '#30d158' };
  function onionNeighbours() {
    // Versions in order, then Draft, like frames on a timeline. Up to two layers each side.
    const draft = S.viewing < 0 ? S.model : S.draftModel;
    const seq = S.versions.map(v => ({ name: v.name, model: v.model })).concat([{ name: 'Draft', model: draft }]);
    const i = S.viewing < 0 ? seq.length - 1 : S.viewing, d = S.onionDepth;
    const before = [], after = [];
    if (S.onion >= 1) for (let n = 1; n <= d; n++) if (i - n >= 0) before.push(seq[i - n]);
    if (S.onion >= 2) for (let n = 1; n <= d; n++) if (i + n < seq.length) after.push(seq[i + n]);
    return { before, after };
  }
  function geomIn(k, el, r, model) {
    const cur = S.model.edits[k] || {}, oth = (model.edits || {})[k] || {};
    const bx = r.x - (cur.dx || 0), by = r.y - (cur.dy || 0);
    const bw = cur.w != null && cur.w0 != null ? cur.w0 : r.w, bh = cur.h != null && cur.h0 != null ? cur.h0 : r.h;
    return { x: bx + (oth.dx || 0), y: by + (oth.dy || 0), w: oth.w != null ? oth.w : bw, h: oth.h != null ? oth.h : bh };
  }
  const sameRect = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5;
  function ghostSide(ov, frames, col, u) {
    if (!frames.length) return 0;
    const fade = [1, 0.45];
    const keys = new Set(Object.keys(S.model.edits));
    frames.forEach(f => Object.keys((f.model && f.model.edits) || {}).forEach(k => keys.add(k)));
    const labelled = frames.map(() => false); let n = 0;
    keys.forEach(k => {
      const el = elOf(k); if (!el || !el.isConnected) return;
      const r = rectOf(el), rad0 = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      let prev = r, prevCentre = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      frames.forEach((f, li) => {
        const g = geomIn(k, el, r, f.model), a = fade[li];
        const c = { x: g.x + g.w / 2, y: g.y + g.h / 2 };
        if (!sameRect(g, r) && !(li > 0 && sameRect(g, prev))) {
          const rad = Math.min(rad0, g.w / 2, g.h / 2);
          ov.append(sv('rect', { class: 'kit-ghost kit-ghost-' + (li + 1), x: g.x, y: g.y, width: Math.max(0, g.w), height: Math.max(0, g.h), rx: rad, fill: col, 'fill-opacity': .045 * a, stroke: col, 'stroke-opacity': .85 * a, 'stroke-width': 1.2 * u, 'stroke-dasharray': li ? `${2 * u} ${3 * u}` : `${4 * u} ${3 * u}` }));
          n++;
          if (!labelled[li]) {
            labelled[li] = true; const t = f.name.length > 18 ? f.name.slice(0, 17) + '…' : f.name, w = (t.length * 6.3 + 10) * u;
            ov.append(sv('rect', { x: g.x, y: g.y - 16 * u, width: w, height: 15 * u, rx: 4 * u, fill: col, opacity: .9 * a }));
            ov.append(sv('text', { x: g.x + 5 * u, y: g.y - 5 * u, opacity: a < 1 ? .85 : 1, style: `font-size:${11 * u}px;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, t));
          }
        }
        if (Math.hypot(c.x - prevCentre.x, c.y - prevCentre.y) > 3) {
          ov.append(sv('line', { x1: c.x, y1: c.y, x2: prevCentre.x, y2: prevCentre.y, stroke: col, 'stroke-opacity': .7 * a, 'stroke-width': 1.2 * u }));
          ov.append(sv('circle', { cx: c.x, cy: c.y, r: 2.5 * u, fill: col, 'fill-opacity': a }));
        }
        prev = g; prevCentre = c;
      });
    });
    return n;
  }
  const GUIDE = '#00a8e8';
  function drawUserGuides(ov, W, H, u) {
    if (S.guidesOn) S.userGuides.forEach((g0, i) => {
      if (S.gd && S.gd.idx === i || !gShown(g0)) return; const g = { a: g0.a, v: gPos(g0) }; if (g.v < 0 || g.v > (g.a === 'x' ? W : H)) return;
      ov.append(g.a === 'x' ? sv('line', { class: 'kit-uguide', x1: g.v, x2: g.v, y1: 0, y2: H, stroke: GUIDE, 'stroke-width': u }) : sv('line', { class: 'kit-uguide', x1: 0, x2: W, y1: g.v, y2: g.v, stroke: GUIDE, 'stroke-width': u }));
    });
    const d = S.gd;
    if (d && d.v != null) {
      const col = d.inside ? GUIDE : '#8e8e93';
      ov.append(d.axis === 'x' ? sv('line', { x1: d.v, x2: d.v, y1: 0, y2: H, stroke: col, 'stroke-width': 1.5 * u, 'stroke-dasharray': d.inside ? '' : `${3 * u} ${3 * u}` }) : sv('line', { x1: 0, x2: W, y1: d.v, y2: d.v, stroke: col, 'stroke-width': 1.5 * u, 'stroke-dasharray': d.inside ? '' : `${3 * u} ${3 * u}` }));
      const txt = d.inside ? (d.axis === 'x' ? 'x ' : 'y ') + d.v : 'Let go to remove';
      d.axis === 'x' ? darkTag(ov, Math.min(W - 70 * u, Math.max(4 * u, d.v + 6 * u)), 24 * u, txt, u) : darkTag(ov, 8 * u, Math.min(H - 20 * u, Math.max(18 * u, d.v - 6 * u)), txt, u);
    }
  }
  function darkTag(ov, x, y, txt, u, cls) {
    const w = (txt.length * 6.6 + 12) * u, g = sv('g', cls ? { class: cls } : {});
    x = Math.max(2 * u, Math.min(x, scr().offsetWidth - w - 2 * u));
    g.append(sv('rect', { x, y: y - 12 * u, width: w, height: 17 * u, rx: 5 * u, fill: '#1c1c1e', opacity: .9 }));
    g.append(sv('text', { x: x + 6 * u, y: y + 0.5 * u, style: `font-size:${11 * u}px;font-weight:600;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, txt));
    ov.append(g);
  }
  function guideAt(p) { const thr = 5 / (S.scale || 1); let best = -1, bd = thr; if (S.guidesOn) S.userGuides.forEach((g, i) => { if (!gShown(g)) return; const d = Math.abs((g.a === 'x' ? p.x : p.y) - gPos(g)); if (d <= bd) { bd = d; best = i; } }); return best; }
  function saveGuides() { if (store) try { store.setItem(S.lsKey + ':guides', JSON.stringify(S.userGuides)); } catch (e) { } }
  function beginGuide(axis, idx, pointerId) {
    S.gd = { axis, idx, id: pointerId, v: idx >= 0 ? gPos(S.userGuides[idx]) : null, inside: idx >= 0 }; tipHide(true);
    const W = scr().offsetWidth, H = scr().offsetHeight;
    const mv = e => { if (e.pointerId !== S.gd.id) return; const p = pt(e.clientX, e.clientY); const v = axis === 'x' ? p.x : p.y; S.gd.v = Math.round(v); S.gd.inside = v >= 0 && v <= (axis === 'x' ? W : H); schedule(); };
    const up = e => {
      if (!S.gd || e.pointerId !== S.gd.id) return;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      const d = S.gd; S.gd = null;
      if (d.v != null && d.inside) {
        // it sticks to what it's dropped on: scrolling content carries it along, a fixed bar doesn't
        const at = scrollers(hit(e.clientX, e.clientY)), sc0 = axis === 'x' ? at.x : at.y, v = Math.round(d.v + (sc0 ? (axis === 'x' ? sc0.scrollLeft : sc0.scrollTop) : 0)), g = { a: axis, v }; if (sc0) g.s = keyOf(sc0);
        if (d.idx >= 0) S.userGuides[d.idx] = g; else { S.userGuides.push(g); S.guidesOn = true; } S.status = (axis === 'x' ? 'Guide at x ' : 'Guide at y ') + v + (g.s ? ' on the page' : ''); savePrefs(); }
      else if (d.idx >= 0) { S.userGuides.splice(d.idx, 1); S.status = 'Guide removed'; }
      saveGuides(); render();
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function bindGuides() {
    // Drag out of the top ruler for a level guide, out of the left ruler for an upright one.
    const start = axis => ev => { if (!S.inspect || ev.button > 0) return; ev.preventDefault(); beginGuide(axis, -1, ev.pointerId); };
    S.el.rt.setAttribute('data-tip', 'Top ruler|Drag down onto the phone for a level guide. Drag a guide back here to remove it|');
    S.el.rl.setAttribute('data-tip', 'Left ruler|Drag across onto the phone for an upright guide. Drag a guide back here to remove it|');
    S.el.rt.addEventListener('pointerdown', start('y'));
    S.el.rl.addEventListener('pointerdown', start('x'));
  }
  function drawOnion(ov, u) {
    if (S.original || S.tweening || !S.onion || !S.versions.length) return;
    const nb = onionNeighbours();
    ghostSide(ov, nb.before, ONION.before, u); ghostSide(ov, nb.after, ONION.after, u);
  }
  function tween(fn) {
    // Parts glide from where they were to where they are now, then the ghosts appear.
    if (S.motion === 2) return fn();
    const k = S.motion === 1 ? 4 : 1, ms = 420 * k;
    S.tweening = true; scr().classList.add('kit-tween'); void scr().offsetWidth;
    fn();
    clearTimeout(S.tweenT); S.tweenT = setTimeout(() => { scr().classList.remove('kit-tween'); S.tweening = false; schedule(); }, ms + 40);
  }
  function savePrefs() { if (store) try { store.setItem('kit:prefs', JSON.stringify({ inspect: S.inspect, onion: S.onion, onionDepth: S.onionDepth, guidesOn: S.guidesOn, ruler: S.ruler, tab: S.tab, rulOn: !!S.rulOn, folds: S.folds, secs: S.secs })); } catch (e) { } }

  /* ---------- overlay on the screen ---------- */
  function drawOv() {
    const ov = S.el.ov; ov.textContent = '';
    const W = scr().offsetWidth, H = scr().offsetHeight, u = 1 / (S.scale || 1);
    ov.setAttribute('width', W); ov.setAttribute('height', H); ov.setAttribute('viewBox', `0 0 ${W} ${H}`);
    drawOnion(ov, u);
    if (S.tweening) return;
    if (S.inspect) drawUserGuides(ov, W, H, u);
    if (!S.inspect) { if (!S.original) changeList().forEach((c, i) => { if (c.e.note && c.el && c.el.isConnected) { const r = inkRect(c.el); bubble(ov, r.x + r.w + 6 * u, r.y + 2 * u, i + 1, u); } }); return; }
    const sel = liveSel();
    if (S.hover && !sel.includes(S.hover) && S.hover.isConnected) {
      const r = rectOf(S.hover);
      ov.append(sv('rect', { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h), fill: 'rgba(0,122,255,.08)', stroke: BLUE, 'stroke-width': u }));
      nameTag(ov, r, nice(S.hover), u, false);
    }
    if (sel.length === 1 && !S.skel && !S.ptr && S.box) boxModel(ov, sel[0]);
    const multi = units().length > 1, keyM = multi && S.key ? members(S.key) : [];
    for (const k in S.model.edits) { if (!S.model.edits[k].lock) continue; const el = elOf(k); if (el && el.isConnected) { const r = rectOf(el); ov.append(sv('rect', { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h), fill: 'none', style: 'stroke:var(--fg2)', 'stroke-width': 1.2 * u, 'stroke-dasharray': `${1.5 * u} ${2.5 * u}` })); padlock(ov, r.x + 3 * u, r.y + 3 * u, u); } }
    sel.forEach(e => {
      const r = rectOf(e), isKey = keyM.includes(e);
      if (multi && !isKey) ov.append(sv('rect', { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h), fill: 'rgba(0,122,255,.10)' }));
      ov.append(sv('rect', { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h), fill: 'none', style: isKey ? 'stroke:var(--fg)' : 'stroke:' + BLUE, 'stroke-width': (isKey ? 2.5 : 1.5) * u }));
    });
    if (multi && keyM.length) { const kb = bounds(keyM); keyTag(ov, kb, u); }
    if (units().length > 1) { const b = bounds(sel); ov.append(sv('rect', { x: b.x - 3 * u, y: b.y - 3 * u, width: b.w + 6 * u, height: b.h + 6 * u, fill: 'none', stroke: BLUE, 'stroke-width': u, 'stroke-dasharray': `${4 * u} ${3 * u}` })); }
    if (sel.length === 1 && !S.ptr && S.box) distances(ov, sel[0], u);
    if (sel.length === 1 && !S.original && S.viewing < 0 && !isLocked(sel[0])) handles(ov, rectOf(sel[0]), u);
    if (sel.length) { const sb = bounds(sel); S.guides.forEach(g => guide(ov, g, sb, W, H, u)); }
    const P0 = S.ptr;
    if (P0 && P0.moved && (P0.mode === 'move' || P0.mode === 'resize') && S.cursor) {
      let txt;
      if (P0.mode === 'move') txt = `${signed(P0.mx || 0)}, ${signed(P0.my || 0)}`;
      else { const e = peek(P0.el) || {}, r = rectOf(P0.el); txt = `${fmt(e.w != null ? e.w : r.w)} × ${fmt(e.h != null ? e.h : r.h)}`; }
      darkTag(ov, S.cursor.x + 14 * u, S.cursor.y + 18 * u, txt, u, 'kit-live');
    }
    if (!S.original) changeList().forEach((c, i) => { if (c.el && c.el.isConnected) { if (c.e.note) { const r = inkRect(c.el); bubble(ov, r.x + r.w + 6 * u, r.y + 2 * u, i + 1, u); } else { const r = rectOf(c.el); pin(ov, r.x + r.w - 2 * u, r.y + 2 * u, i + 1, u); } } });
    if (sel.length === 1) nameTag(ov, rectOf(sel[0]), nice(sel[0]) + (isLocked(sel[0]) ? ' · locked' : ''), u, true);
  }
  function nameTag(ov, r, txt, u, strong) {
    const t = txt.length > 30 ? txt.slice(0, 29) + '…' : txt, fs = 11 * u, w = (t.length * 6.3 + 12) * u, hh = 17 * u;
    let x = Math.max(2 * u, Math.min(r.x, scr().offsetWidth - w - 2 * u)), y = r.y - hh - 3 * u; if (y < 2 * u) y = r.y + r.h + 3 * u;
    ov.append(sv('rect', { x, y, width: w, height: hh, rx: 5 * u, fill: strong ? BLUE : '#1c1c1e', opacity: strong ? 1 : .85 }));
    ov.append(sv('text', { x: x + 6 * u, y: y + 12 * u, style: `font-size:${fs}px;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, t));
  }
  function keyTag(ov, r, u) {
    const t = 'Key object', w = (t.length * 6.3 + 12) * u, hh = 17 * u;
    let x = Math.max(2 * u, Math.min(r.x, scr().offsetWidth - w - 2 * u)), y = r.y - hh - 3 * u; if (y < 2 * u) y = r.y + r.h + 3 * u;
    ov.append(sv('rect', { x, y, width: w, height: hh, rx: 5 * u, style: 'fill:var(--fg)' }));
    ov.append(sv('text', { x: x + 6 * u, y: y + 12 * u, style: `font-size:${11 * u}px;fill:var(--bg);font-family:-apple-system,system-ui,sans-serif` }, t));
  }
  function padlock(ov, x, y, u) {
    const g = sv('g', { transform: `translate(${x} ${y}) scale(${u})` });
    g.append(sv('rect', { x: 0, y: 0, width: 16, height: 16, rx: 4, style: 'fill:var(--fg)', opacity: .85 }));
    g.append(sv('path', { d: 'M5.5 7V5.6a2.5 2.5 0 015 0V7', fill: 'none', style: 'stroke:var(--bg)', 'stroke-width': 1.4 }));
    g.append(sv('rect', { x: 4.2, y: 7, width: 7.6, height: 5.6, rx: 1.2, style: 'fill:var(--bg)' }));
    ov.append(g);
  }
  function ring(ov, o, i, fill) {
    if (o.w <= 0 || o.h <= 0) return;
    const d = `M${o.x} ${o.y}h${o.w}v${o.h}h${-o.w}Z M${i.x} ${i.y}v${Math.max(0, i.h)}h${Math.max(0, i.w)}v${-Math.max(0, i.h)}Z`;
    ov.append(sv('path', { d, fill, 'fill-rule': 'evenodd' }));
  }
  function boxModel(ov, el) {
    const r = rectOf(el), cs = getComputedStyle(el), n = p => parseFloat(cs[p]) || 0;
    const m = { t: Math.max(0, n('marginTop')), r: Math.max(0, n('marginRight')), b: Math.max(0, n('marginBottom')), l: Math.max(0, n('marginLeft')) };
    const bw = { t: n('borderTopWidth'), r: n('borderRightWidth'), b: n('borderBottomWidth'), l: n('borderLeftWidth') };
    const p = { t: n('paddingTop'), r: n('paddingRight'), b: n('paddingBottom'), l: n('paddingLeft') };
    const outer = { x: r.x - m.l, y: r.y - m.t, w: r.w + m.l + m.r, h: r.h + m.t + m.b };
    const pad = { x: r.x + bw.l, y: r.y + bw.t, w: r.w - bw.l - bw.r, h: r.h - bw.t - bw.b };
    const con = { x: pad.x + p.l, y: pad.y + p.t, w: pad.w - p.l - p.r, h: pad.h - p.t - p.b };
    ring(ov, outer, r, 'rgba(239,159,39,.32)');
    ring(ov, pad, con, 'rgba(99,153,34,.34)');
    if (con.w > 0 && con.h > 0) ov.append(sv('rect', { x: con.x, y: con.y, width: con.w, height: con.h, fill: 'rgba(55,138,221,.26)' }));
  }
  function measure(ov, x1, y1, x2, y2, val, u) {
    if (val < 0.5) return;
    ov.append(sv('line', { x1, y1, x2, y2, stroke: RED, 'stroke-width': u, 'stroke-dasharray': `${3 * u} ${2 * u}` }));
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, t = fmt(val), w = (t.length * 6.5 + 8) * u;
    ov.append(sv('rect', { x: mx - w / 2, y: my - 7.5 * u, width: w, height: 15 * u, rx: 4 * u, fill: RED }));
    ov.append(sv('text', { x: mx, y: my + 4 * u, 'text-anchor': 'middle', style: `font-size:${11 * u}px;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, t));
  }
  function distances(ov, el, u) {
    const p = el.parentElement; if (!p || !S.root.contains(p) && p !== S.root) return;
    const r = rectOf(el), pc = contentBox(p), cy = r.y + r.h / 2, cx = r.x + r.w / 2;
    measure(ov, pc.x, cy, r.x, cy, r.x - pc.x, u);
    measure(ov, r.x + r.w, cy, pc.x + pc.w, cy, pc.x + pc.w - r.x - r.w, u);
    let prev = el.previousElementSibling;
    while (prev && (prev.offsetParent === null && getComputedStyle(prev).position !== 'fixed' || prev.getBoundingClientRect().height === 0)) prev = prev.previousElementSibling;
    const top = prev ? rectOf(prev).y + rectOf(prev).h : pc.y;
    if (top <= r.y) measure(ov, cx, top, cx, r.y, r.y - top, u);
  }
  function handlePts(r) { const xs = [r.x, r.x + r.w / 2, r.x + r.w], ys = [r.y, r.y + r.h / 2, r.y + r.h], out = []; ys.forEach((y, yi) => xs.forEach((x, xi) => { if (xi === 1 && yi === 1) return; out.push({ x, y, l: xi === 0, r: xi === 2, t: yi === 0, b: yi === 2 }); })); return out; }
  function handles(ov, r, u) { handlePts(r).forEach(p => ov.append(sv('rect', { x: p.x - 3.5 * u, y: p.y - 3.5 * u, width: 7 * u, height: 7 * u, rx: 1.5 * u, fill: '#fff', stroke: BLUE, 'stroke-width': u }))); }
  function handleAt(r, p) { const thr = (S.phone ? 16 : 9) / (S.scale || 1); let best = null, bd = thr; handlePts(r).forEach(hp => { const d = Math.hypot(hp.x - p.x, hp.y - p.y); if (d <= bd) { bd = d; best = hp; } }); return best; }
  function tagPill(ov, x, y, txt, u) {
    const w = (txt.length * 6.3 + 10) * u;
    ov.append(sv('rect', { x: x - w / 2, y: y - 8 * u, width: w, height: 16 * u, rx: 4 * u, fill: PINK }));
    ov.append(sv('text', { x, y: y + 4 * u, 'text-anchor': 'middle', style: `font-size:${11 * u}px;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, txt));
  }
  function guide(ov, g, sb, W, H, u) {
    if (g.a === 'note') { tagPill(ov, Math.min(W - 44 * u, Math.max(44 * u, sb.x + sb.w / 2)), Math.min(H - 12 * u, sb.y + sb.h + 14 * u), g.t, u); return; }
    if (g.a === 'x') { ov.append(sv('line', { x1: g.v, x2: g.v, y1: 0, y2: H, stroke: PINK, 'stroke-width': u })); tagPill(ov, Math.min(W - 40 * u, Math.max(40 * u, g.v)), Math.max(12 * u, sb.y - 14 * u), g.t, u); }
    else if (g.a === 'y') { ov.append(sv('line', { x1: 0, x2: W, y1: g.v, y2: g.v, stroke: PINK, 'stroke-width': u })); tagPill(ov, Math.min(W - 44 * u, sb.x + sb.w + 40 * u), g.v, g.t, u); }
    else { const cx = sb.x + sb.w / 2; ov.append(sv('line', { x1: cx, x2: cx, y1: g.v1, y2: g.v2, stroke: PINK, 'stroke-width': 1.5 * u })); tagPill(ov, cx + 30 * u, (g.v1 + g.v2) / 2, g.t, u); }
  }
  function pin(ov, x, y, n, u) {
    ov.append(sv('circle', { cx: x, cy: y, r: 8 * u, fill: '#1c1c1e', stroke: '#fff', 'stroke-width': 1.5 * u }));
    ov.append(sv('text', { x, y: y + 3.8 * u, 'text-anchor': 'middle', style: `font-size:${11 * u}px;font-weight:600;fill:#fff;font-family:-apple-system,system-ui,sans-serif` }, n));
  }
  function inkRect(el) {
    // Where the part's content actually sits (the end of a heading's text, not the edge of its full-width box).
    const r = rectOf(el);
    try { const rg = document.createRange(); rg.selectNodeContents(el); const a = rg.getBoundingClientRect(), b = sRect(), s = sc(); if (a.width > 4 && a.height > 4) { const c = { x: (a.left - b.left) / s, y: (a.top - b.top) / s, w: a.width / s, h: a.height / s }; if (c.w < r.w - 1) return c; } } catch (e) { }
    return r;
  }
  function bubble(ov, x, y, n, u) {
    const g = sv('g', { class: 'kit-bubble', transform: `translate(${x - 11 * u} ${y - 10 * u}) scale(${u})` });
    g.append(sv('path', { d: 'M5 0h12a5 5 0 015 5v6a5 5 0 01-5 5H9l-5 4v-4.3A5 5 0 010 11V5a5 5 0 015-5z', fill: '#ffd60a', stroke: '#fff', 'stroke-width': 1.5 }));
    g.append(sv('text', { x: 11, y: 11.6, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#1c1c1e;font-family:-apple-system,system-ui,sans-serif' }, n));
    ov.append(g);
  }
  function schedule() { if (S.raf) return; S.raf = requestAnimationFrame(() => { S.raf = 0; drawRulers(); drawOv(); }); }

  /* ---------- picking and pointer handling ---------- */
  function hit(cx, cy) {
    const L = S.el.layer; L.style.pointerEvents = 'none';
    const e = document.elementFromPoint(cx, cy);
    L.style.pointerEvents = '';
    return e && S.root.contains(e) && e !== S.root ? e : null;
  }
  function pick(e, deep) { if (!e) return null; if (deep) return e; const n = e.closest('[data-name]'), ok = n && n !== S.root && S.root.contains(n); if (ok) { const r = rectOf(n); if (r.w * r.h < .6 * scr().offsetWidth * scr().offsetHeight) return n; } const m = e.closest(KEEP); return m && m !== S.root && S.root.contains(m) ? m : ok ? n : e; }
  function targets(sel) {
    const set = new Set(S.root.querySelectorAll('[data-name]'));
    sel.forEach(e => { const p = e.parentElement; if (p) [...p.children].forEach(c => set.add(c)); });
    const W = scr().offsetWidth, H = scr().offsetHeight, m = S.opts.margin;
    const tx = [[0, 'screen edge'], [W, 'screen edge'], [W / 2, 'screen centre'], [m, 'margin ' + m], [W - m, 'margin ' + m]];
    const ty = [[H / 2, 'screen centre']], others = [];
    if (S.guidesOn) S.userGuides.forEach(g => gShown(g) && (g.a === 'x' ? tx : ty).push([gPos(g), 'guide']));
    set.forEach(e => {
      if (e === S.root || sel.some(s => s === e || s.contains(e) || e.contains(s))) return;
      const r = rectOf(e); if (r.w < 1 || r.h < 1 || r.y > H || r.y + r.h < 0) return;
      others.push(r);
      tx.push([r.x, 'left edge'], [r.x + r.w, 'right edge'], [r.x + r.w / 2, 'centre']);
      ty.push([r.y, 'top edge'], [r.y + r.h, 'bottom edge'], [r.y + r.h / 2, 'centre']);
    });
    const par = sel[0] && sel[0].parentElement;
    if (par && par !== S.root && S.root.contains(par)) { const c = contentBox(par); tx.push([c.x, 'parent edge'], [c.x + c.w, 'parent edge'], [c.x + c.w / 2, 'parent centre']); ty.push([c.y, 'parent top'], [c.y + c.h, 'parent bottom']); }
    return { tx, ty, others };
  }
  function nearest(list, vals) { const thr = (S.phone ? 10 : 6) / (S.scale || 1); let best = null; vals.forEach(off => list.forEach(([t, l]) => { const d = t - off; if (Math.abs(d) <= thr && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, t, l }; })); return best; }
  function snapBox(P, nx, ny, w, h) {
    S.guides = []; let x = nx, y = ny, sx = false, sy = false;
    const bx = nearest(P.T.tx, [nx, nx + w / 2, nx + w]);
    if (bx) { x = nx + bx.d; sx = true; S.guides.push({ a: 'x', v: bx.t, t: bx.l }); }
    const thr = (S.phone ? 10 : 6) / (S.scale || 1);
    let by = nearest(P.T.ty, [ny, ny + h / 2, ny + h]), gapG = null;
    const ov = P.T.others.filter(r => r.x < nx + w && r.x + r.w > nx);
    const above = ov.filter(r => r.y + r.h <= ny + thr).sort((a, b) => (b.y + b.h) - (a.y + a.h))[0];
    const below = ov.filter(r => r.y >= ny + h - thr).sort((a, b) => a.y - b.y)[0];
    S.opts.gaps.forEach(g => {
      if (above) { const d = above.y + above.h + g - ny; if (Math.abs(d) <= thr && (!by || Math.abs(d) < Math.abs(by.d))) { by = { d }; gapG = { a: 'g', v1: above.y + above.h, v2: above.y + above.h + g, t: g + ' gap' }; } }
      if (below) { const d = below.y - g - h - ny; if (Math.abs(d) <= thr && (!by || Math.abs(d) < Math.abs(by.d))) { by = { d }; gapG = { a: 'g', v1: below.y - g, v2: below.y, t: g + ' gap' }; } }
    });
    if (by) { y = ny + by.d; sy = true; S.guides.push(gapG && by.t == null ? gapG : { a: 'y', v: by.t, t: by.l }); }
    return { x, y, sx, sy };
  }
  function snapEdge(P, axis, v, free) {
    if (free) return v;
    const b = nearest(axis === 'x' ? P.T.tx : P.T.ty, [v]);
    if (!b) return Math.round(v);
    S.guides.push({ a: axis, v: b.t, t: b.l }); return b.t;
  }
  function beginDrag(P) {
    const sel = liveSel();
    P.before = snapM(); P.T = targets(sel); S.hover = null;
    if (P.mode === 'move') {
      const mv = sel.filter(el => !isLocked(el)); P.skipped = sel.length - mv.length;
      if (!mv.length) { P.mode = 'still'; P.why = LOCKED; return; }
      P.bb = bounds(mv); P.starts = mv.map(el => { const e = peek(el) || {}; return [el, e.dx || 0, e.dy || 0]; });
    }
    else { const el = sel[0], e = E(el), r = rectOf(el); P.el = el; P.r0 = r; P.dx0 = e.dx || 0; P.dy0 = e.dy || 0; if (e.w0 == null) e.w0 = Math.round(r.w * 10) / 10; if (e.h0 == null) e.h0 = Math.round(r.h * 10) / 10; P.w0 = r.w; P.h0 = r.h; }
  }
  function doMove(P, p, free, straight) {
    let dx = p.x - P.p0.x, dy = p.y - P.p0.y, axis = null;
    if (straight) { if (Math.abs(dx) >= Math.abs(dy)) { dy = 0; axis = 'h'; } else { dx = 0; axis = 'v'; } }
    let q = { x: P.bb.x + r1(dx), y: P.bb.y + r1(dy) };
    if (!free) { const s = snapBox(P, P.bb.x + dx, P.bb.y + dy, P.bb.w, P.bb.h); q = { x: s.sx ? s.x : P.bb.x + r1(dx), y: s.sy ? s.y : P.bb.y + r1(dy) }; } else S.guides = [];
    if (axis === 'h') { q.y = P.bb.y; S.guides = S.guides.filter(g => g.a === 'x'); S.guides.push({ a: 'note', t: 'Across only' }); }
    if (axis === 'v') { q.x = P.bb.x; S.guides = S.guides.filter(g => g.a === 'y' || g.a === 'g'); S.guides.push({ a: 'note', t: 'Down only' }); }
    const mx = q.x - P.bb.x, my = q.y - P.bb.y; P.mx = mx; P.my = my;
    P.starts.forEach(([el, x0, y0]) => { const e = E(el); e.dx = Math.round((x0 + mx) * 100) / 100; e.dy = Math.round((y0 + my) * 100) / 100; applyEl(el, e); S.touched.add(el); });
  }
  function doResize(P, p, free) {
    const r0 = P.r0, hd = P.hd, dx = p.x - P.p0.x, dy = p.y - P.p0.y; S.guides = [];
    let L = r0.x, R = r0.x + r0.w, T = r0.y, B = r0.y + r0.h;
    if (hd.l) L = Math.min(snapEdge(P, 'x', r0.x + dx, free), R - 4);
    if (hd.r) R = Math.max(snapEdge(P, 'x', R + dx, free), L + 4);
    if (hd.t) T = Math.min(snapEdge(P, 'y', r0.y + dy, free), B - 4);
    if (hd.b) B = Math.max(snapEdge(P, 'y', B + dy, free), T + 4);
    const el = P.el, e = E(el);
    if (hd.l || hd.r) e.w = Math.round((R - L) * 10) / 10;
    if (hd.t || hd.b) e.h = Math.round((B - T) * 10) / 10;
    applyEl(el, e); S.touched.add(el);
    const a = rectOf(el);
    if (hd.l || hd.r) e.dx = Math.round(((e.dx || 0) + (L - a.x)) * 100) / 100;
    if (hd.t || hd.b) e.dy = Math.round(((e.dy || 0) + (T - a.y)) * 100) / 100;
    applyEl(el, e);
  }
  function nextDupId() { return String(1 + Math.max(0, ...Object.keys(S.model.edits).filter(k => k.startsWith('d:')).map(k => parseInt(k.slice(2), 10) || 0))); }
  function copyName(src) {
    const base = nameOf(src).replace(/ copy( \d+)?$/, ''); let name = base + ' copy', n = 2;
    while (S.root.querySelector('[data-name="' + CSS.escape(name) + '"]')) name = base + ' copy ' + (n++);
    return name;
  }
  function makeCopies(srcs) {
    const made = [];
    srcs.forEach(src => {
      if (!(src instanceof HTMLElement)) return;
      const id = nextDupId(), se = peek(src) || {};
      S.model.edits['d:' + id] = { name: copyName(src), dup: { of: keyOf(src), ofName: nameOf(src) }, dx: se.dx || 0, dy: se.dy || 0 };
      made.push(id);
    });
    if (!made.length) return [];
    syncDups();
    const clones = made.map(id => elOf('d:' + id)).filter(Boolean);
    clones.forEach(c => { applyEl(c, S.model.edits[keyOf(c)]); S.touched.add(c); });
    return clones;
  }
  function startDup(P) {
    const clones = makeCopies(P.starts.map(s => s[0]));
    if (!clones.length) { S.status = "That part can't be copied"; return; }
    S.sel = clones; S.key = clones[0]; P.duped = true;
    P.starts = clones.map(c => { const e = peek(c) || {}; return [c, e.dx || 0, e.dy || 0]; });
    P.T = targets(clones);
  }
  function removeCopies() {
    S.err = ''; S.status = ''; const sel = liveSel(); if (!sel.length) return;
    if (S.viewing >= 0) { S.err = RO; return render(); }
    const copies = sel.filter(el => keyOf(el).startsWith('d:'));
    if (!copies.length) { S.err = 'Only copies you made can be deleted here. Add a note to ask for a part to be removed'; return render(); }
    commit(copies.length > 1 ? 'Delete copies' : 'Delete copy', () => { copies.forEach(c => { delete S.model.edits[keyOf(c)]; }); S.sel = []; S.key = null; });
  }
  function addToSel(mem) {
    let sel = liveSel().filter(s => !mem.some(m => m.contains(s) || s.contains(m)));
    S.sel = sel.concat(mem.filter(m => !sel.includes(m)));
  }
  function tapSelect(P) {
    S.err = ''; S.status = '';
    const t = P.target;
    if (!t) { if (!S.multi && !P.shift) { S.sel = []; S.key = null; } return; }
    const now = Date.now(), dbl = S.lastTap && S.lastTap.el === t && now - S.lastTap.t < 380;
    S.lastTap = dbl ? null : { el: t, t: now };
    if (dbl && isLocked(t)) return unlockByDouble(t);
    const mem = P.deep ? [t] : members(t), sel = liveSel();
    if (P.shift || S.multi) {
      const all = mem.every(m => sel.includes(m));
      if (all) S.sel = sel.filter(x => !mem.includes(x)); else addToSel(mem);
      if (!S.key || !S.sel.includes(S.key)) S.key = S.sel[0] || null;
      return;
    }
    if (sel.includes(t) && units().length > 1) { if (S.key !== t) S.status = nameOf(t) + ' is now the key object'; S.key = t; return; }
    S.sel = mem; S.key = t;
  }
  function bindLayer() {
    const L = S.el.layer;
    L.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return; ev.preventDefault();
      const box = document.activeElement; if (box && S.el.insp.contains(box)) box.blur(); // preventDefault keeps the focus, so a box being typed in is let go here
      try { L.setPointerCapture(ev.pointerId); } catch (e) { }
      const p0 = pt(ev.clientX, ev.clientY), gi = guideAt(p0);
      // A guide is grabbed unless the press lands on a part that's already picked (or its handle): picked parts win, so a guide never blocks moving them.
      const onSel = gi >= 0 && (() => { const s = liveSel(), r0 = hit(ev.clientX, ev.clientY); return (s.length === 1 && handleAt(rectOf(s[0]), p0)) || (r0 && s.some(x => x === r0 || x.contains(r0))); })();
      if (gi >= 0 && !onSel) { beginGuide(S.userGuides[gi].a, gi, ev.pointerId); return; }
      const p = p0, raw = hit(ev.clientX, ev.clientY), deep = ev.metaKey || ev.ctrlKey, target = pick(raw, deep), sel = liveSel();
      const hd = sel.length === 1 && !S.original && S.viewing < 0 && !isLocked(sel[0]) ? handleAt(rectOf(sel[0]), p) : null;
      let inSel = target && sel.some(s => s === target || s.contains(target)), pickedNow = false;
      // With a mouse, pressing on anything picks it straight away so it can be dragged (as in Illustrator).
      // With a finger, dragging something not yet picked scrolls the page instead.
      if (!inSel && !hd && target && ev.pointerType === 'mouse' && !ev.shiftKey && !S.multi && !S.original) { S.sel = deep ? [target] : members(target); S.key = target; S.err = ''; S.status = ''; inSel = true; pickedNow = true; }
      const P = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, p0: p, target, deep, shift: ev.shiftKey, moved: false, hd, pickedNow };
      P.mode = hd ? 'resize' : (inSel ? (S.original || S.viewing >= 0 ? 'still' : 'move') : 'pan');
      if ((P.mode === 'move' || P.mode === 'resize') && ev.pointerType === 'touch') { const want = P.mode; P.mode = 'pan'; P.hold = setTimeout(() => { if (S.ptr === P && !P.moved) { P.mode = want; P.held = true; beginDrag(P); S.el.ov.classList.add('lift'); try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } } }, 320); }
      cancelAnimationFrame(S.glide); P.scrollEl = scrollable(raw); P.st0 = P.scrollEl ? P.scrollEl.scrollTop : 0;
      S.ptr = P; tipHide(true); if (P.mode === 'move' || P.mode === 'resize') beginDrag(P);
    });
    L.addEventListener('contextmenu', e => e.preventDefault());
    L.addEventListener('pointermove', ev => {
      const p = pt(ev.clientX, ev.clientY); S.cursor = { x: r1(p.x), y: r1(p.y) };
      const P = S.ptr;
      if (!P) { if (ev.pointerType === 'mouse' && S.inspect) { const hv = pick(hit(ev.clientX, ev.clientY), ev.metaKey || ev.ctrlKey); if (hv !== S.hover) { S.hover = !S.skel ? hv : null; boxTip(hv); } } schedule(); return; }
      if (ev.pointerId !== P.id) return;
      if (!P.moved && Math.hypot(ev.clientX - P.sx, ev.clientY - P.sy) < (ev.pointerType === 'touch' ? 8 : 4)) return; clearTimeout(P.hold);
      if (!P.moved && P.mode === 'move' && ev.altKey) startDup(P);
      P.moved = true;
      if (P.mode === 'still') { const msg = P.why || (S.viewing >= 0 ? RO : 'Turn off Show original to make changes'); if (S.err !== msg) { S.err = msg; renderInsp(); } return; }
      if (P.mode === 'pan') { const n = performance.now(); if (P.ly != null && n > P.lt) P.v = .6 * (P.v || 0) + .4 * (P.ly - ev.clientY) / (n - P.lt); P.ly = ev.clientY; P.lt = n; if (P.scrollEl) P.scrollEl.scrollTop = P.st0 - (ev.clientY - P.sy) / (S.scale || 1); schedule(); return; }
      const free = ev.metaKey || ev.ctrlKey || !S.snap;
      if (P.mode === 'move') doMove(P, p, free, ev.shiftKey); else doResize(P, p, free);
      schedule(); renderLive();
    });
    const end = (ev, cancel) => {
      const P = S.ptr; if (!P || ev.pointerId !== P.id) return;
      S.ptr = null; S.guides = []; clearTimeout(P.hold); S.el.ov.classList.remove('lift'); if (P.held && !P.moved) { prune(); return render(); }
      if (P.mode === 'pan' && P.moved && P.scrollEl && ev.pointerType === 'touch' && performance.now() - P.lt < 60 && Math.abs(P.v || 0) > .1) { let v = P.v / (S.scale || 1), t0 = performance.now(); const go = n => { const dt = Math.min(40, n - t0); t0 = n; P.scrollEl.scrollTop += v * dt; v *= Math.pow(.998, dt); if (Math.abs(v) > .02) S.glide = requestAnimationFrame(go); }; S.glide = requestAnimationFrame(go); }
      if (P.moved && (P.mode === 'move' || P.mode === 'resize')) {
        prune(); applyAll();
        if (P.skipped) S.status = `${P.skipped} locked ${P.skipped > 1 ? 'parts' : 'part'} stayed put`;
        if (P.before.m !== JSON.stringify(S.model)) { S.undo.push({ name: P.duped ? 'Duplicate' : P.mode === 'move' ? 'Move' : 'Resize', st: P.before }); S.redo = []; save(); }
        if (P.mode === 'move' && (P.mx || P.my)) S.lastTx = { dup: !!P.duped, dx: P.mx, dy: P.my };
        return render();
      }
      if (P.mode === 'resize' && !P.moved) prune();
      if (!P.moved && !cancel) { if (P.pickedNow) S.lastTap = { el: P.target, t: Date.now() }; else tapSelect(P); }
      render();
    };
    L.addEventListener('pointerup', ev => end(ev, false));
    L.addEventListener('pointercancel', ev => end(ev, true));
    L.addEventListener('wheel', ev => { const el = scrollable(hit(ev.clientX, ev.clientY)); if (el) { el.scrollTop += ev.deltaY; el.scrollLeft += ev.deltaX; ev.preventDefault(); schedule(); } }, { passive: false });
    L.addEventListener('pointerleave', () => { if (!S.ptr) { S.cursor = null; S.hover = null; tipHide(false); schedule(); } });
    // Outside Inspect nothing follows the pointer, and scrolling only matters when a note's bubble or a ghost is on screen.
    scr().addEventListener('scroll', () => { if (S.inspect) { S.scrolledAt = Date.now(); clearTimeout(S.scrolledT); S.scrolledT = setTimeout(schedule, 950); clearTimeout(S.stillT); S.stillT = setTimeout(() => { const a = document.activeElement; if (S.inspect && !S.ptr && liveSel().length && !(a && S.el.insp.contains(a))) renderInsp(); }, 160); } if (S.inspect || S.versions.length || Object.keys(S.model.edits).length) schedule(); }, true);
  }

  /* ---------- arranging ---------- */
  function nudge(dx, dy) {
    const all = liveSel(); if (!all.length) return;
    if (S.viewing >= 0) { S.err = RO; return render(); }
    if (S.original) { S.err = 'Turn off Show original to make changes'; return render(); }
    const sel = all.filter(el => !isLocked(el)); if (!sel.length) { S.err = LOCKED; return render(); }
    const now = Date.now(), chain = S.undo.length && S.undo[S.undo.length - 1].name === 'Nudge' && now - S.lastNudge < 1000 && !S.redo.length;
    S.lastNudge = now;
    const f = () => sel.forEach(el => { const e = E(el); e.dx = (e.dx || 0) + dx; e.dy = (e.dy || 0) + dy; });
    if (chain && S.lastTx && !S.lastTx.dup) { S.lastTx.dx += dx; S.lastTx.dy += dy; } else S.lastTx = { dup: false, dx, dy };
    if (chain) { f(); prune(); applyAll(); save(); render(); } else commit('Nudge', f);
  }
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  function txWords(t) { const w = []; if (t.dx) w.push((t.dx > 0 ? 'right ' : 'left ') + fmt(Math.abs(t.dx))); if (t.dy) w.push((t.dy > 0 ? 'down ' : 'up ') + fmt(Math.abs(t.dy))); return w.join(', '); }
  function transformAgain() {
    S.err = ''; S.status = ''; const tx = S.lastTx;
    if (!tx || (!tx.dx && !tx.dy)) { S.status = 'Nothing to repeat yet. Move something, or Option-drag a copy, first'; return render(); }
    if (!needSel()) return;
    const sel = liveSel().filter(el => !isLocked(el)); if (!sel.length) { S.err = LOCKED; return render(); }
    commit(tx.dup ? 'Copy again' : 'Move again', () => {
      let els = sel;
      if (tx.dup) { const c = makeCopies(sel); if (!c.length) return; els = c; S.sel = c; S.key = c[0]; }
      els.forEach(el => { const e = E(el); e.dx = Math.round(((e.dx || 0) + tx.dx) * 100) / 100; e.dy = Math.round(((e.dy || 0) + tx.dy) * 100) / 100; });
    });
    S.status = (tx.dup ? 'Another copy, ' : 'Moved again, ') + txWords(tx); render();
  }
  function needSel(min) { const n = liveSel().length; if (!n) { S.err = 'Tap something on the screen first'; render(); return false; } if (S.viewing >= 0) { S.err = RO; render(); return false; } if (S.original) { S.err = 'Turn off Show original to make changes'; render(); return false; } return true; }
  function align(k) {
    S.err = ''; S.status = ''; if (!needSel()) return;
    const us = units(); let mode = S.alignTo, t;
    if (us.length === 1 && (mode === 'selection' || mode === 'key')) { mode = 'parent'; S.status = 'Only one picked, so it lined up with its parent'; }
    if (mode === 'key') { if (!S.key) S.key = liveSel()[0]; t = bounds(members(S.key)); }
    else if (mode === 'screen') { const W = scr().offsetWidth, m = S.opts.margin; t = { x: m, y: 0, w: W - 2 * m, h: scr().offsetHeight }; }
    else if (mode === 'parent') { const p = liveSel()[0].parentElement; t = p && p !== S.root ? contentBox(p) : { x: 0, y: 0, w: scr().offsetWidth, h: scr().offsetHeight }; }
    else t = bounds(liveSel());
    const lockedU = us.filter(u => u.some(isLocked) && !(mode === 'key' && u.includes(S.key))).length;
    const st = mode === 'key' && us.length > 1 ? `Lined up with ${nameOf(S.key)}` : S.status;
    commit(AN[k], () => us.forEach(u => {
      if (mode === 'key' && u.includes(S.key)) return;
      if (u.some(isLocked)) return;
      const ub = bounds(u); let dx = 0, dy = 0;
      if (k === 'l') dx = t.x - ub.x; if (k === 'c') dx = t.x + t.w / 2 - (ub.x + ub.w / 2); if (k === 'r') dx = t.x + t.w - (ub.x + ub.w);
      if (k === 't') dy = t.y - ub.y; if (k === 'm') dy = t.y + t.h / 2 - (ub.y + ub.h / 2); if (k === 'b') dy = t.y + t.h - (ub.y + ub.h);
      u.forEach(el => { const e = E(el); e.dx = Math.round(((e.dx || 0) + dx) * 100) / 100; e.dy = Math.round(((e.dy || 0) + dy) * 100) / 100; });
    }));
    S.status = lockedU ? `${st ? st + '. ' : ''}${lockedU} locked ${lockedU > 1 ? 'parts' : 'part'} stayed put` : st; render();
  }
  function distribute(ax) {
    S.err = ''; S.status = ''; if (!needSel()) return;
    const us = units(), raw = (S.gapVal || '').trim(); let gap = null;
    if (raw) { const v = parseNum(raw); if (!v || v.rel) { S.err = 'Gap must be a number, like 16. Leave it empty for even gaps'; return render(); } gap = v.n; }
    if (gap === null && us.length < 3) { S.err = 'Pick three or more to space them evenly, or type a gap'; return render(); }
    if (us.length < 2) { S.err = 'Pick two or more to space out'; return render(); }
    const P = ax === 'x' ? ['x', 'w', 'dx'] : ['y', 'h', 'dy'];
    const items = us.map(u => ({ u, b: bounds(u) })).sort((a, b) => a.b[P[0]] - b.b[P[0]]);
    if (gap === null) { const f = items[0].b, l = items[items.length - 1].b; gap = (l[P[0]] + l[P[1]] - f[P[0]] - items.reduce((a, i) => a + i.b[P[1]], 0)) / (items.length - 1); }
    commit('Space out', () => { let pos = items[0].b[P[0]]; items.forEach(i => { const d = pos - i.b[P[0]]; if (!i.u.some(isLocked)) i.u.forEach(el => { const e = E(el); e[P[2]] = Math.round(((e[P[2]] || 0) + d) * 100) / 100; }); pos += i.b[P[1]] + gap; }); });
    const lk = items.filter(i => i.u.some(isLocked)).length;
    S.status = 'Gaps of ' + fmt(gap) + (lk ? `. ${lk} locked ${lk > 1 ? 'parts' : 'part'} stayed put, so some gaps may differ` : ''); render();
  }
  function group() {
    S.err = ''; if (!needSel()) return; const us = units();
    if (us.length < 2) { S.err = 'Pick two or more to group'; return render(); }
    const g = S.nextGroup++; commit('Group', () => { liveSel().forEach(el => { E(el).g = g; }); S.key = null; });
  }
  function ungroup() {
    S.err = ''; if (!needSel()) return; const sel = liveSel();
    if (!sel.some(el => (peek(el) || {}).g)) { S.err = "That isn't a group"; return render(); }
    commit('Ungroup', () => { sel.forEach(el => { const e = peek(el); if (e) delete e.g; }); S.key = null; });
  }
  function parseNum(raw) { const m = String(raw).trim().replace(/[−–]/g, '-').match(/^([+-])?\s*(\d+(?:\.\d+)?)$/); return m ? { rel: m[1] || '', n: parseFloat(m[2]) } : null; }
  function radiusOf(el) { const cs = getComputedStyle(el), v = cs.borderTopLeftRadius; if (v.includes('%')) { const r = rectOf(el); return parseFloat(v) / 100 * Math.min(r.w, r.h); } return Math.min(parseFloat(v) || 0, Math.min(rectOf(el).w, rectOf(el).h) / 2); }
  function applyField(f, raw) {
    S.err = ''; S.status = ''; if (!needSel()) return;
    const v = parseNum(raw); if (!v) { S.err = 'Enter a number, like 24, +8 or −8'; return render(); }
    const val = cur => v.rel === '+' ? cur + v.n : v.rel === '-' ? cur - v.n : v.n;
    const sel = liveSel().filter(el => !isLocked(el));
    if (!sel.length) { S.err = LOCKED; return render(); }
    if (f === 'x' || f === 'y') {
      const b = bounds(sel), d = val(b[f]) - b[f], prop = f === 'x' ? 'dx' : 'dy';
      if (d) S.lastTx = { dup: false, dx: f === 'x' ? d : 0, dy: f === 'y' ? d : 0 };
      commit(f === 'x' ? 'Move across' : 'Move down', () => sel.forEach(el => { const e = E(el); e[prop] = Math.round(((e[prop] || 0) + d) * 100) / 100; }));
    } else if (f === 'w' || f === 'h') {
      const el = sel[0], r = rectOf(el);
      commit('Resize', () => {
        const e = E(el); if (e[f + '0'] == null) e[f + '0'] = Math.round(r[f] * 10) / 10;
        e[f] = Math.max(1, val(r[f])); applyEl(el, e); S.touched.add(el);
        const a = rectOf(el); if (f === 'w') e.dx = Math.round(((e.dx || 0) + r.x - a.x) * 100) / 100; else e.dy = Math.round(((e.dy || 0) + r.y - a.y) * 100) / 100;
      });
    } else if (f === 'r') {
      const el = sel[0], cur = radiusOf(el);
      commit('Corners', () => { const e = E(el); if (e.r0 == null) e.r0 = Math.round(cur * 10) / 10; e.r = Math.max(0, val(cur)); });
    }
  }
  function copyChanges() {
    S.err = ''; const t = changesText();
    if (!t) { S.status = 'No changes yet'; return render(); }
    S.showText = true; S.copied = null; render();
    const done = ok => { S.copied = ok; render(); };
    try { navigator.clipboard.writeText(t).then(() => done(true), () => done(false)); } catch (e) { done(false); }
  }

  /* ---------- details for the inspector ---------- */
  function buildTokenMap() {
    S.tok = new Map(); const names = [];
    const walk = rules => { for (const r of rules) { if (r.style) for (let i = 0; i < r.style.length; i++) { const p = r.style[i]; if (p.startsWith('--') && !p.startsWith('--k') && !names.includes(p)) names.push(p); } if (r.cssRules) walk(r.cssRules); } };
    for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) { } }
    const wrap = h('span', { style: 'position:absolute;visibility:hidden;color:rgb(1, 2, 3)' }), probe = h('i');
    wrap.append(probe); scr().append(wrap);
    names.forEach(n => { probe.style.color = ''; probe.style.color = `var(${n})`; const c = getComputedStyle(probe).color; if (c && c !== 'rgb(1, 2, 3)' && !S.tok.has(c)) S.tok.set(c, n); });
    wrap.remove();
  }
  function rgba(c) { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  function lum(c) { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function bgOf(el) { let e = el; while (e && e !== scr().parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c.a >= 0.5) return { c, el: e }; e = e.parentElement; } return { c: S.look ? { r: 0, g: 0, b: 0, a: 1 } : { r: 242, g: 242, b: 247, a: 1 }, el: null }; }
  // What's behind a part: every colour its own or an ancestor's gradient has, else a plain fill, else whatever is drawn under it. null = a picture, can't tell.
  function behind(el) {
    let e = el; const seen = new Set();
    const read = x => { const cs = getComputedStyle(x), g = cs.backgroundImage; if (g && g !== 'none') { const cols = (g.match(/rgba?\([^)]+\)/g) || []).map(rgba).filter(c => c.a >= .5); if (cols.length) return cols; if (/url\(/.test(g)) return null; } const c = rgba(cs.backgroundColor); return c && c.a >= .5 ? [c] : undefined; };
    while (e && e !== scr().parentElement) { seen.add(e); const v = read(e); if (v !== undefined) return v; if (getComputedStyle(e).position === 'absolute' || getComputedStyle(e).position === 'fixed') { const q = e.getBoundingClientRect(), L = S.el.layer, d = L.style.display; L.style.display = 'none'; const under = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2); L.style.display = d; for (const x of under) { if (seen.has(x) || e.contains(x) || !scr().contains(x)) continue; if (x.closest('svg,canvas,img')) return null; const w = read(x); if (w !== undefined) return w; } } e = e.parentElement; }
    return [bgOf(el).c];
  }
  function contrastOf(el) {
    const all = [el, ...el.querySelectorAll('*')].slice(0, 160).filter(x => !(x instanceof SVGElement) && [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && x.getClientRects().length); let worst = null, blind = false;
    all.forEach(x => { const cs = getComputedStyle(x), c = rgba(cs.color), bgs = behind(x); if (!c) return; if (!bgs) { blind = true; return; } const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400, need = fs >= 24 || (fs >= 18.66 && fw >= 700) ? 3 : 4.5;
      bgs.forEach(b => { const f = { r: c.r * c.a + b.r * (1 - c.a), g: c.g * c.a + b.g * (1 - c.a), b: c.b * c.a + b.b * (1 - c.a) }, a = lum(f), d = lum(b), ratio = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (!worst || ratio / need < worst.ratio / worst.need) worst = { ratio, need, ok: ratio >= need, words: x.textContent.trim().replace(/\s+/g, ' ').slice(0, 26), col: cs.color, n: all.length }; }); });
    return worst || (blind ? { blind: true } : null);
  }
  function info(el) {
    const cs = getComputedStyle(el), out = {};
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400;
    const hasText = (el.textContent || '').trim().length > 0;
    if (hasText) { let name = STY[Math.round(fs)]; if (Math.round(fs) === 17 && fw >= 600) name = 'Headline'; const wn = fw >= 700 ? 'Bold' : fw >= 600 ? 'Semibold' : fw >= 500 ? 'Medium' : 'Regular'; out.text = { label: `${name || fmt(fs) + ' pt'} · ${wn}`, ok: !!name }; }
    const col = cs.color, c = rgba(col), bg = bgOf(el);
    if (hasText && c) {
      const fg = { r: c.r * c.a + bg.c.r * (1 - c.a), g: c.g * c.a + bg.c.g * (1 - c.a), b: c.b * c.a + bg.c.b * (1 - c.a) };
      const L1 = lum(fg), L2 = lum(bg.c), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
      out.color = { tok: S.tok.get(col) || col.replace(/\s/g, ''), swatch: col, ratio, ok: ratio >= (large ? 3 : 4.5) };
    }
    const bgc = cs.backgroundColor; const bc = rgba(bgc);
    if (bc && bc.a > 0) out.bg = { tok: S.tok.get(bgc) || bgc.replace(/\s/g, ''), swatch: bgc };
    const tag = el.tagName.toLowerCase(), role = el.getAttribute('role');
    const interactive = /^(button|a|input|select|textarea)$/.test(tag) || /^(button|tab|link|switch|checkbox)$/.test(role || '') || el.hasAttribute('onclick');
    const roleName = role === 'tab' ? 'tab' : (tag === 'button' || role === 'button') ? 'button' : tag === 'a' ? 'link' : /^h[1-6]$/.test(tag) || role === 'heading' ? 'heading' : /^(input|textarea)$/.test(tag) ? 'text field' : (tag === 'img' || tag === 'svg') ? 'image' : '';
    const label = (el.getAttribute('aria-label') || (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ')).slice(0, 60);
    const state = el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-current') ? 'selected' : '';
    if (label || roleName) out.vo = '"' + [label || '(no label)', roleName, state].filter(Boolean).join(', ') + '"';
    if (interactive) { const r = rectOf(el); out.tap = { label: `${fmt(r.w)} × ${fmt(r.h)}`, ok: r.w >= 43.5 && r.h >= 43.5 }; }
    const n = p => fmt(parseFloat(cs[p]) || 0);
    out.box = { m: `${n('marginTop')} ${n('marginRight')} ${n('marginBottom')} ${n('marginLeft')}`, p: `${n('paddingTop')} ${n('paddingRight')} ${n('paddingBottom')} ${n('paddingLeft')}` };
    return out;
  }

  /* ---------- inspector ---------- */
  function renderLive() {
    const sel = liveSel(), f = S.el.insp.querySelector('.kit-fields,.kit-xf'); if (!f || !sel.length) return;
    const b = bounds(sel), vals = { x: b.x, y: b.y, w: b.w, h: b.h };
    f.querySelectorAll('input[data-kf]').forEach(i => { if (vals[i.dataset.kf] != null && document.activeElement !== i) { i.value = fmt(vals[i.dataset.kf]); const sl = i.parentElement.querySelector('input[type=range]'); if (sl) sl.value = vals[i.dataset.kf]; } });
  }
  function render() {
    if (TIP.cur && !TIP.cur.isConnected) tipHide(true);
    renderInsp(); drawRulers(); drawOv();
  }
  function toggleGuides() { S.guidesOn = !S.guidesOn; S.status = S.guidesOn ? 'Guides shown' : 'Guides hidden. They’re kept for when you want them back'; savePrefs(); render(); }
  function docSection() {
    const seg = (lab, opts, cur, fn) => [h('div', { class: 'kit-gl' }, lab), h('div', { class: 'kit-seg', role: 'group', 'aria-label': lab }, opts.map(([v, l]) => h('button', { type: 'button', class: v === cur ? 'on' : '', 'aria-pressed': String(v === cur), onclick: () => { fn(v); savePrefs(); render(); } }, l)))];
    return h('div', { class: 'kit-sec' }, h('div', { class: 'kit-sh' }, 'Rulers and guides'), seg('Ruler counts from', [['auto', 'Auto'], ['screen', 'Screen'], ['page', 'Page']], S.ruler, v => { S.ruler = v; }), seg('Guides', [[true, 'Show'], [false, 'Hide']], S.guidesOn, v => { S.guidesOn = v; }), seg('Smart snapping', [[true, 'On'], [false, 'Off']], S.snap, v => { S.snap = v; }),
      S.userGuides.length ? h('div', { class: 'kit-ih', style: 'margin-top:8px' }, h('button', { type: 'button', class: 'kit-ib', onclick: () => { S.userGuides = []; saveGuides(); S.status = 'Guides cleared'; render(); } }, `Clear guides · ${S.userGuides.length}`)) : '');
  }
  // Transform: a slider and a box kept in step, with a dot at the default
  function transformUI(el, b) {
    const e = peek(el) || {}, W = scr().offsetWidth, H = scr().offsetHeight, w = h('div', { class: 'kit-xf' }), ctx = scrollers(el), r = radiusOf(el), dis = isLocked(el) || S.viewing >= 0 || S.original;
    const d0 = { x: b.x - (e.dx || 0), y: b.y - (e.dy || 0), w: e.w0 != null ? e.w0 : b.w, h: e.h0 != null ? e.h0 : b.h, r: e.r0 != null ? e.r0 : r }, now = { x: b.x, y: b.y, w: b.w, h: b.h, r };
    const lim = { x: [Math.min(-40, d0.x - 60), Math.max(W, d0.x + 60)], y: [d0.y - H / 2, d0.y + H / 2], w: [8, Math.max(W, d0.w)], h: [8, Math.max(d0.h * 2, 120)], r: [0, Math.max(60, d0.r)] };
    [['x', 'Left'], ['y', 'Top'], ['w', 'Width'], ['h', 'Height'], ['r', 'Corners']].forEach(([k, lab]) => {
      const [lo, hi] = lim[k], marks = k === 'r' && S.opts.parts ? Object.values(S.corners) : [], changed = Math.abs(now[k] - d0[k]) > .5;
      const box = h('input', { type: 'text', inputmode: 'decimal', class: 'kit-xb', 'data-kf': k, value: fmt(now[k]), 'aria-label': lab, disabled: dis, onchange: ev => applyField(k, ev.target.value), onkeydown: ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } } });
      let before = null; const hint = h('div', { class: 'kit-xh' });
      const words = v => { hint.classList.remove('kit-bad'); if (k === 'r' && S.opts.parts) { const n = cornerName(v), n0 = cornerName(d0.r); hint.textContent = v < .5 ? 'Square' : Math.abs(v - Math.min(rectOf(el).w, rectOf(el).h) / 2) < .6 && !n ? 'Fully round' : n ? `Kit value · ${n}` : `Not a kit corner${n0 ? ` · kit ${fmt(d0.r)}, yours ${fmt(v)}` : ''}`; hint.classList.toggle('kit-bad', hint.textContent.startsWith('Not')); } else if (k === 'y' && ctx.y) hint.textContent = `${fmt(v)} on screen · ${fmt(v + ctx.y.scrollTop)} on page`; else if (k === 'x' && ctx.x) hint.textContent = `${fmt(v)} on screen · ${fmt(v + ctx.x.scrollLeft)} on page`; };
      const live = v => {
        if (!before) before = snapM(); v = Math.round(v * 10) / 10; sl.firstChild.value = v; box.value = fmt(v); words(v);
        const ed = E(el); if (k === 'x') ed.dx = v - d0.x; else if (k === 'y') ed.dy = v - d0.y; else { if (ed[k + '0'] == null) ed[k + '0'] = Math.round(d0[k] * 10) / 10; ed[k] = v; }
        applyEl(el, ed); S.touched.add(el); if (k === 'w' || k === 'h') { const a = rectOf(el), p = k === 'w' ? 'x' : 'y', q = k === 'w' ? 'dx' : 'dy'; ed[q] = (ed[q] || 0) + now[p] - a[p]; applyEl(el, ed); } schedule();
      };
      const done = () => { if (!before) return; const bf = before; before = null; prune(); applyAll(); if (bf.m !== JSON.stringify(S.model)) { S.undo.push({ name: { x: 'Move across', y: 'Move down', r: 'Corners' }[k] || 'Resize', st: bf }); S.redo = []; save(); } render(); };
      const reset = () => { live(d0[k]); done(); };
      const sl = dotSlider({ min: lo, max: hi, step: .5, value: now[k], def: d0[k], marks, grey: !(k === 'r' && S.opts.parts && cornerName(d0.r)), disabled: dis, label: lab + ' slider', live, done, reset }); words(now[k]);
      w.append(h('div', { class: 'kit-xr' }, h('span', { class: 'kit-xl' }, lab), sl, box, h('button', { type: 'button', class: 'kit-xz', 'aria-label': 'Reset ' + lab.toLowerCase(), style: changed ? '' : 'visibility:hidden', onclick: reset }, icon('undo'))), hint.textContent ? hint : '');
    });
    return w;
  }
  // Layers: anything worth naming, folded, and dragged to reorder within its own level
  const KEEP = 'button,a,h1,h2,h3,h4,p,ul,li,section,nav,header,footer,img,input,textarea,[data-name],[role],[class^="pk-"],.kit-copy';
  function kindOf(el) { const m = /^(Button|Link|Text box|Heading|Image|Icon|Chart text|Text|List|Row|Box|Shape)\b/.exec(el.getAttribute('data-name') ? '' : nameOf(el)), k = m ? m[1] : /^(button|a)$/i.test(el.tagName) ? 'Button' : /^h[1-6]$/i.test(el.tagName) ? 'Heading' : 'Box'; return { Link: 'Button', 'Text box': 'Button', Icon: 'Image', Shape: 'Image', 'Chart text': 'Text', Row: 'List' }[k] || k; }
  function nice(el) {
    const dn = el.getAttribute('data-name'); if (dn) return dn[0].toUpperCase() + dn.slice(1);
    const al = el.getAttribute('aria-label'); if (al && al.length < 44) return al;
    const line = (el.innerText || '').split('\n').map(t => t.trim()).find(Boolean); if (line) return line.length > 34 ? line.slice(0, 33) + '…' : line;
    return nameOf(el).replace(/^[A-Z][a-z ]+: /, '');
  }
  function kidsOf(el) { const out = []; (function walk(p) { for (const c of p.children) { if (!(c instanceof HTMLElement)) continue; const r = c.getBoundingClientRect(); if (!r.width && !r.height) continue; if (c.matches(KEEP)) out.push(c); else walk(c); } })(el); return out; }
  function layersUI(nums) {
    const ul = h('ul', { class: 'kit-out kit-lay' }), sel = liveSel(); let count = 0;
    const add = (el, depth, host) => {
      if (count++ > 400) return; const kids = kidsOf(el), k = keyOf(el), open = S.folds[k] != null ? S.folds[k] : depth < 1 || sel.some(s => s !== el && el.contains(s));
      const row = h('li', { class: sel.includes(el) ? 'cur' : '', style: `padding-left:${depth * 13}px` },
        kids.length ? h('button', { type: 'button', class: 'kit-fold' + (open ? ' open' : ''), 'aria-label': (open ? 'Fold ' : 'Open ') + nameOf(el), 'aria-expanded': String(open), onclick: () => { S.folds[k] = !open; const ks = Object.keys(S.folds); if (ks.length > 300) delete S.folds[ks[0]]; savePrefs(); render(); } }, '›') : h('span', { class: 'kit-fold' }),
        h('button', { type: 'button', class: 'kit-ln', onclick: () => { if (S.layMoved) return; S.sel = members(el); S.key = null; render(); } }, h('span', { class: 'kit-kind' }, icon('t' + kindOf(el))), h('span', { class: 'kit-lt' }, nice(el)), nums.has(el) ? h('span', { class: 'kit-pin' }, nums.get(el)) : ''));
      row.addEventListener('pointerenter', () => { if (S.hover !== el) { S.hover = el; drawOv(); } }); row.addEventListener('pointerleave', () => { if (S.hover === el) { S.hover = null; drawOv(); } });
      row.__el = el; host.append(row); if (S.wide) layerDrag(row, ul); if (open) kids.forEach(c => add(c, depth + 1, host));
    };
    [...S.root.children].forEach(c => { if (c.matches(KEEP)) add(c, 0, ul); else kidsOf(c).forEach(x => add(x, 0, ul)); });
    return h('div', { class: 'kit-sec' }, h('div', { class: 'kit-hint', style: 'margin-bottom:6px' }, !S.wide ? 'Tap a layer to pick it.' : 'Point at a layer to see it on the screen. Drag to reorder it inside its own group.'), ul);
  }
  function layerDrag(row, ul) {
    row.addEventListener('pointerdown', ev => {
      if (ev.button > 0 || ev.pointerType === 'touch' || ev.target.closest('.kit-fold.open,.kit-fold[aria-label]') || S.viewing >= 0 || S.original) return; const y0 = ev.clientY; let on = false, to = null, bad = false; S.layMoved = false;
      const line = h('div', { class: 'kit-drop' });
      const mv = e => {
        if (!on) { if (Math.abs(e.clientY - y0) < 5) return; on = true; row.classList.add('drag'); ul.append(line); document.body.style.userSelect = 'none'; }
        e.preventDefault(); const rows = [...ul.querySelectorAll('li')]; let hitRow = null, after = false;
        for (const r of rows) { const q = r.getBoundingClientRect(); if (e.clientY < q.top + q.height / 2) { hitRow = r; break; } hitRow = r; after = true; if (e.clientY < q.bottom) break; after = false; }
        const q = hitRow.getBoundingClientRect(); after = e.clientY > q.top + q.height / 2; bad = hitRow.__el.parentElement !== row.__el.parentElement; to = { el: hitRow.__el, after };
        line.classList.toggle('bad', bad); line.style.top = (after ? hitRow.offsetTop + hitRow.offsetHeight : hitRow.offsetTop) + 'px'; line.style.left = hitRow.style.paddingLeft;
      };
      const up = () => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); document.body.style.userSelect = ''; line.remove(); row.classList.remove('drag'); if (!on) return; S.layMoved = true; setTimeout(() => { S.layMoved = false; }, 50);
        S.err = ''; if (!to || to.el === row.__el) return render(); if (bad) { S.err = 'Layers only move inside their own group, so nothing gets merged'; return render(); } reorder(row.__el, to.el, to.after);
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  }
  function reorder(el, ref, after) {
    const p = el.parentElement, sibs = [...p.children].filter(x => !x.dataset.kitDup), name = nameOf(el), selK = keyOf(el); if (p === S.root) { S.err = 'Whole pages can’t be reordered here'; return render(); }
    if (sibs.some(x => x.__ki == null)) sibs.forEach((x, i) => { x.__ki = i; });
    const next = sibs.filter(x => x !== el); next.splice(next.indexOf(ref) + (after ? 1 : 0), 0, el); if (next.every((x, i) => x === sibs[i])) return render(); const at = next.filter(x => x.matches(KEEP)).indexOf(el) + 1;
    commit('Reorder', () => { const e = E(p); e.order = next.map(x => x.__ki); e.moved = [e.moved, `move ${name} to position ${at}`].filter(Boolean).join('; then '); }); S.sel = [elOf(selK) || el]; S.status = `${name} is now number ${at} in ${nameOf(p)}`; render();
  }
  function fold(key, title, open, body, sum) { const is = S.secs[key] != null ? S.secs[key] : open; return h('details', { class: 'kit-fs', open: is, ontoggle: e => { if (S.secs[key] == null ? e.target.open !== open : e.target.open !== S.secs[key]) { S.secs[key] = e.target.open; savePrefs(); } } }, h('summary', null, h('span', null, title), sum ? h('small', { class: sum[1] || '' }, sum[0]) : ''), ...[].concat(body)); }
  // A note is kept however its box is left: a click on a tab, another part or the page list no longer loses the click or the words
  function keepNote() { const d = S.draft; S.draft = null; if (!d || d.v === ((peek(d.el) || {}).note || '')) return false; if (S.viewing >= 0) { S.err = RO; return true; } if (S.original) { S.err = 'Turn off Show original to make changes'; return true; } const before = snapM(); E(d.el).note = d.v; prune(); S.undo.push({ name: 'Note', st: before }); S.redo = []; save(); return true; }
  function renderInsp() {
    const I = S.el.insp, act = document.activeElement, keep = act && I.contains(act) && act.dataset && act.dataset.kf && S.inspFor === liveSel()[0] ? { kf: act.dataset.kf, v: act.value, a: act.selectionStart, b: act.selectionEnd } : null;
    I.textContent = ''; S.inspFor = liveSel()[0]; // what's being typed belongs to this part, never to the next one picked
    if (!S.inspect) return;
    I.classList.remove('shut'); I.classList.toggle('full', !S.wide && !!S.inspFull); I.classList.toggle('typing', !S.wide && !!S.typing); document.body.classList.toggle('kit-norul', !S.rulOn);
    if (!S.wide) { const g = h('button', { type: 'button', class: 'kit-grab', 'aria-label': S.inspFull ? 'Show less' : 'Show more' }), big = v => { S.inspFull = v; render(); }; sheetDrag(g, I, up => { if (up) big(true); else if (S.inspFull) big(false); else if (liveSel().length) deselect(); }, () => big(!S.inspFull)); I.append(g); }
    const top = (stack, word, fn, ic) => h('button', { type: 'button', class: 'kit-bb', disabled: !stack.length, 'aria-label': word, onclick: fn, 'data-tip': `${stack.length ? word + ' ' + stack[stack.length - 1].name.toLowerCase() : word}||${word === 'Undo' ? '⌘Z' : '⇧⌘Z'}` }, icon(ic));
    const ng = S.userGuides.length;
    I.append(h('div', { class: 'kit-ih kit-top' }, top(S.undo, 'Undo', undo, 'undo'), top(S.redo, 'Redo', redo, 'redo'), !S.wide ? [h('button', { type: 'button', class: 'kit-bb w kit-gt' + (S.rulOn ? ' on' : ''), 'aria-pressed': String(!!S.rulOn), onclick: () => { S.rulOn = !S.rulOn; savePrefs(); render(); } }, 'Rulers'), h('button', { type: 'button', class: 'kit-bb w kit-done', onclick: () => setInspect(false) }, 'Done')] : h('button', { type: 'button', class: 'kit-ib kit-gt' + (S.guidesOn ? ' on' : ''), 'aria-pressed': String(S.guidesOn), onclick: toggleGuides, 'data-tip': (S.guidesOn ? 'Hide guides' : 'Show guides') + '|Hidden guides are kept, not cleared|⌘;' }, S.guidesOn ? `Guides${ng ? ' · ' + ng : ''}` : `Hidden${ng ? ' · ' + ng : ''}`)));
    const nCh = changeList().length;
    I.append(h('div', { class: 'kit-tabs', role: 'tablist' }, [['props', 'Properties'], ['layers', 'Layers'], ['changes', nCh ? `Changes · ${nCh}` : 'Changes']].map(([v, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(S.tab === v), class: S.tab === v ? 'on' : '', onclick: () => { S.tab = v; savePrefs(); render(); } }, l))));
    if (S.viewing >= 0) I.append(h('div', { class: 'kit-ver' }, h('div', null, 'Viewing ', h('b', null, `“${S.versions[S.viewing].name}”`), ' · read-only'), h('div', { class: 'kit-ih', style: 'margin-top:6px' },
      h('button', { type: 'button', class: 'kit-ib pri', onclick: makeDraft, 'data-tip': 'Make this the draft|Copies this version into the draft. Undo puts the old draft back|' }, 'Make this the draft'),
      h('button', { type: 'button', class: 'kit-ib', onclick: () => setViewing(-1), 'data-tip': 'Back to draft|Carry on editing where you left off|' }, 'Back to draft'))));
    const sel = liveSel(), us = units();
    const secSel = h('div', { class: 'kit-sec' });
    if (!sel.length) secSel.append(h('div', { class: 'kit-hint', style: S.wide ? null : 'padding:4px 0 10px' }, S.wide ? 'Tap any part of the screen to look at it, change it or leave a note.' : 'Tap any part to pick it. Drag to scroll. Touch and hold a picked part to move it, or its edge to resize it.'));
    else {
      const el = sel[0];
      if (sel.length === 1) {
        const crumbs = []; let e = el;
        while (e && e !== S.root) { if (e === el || e.hasAttribute('data-name')) crumbs.unshift(e); e = e.parentElement; }
        const cr = h('div', { class: 'kit-crumbs' });
        crumbs.slice(-3).forEach((c, i) => { if (c === el) return; if (cr.firstChild) cr.append(h('span', null, '›')); cr.append(h('button', { type: 'button', onclick: () => { S.sel = [c]; S.key = null; render(); }, onpointerenter: () => { S.hover = c; drawOv(); }, onpointerleave: () => { S.hover = null; drawOv(); } }, nice(c))); });
        secSel.append(cr);
      }
      const title = us.length === 1 ? (us[0].length > 1 ? `Group of ${us[0].length}` : nice(el)) : `${us.length} picked`;
      const pk = us.length === 1 && partOf(el);
      secSel.append(h('div', { class: 'kit-name' }, us.length === 1 ? h('span', { class: 'kit-kind' }, icon('t' + kindOf(el))) : '', title, pk ? h('span', { class: 'kit-part' }, `Kit part · ${pk[0]} (${pk[1]})`) : '', S.key && us.length > 1 ? h('span', { class: 'kit-hint' }, ` · key object: ${nameOf(S.key)}`) : ''));
      const nLocked = sel.filter(isLocked).length;
      if (nLocked) secSel.append(h('div', { class: 'kit-hint', style: 'margin:-4px 0 8px' }, (sel.length === 1 ? 'Locked' : `${nLocked} of ${sel.length} locked`) + ' · double-click to unlock'));
      const b = bounds(sel), single = sel.length === 1, noteBox = () => h('textarea', { class: 'kit-note', 'data-kf': 'note', placeholder: 'Leave a note, like “make this bolder”', 'aria-label': 'Note for ' + nameOf(el), oninput: ev => { S.draft = { el, v: ev.target.value.slice(0, 500) }; }, enterkeyhint: S.wide ? null : 'done', rows: S.wide ? null : '1', onfocus: () => { if (!S.wide && !S.typing) { S.typing = true; S.el.insp.classList.add('typing'); clearCard(); } }, onblur: () => { if (S.typing) { S.typing = false; S.el.insp.classList.remove('typing'); window.scrollTo(0, 0); setTimeout(render, 0); } }, onkeydown: ev => { if (!S.wide && ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.target.blur(); } }, onchange: () => { if (keepNote()) render(); } }, (peek(el) || {}).note || '');
      if (single) secSel.append(noteBox());
      if (single && el instanceof HTMLElement) { const ed = peek(el) || {}, nT = ['dx', 'dy', 'w', 'h', 'r'].filter(k => ed[k]).length; secSel.append(fold('tx', 'Position and size', true, transformUI(el, b), nT ? [`${nT} changed`, 'acc'] : null)); } else {
      const field = (k, lab, v) => h('label', null, lab, h('input', { type: 'text', inputmode: 'decimal', 'data-kf': k, value: fmt(v), 'aria-label': lab, onchange: ev => applyField(k, ev.target.value), onkeydown: ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } } }));
      const fields = h('div', { class: 'kit-fields' }, field('x', 'Left', b.x), field('y', 'Top', b.y));
      if (single) fields.append(field('w', 'Width', b.w), field('h', 'Height', b.h), field('r', 'Corners', radiusOf(el)));
      secSel.append(fields); }
      const pe = single ? peek(el) : null;
      const moved = sel.reduce((a, s) => { const e = peek(s); return a || (e && (e.dx || e.dy)); }, false);
      if (us.length === 1 && single && (peek(el) || {}).dup) { const e = peek(el), se = S.model.edits[e.dup.of] || {}, ox = (e.dx || 0) - (se.dx || 0), oy = (e.dy || 0) - (se.dy || 0), mv = []; if (ox) mv.push((ox > 0 ? 'right ' : 'left ') + fmt(Math.abs(ox))); if (oy) mv.push((oy > 0 ? 'down ' : 'up ') + fmt(Math.abs(oy))); secSel.append(h('div', { class: 'kit-hint', style: 'margin-top:6px;color:var(--k-acc)' }, `A copy of ${e.dup.ofName}` + (mv.length ? `, ${mv.join(', ')} from it` : ', on top of it') + '. Delete removes it.')); }
      else if (moved && us.length === 1) { const e = peek(el) || {}; const mv = []; if (e.dx) mv.push((e.dx > 0 ? 'right ' : 'left ') + fmt(Math.abs(e.dx))); if (e.dy) mv.push((e.dy > 0 ? 'down ' : 'up ') + fmt(Math.abs(e.dy))); if (mv.length) secSel.append(h('div', { class: 'kit-hint', style: 'margin-top:6px;color:var(--k-acc)' }, 'Moved ' + mv.join(', '))); }
      if (single) {
        const inf = info(el), rows = h('div', { style: 'margin-top:8px' });
        rows.append(h('div', { class: 'kit-boxd', 'aria-label': 'Box sizes' }, 'margin ' + inf.box.m, h('div', { class: 'p' }, 'padding ' + inf.box.p, h('div', { class: 'c' }, `${fmt(b.w)} × ${fmt(b.h)}`))));
        const row = (k, ...v) => h('div', { class: 'kit-row' }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, ...v));
        const tick = ok => h('span', { class: ok ? 'kit-ok' : 'kit-bad', 'aria-label': ok ? 'passes' : 'check this' }, ok ? ' ✓' : ' ✕');
        const sw = c => h('span', { style: `display:inline-block;width:11px;height:11px;border-radius:3px;vertical-align:-1px;margin-right:5px;border:1px solid var(--k-line);background:${c}` });
        if (inf.text) rows.append(row('Text', inf.text.label, tick(inf.text.ok), inf.text.ok ? '' : h('span', { class: 'kit-hint' }, " not on Apple's scale")));
        if (inf.color) rows.append(row('Colour', sw(inf.color.swatch), inf.color.tok));
        const ct = inf.color && contrastOf(el); if (ct) rows.append(ct.blind ? row('Contrast', h('span', { class: 'kit-hint' }, 'Over a picture, so check it by eye')) : row('Contrast', `${ct.ratio.toFixed(1)}:1`, tick(ct.ok), ct.ok ? '' : h('span', { class: 'kit-hint' }, ` needs ${ct.need}:1`), ct.n > 1 && !ct.ok ? h('span', { class: 'kit-hint' }, ` on “${ct.words}”`) : ''));
        if (inf.bg) rows.append(row('Fill', sw(inf.bg.swatch), inf.bg.tok));
        if (pk && window.Parts) { let d = []; try { d = Parts.differences({ root: el }).filter(x => x.kind === 'element').slice(0, 2); } catch (e) { } rows.append(row('Motion', d.length ? 'Own · ' + d.map(x => `${x.name} ${x.app}`).join(', ') : 'Kit')); }
        if (inf.vo) rows.append(row('VoiceOver', inf.vo, h('span', { class: 'kit-hint' }, ' (roughly)')));
        if (inf.tap) rows.append(row('Tap area', inf.tap.label, tick(inf.tap.ok), inf.tap.ok ? '' : h('span', { class: 'kit-hint' }, ' under 44')));
        const bd = rows.querySelector('.kit-boxd'); bd.remove(); bd.addEventListener('pointerenter', () => { S.box = true; drawOv(); }); bd.addEventListener('pointerleave', () => { S.box = false; drawOv(); });
          const bad = rows.querySelectorAll('.kit-bad').length, any = rows.querySelector('.kit-ok,.kit-bad');
          secSel.append(fold('checks', 'Checks', true, rows, any ? (bad ? [`${bad} to look at`, 'bad'] : ['All fine', 'ok']) : null), fold('space', 'Spacing', false, [bd, h('div', { class: 'kit-hint' }, S.wide ? 'Hold ⌥ to see it on the screen.' : 'Touch and hold this to see it on the screen.')]));
      }
    }
    if (S.tab === 'props') I.append(secSel);
    if (S.tab === 'props' && !sel.length) I.append(S.wide ? docSection() : h('div', { class: 'kit-rgs' }, docSection()));

    const ar = h('div');
    const ADESC = { l: 'left edge', c: 'centre, side to side', r: 'right edge', t: 'top', m: 'middle, top to bottom', b: 'bottom' };
    const tgtWord = { key: 'the key object', selection: 'the outer edge of everything picked', parent: 'the parent', screen: 'the screen margins' }[S.alignTo];
    const abtn = k => h('button', { type: 'button', class: 'kit-ic', 'aria-label': AN[k], 'data-tip': `${AN[k]}|Lines up with ${tgtWord}'s ${ADESC[k]}|`, onclick: () => align(k) }, icon(k));
    ar.append(h('div', { class: 'kit-ih' }, ['l', 'c', 'r', 't', 'm', 'b'].map(abtn)));
    ar.append(h('div', { class: 'kit-ih', style: 'margin-top:6px' },
      h('button', { type: 'button', class: 'kit-ic', 'aria-label': 'Space out across', 'data-tip': 'Space out across|Even gaps side to side, or the gap you type|', onclick: () => distribute('x') }, icon('dx')),
      h('button', { type: 'button', class: 'kit-ic', 'aria-label': 'Space out down', 'data-tip': 'Space out down|Even gaps top to bottom, or the gap you type|', onclick: () => distribute('y') }, icon('dy')),
      h('label', { class: 'kit-gap' }, 'Gap', h('input', { type: 'text', inputmode: 'decimal', placeholder: 'even', 'data-kf': 'gap', value: S.gapVal || '', oninput: ev => { S.gapVal = ev.target.value; S.err = ''; } }))));
    ar.append(h('div', { class: 'kit-gl' }, 'Line up with'));
    ar.append(h('div', { class: 'kit-seg', role: 'group', 'aria-label': 'Line up with' }, [['key', 'Key object'], ['selection', 'Selection'], ['parent', 'Parent'], ['screen', 'Screen']].map(([v, l]) => h('button', { type: 'button', class: S.alignTo === v ? 'on' : '', 'aria-pressed': String(S.alignTo === v), onclick: () => { S.alignTo = v; S.err = ''; render(); } }, l))));
    const oneGroup = us.length === 1 && us[0].length > 1;
    ar.append(h('div', { class: 'kit-ih', style: 'margin-top:8px' },
      h('button', { type: 'button', class: 'kit-ib' + (S.lastTx ? '' : ' no'), onclick: transformAgain, 'data-tip': S.lastTx ? `Repeat|${S.lastTx.dup ? 'Makes another copy' : 'Moves the picked parts again'}, ${txWords(S.lastTx)}|⌘D` : 'Repeat|Repeats your last move or copy. Move something, or Option-drag a copy, first|⌘D' }, S.lastTx ? `Repeat ${S.lastTx.dup ? 'copy' : 'move'}` : 'Repeat')));
    ar.append(h('div', { class: 'kit-ih', style: 'margin-top:8px' },
      h('button', { type: 'button', class: 'kit-ib' + (S.multi ? ' on' : ''), 'aria-pressed': String(S.multi), onclick: () => { S.multi = !S.multi; render(); }, 'data-tip': 'Select several|Taps add or remove boxes instead of starting again. The first one is the key object|Shift-click' }, 'Select several'),
      h('button', { type: 'button', class: 'kit-ib', onclick: () => oneGroup ? ungroup() : group(), 'data-tip': oneGroup ? 'Ungroup|The boxes move on their own again|⇧⌘G' : 'Group|Picked boxes move and line up as one|⌘G' }, oneGroup ? 'Ungroup' : 'Group'),
      (() => { const allL = sel.length && sel.every(isLocked); return h('button', { type: 'button', class: 'kit-ib', onclick: toggleLock, 'data-tip': allL ? 'Unlock|Lets the picked boxes move again. Double-clicking a locked box does the same|⇧⌘L' : "Lock|Picked boxes can't be moved, nudged or aligned. Double-click one to unlock it|⇧⌘L" }, allL ? 'Unlock' : 'Lock'); })()));
    if (S.tab === 'props' && sel.length) I.append(h('div', { class: 'kit-sec flat' }, fold(us.length > 1 ? 'arrMany' : 'arr', 'Arrange', us.length > 1, ar)));

    const list = changeList(), ch = h('div', { class: 'kit-sec' });
    ch.append(h('div', { class: 'kit-ih' },
      h('button', { type: 'button', class: 'kit-ib pri', onclick: copyChanges, 'data-tip': 'Copy changes|A numbered list to paste into the chat, so every change is made in one go|' }, S.copied === true ? 'Copied' : 'Copy changes'),
      h('button', { type: 'button', class: 'kit-ib' + (S.original ? ' on' : ''), 'aria-pressed': String(S.original), onclick: () => { S.original = !S.original; applyAll(); render(); }, 'data-tip': 'Show original|Before and after: hides your changes until you turn it off|' }, 'Show original'),
      S.viewing < 0 ? h('button', { type: 'button', class: 'kit-ib', onclick: () => { S.saving = true; S.err = ''; render(); const i = S.el.insp.querySelector('[data-kf="vname"]'); i && i.focus(); }, 'data-tip': 'Save as version|Keeps this set of changes under a name, so you can flick back to it|' }, 'Save as version') : '',
      S.viewing < 0 ? h('button', { type: 'button', class: 'kit-ib', onclick: () => { if (!Object.keys(S.model.edits).length) { S.status = 'No changes yet'; return render(); } commit('Clear changes', () => { S.model.edits = {}; }); }, 'data-tip': 'Clear|Removes every change from the draft. Undo brings them back|' }, 'Clear') : ''));
    {
      const txt = changesText().split('\n'), rowsC = h('div', { class: 'kit-cl' }); let k = -1; const say = []; txt.forEach(l => { const m = /^(\d+)\. (.*)$/.exec(l); if (m) say[k = +m[1] - 1] = m[2]; else if (k >= 0 && /^   /.test(l)) say[k] += ' · ' + l.trim(); });
      list.forEach((c, i) => { const pg = homeOf(c.k), body = (say[i] || '').replace(pg ? pg + ' › ' : '', '').replace(c.e.name, '').replace(/^( ·|:) ?/, ''); rowsC.append(h('button', { type: 'button', onclick: () => { const go = () => { const e = elOf(c.k); if (e) { S.sel = [e]; e.scrollIntoView({ block: 'nearest' }); } render(); }; if (pg && pg !== pageNow()) { const x = pageList().findIndex(p => p.id === pg); if (x >= 0) { goPage(x); setTimeout(go, 500); return; } } go(); } }, h('span', { class: 'kit-pin' }, i + 1), h('span', null, h('b', null, c.e.name.replace(/^[A-Z][a-z ]+: /, '')), h('small', null, body), pg ? h('small', { class: 'kit-cp' }, (pageList().find(p => p.id === pg) || {}).name || pg) : ''))); });
      const btns = ch.querySelector('.kit-ih'); 
      if (!list.length) { btns.remove(); ch.append(h('div', { class: 'kit-empty' }, h('b', null, 'No changes yet'), h('span', null, 'Move something, resize it or leave a note. Each change is listed here, ready to copy into the chat.'))); } else ch.insertBefore(rowsC, btns);
    }
    if (S.saving && S.viewing < 0) {
      const inp = h('input', { type: 'text', 'data-kf': 'vname', placeholder: 'Name it, like Tighter rows', 'aria-label': 'Version name', maxlength: '24', onkeydown: ev => { if (ev.key === 'Enter') { ev.preventDefault(); saveVersion(ev.target.value); } if (ev.key === 'Escape') { S.saving = false; render(); } }, oninput: () => { if (S.err) { S.err = ''; const m = S.el.insp.querySelector('.kit-msg'); if (m) m.textContent = ''; } } });
      ch.append(h('div', { class: 'kit-vform' }, inp, h('button', { type: 'button', class: 'kit-ib pri', onclick: () => saveVersion(inp.value) }, 'Save'), h('button', { type: 'button', class: 'kit-ib', onclick: () => { S.saving = false; render(); } }, 'Cancel')));
    }
    if (S.versions.length) ch.append(h('div', { class: 'kit-hint', style: 'margin-top:6px' }, `${S.versions.length} saved ${S.versions.length > 1 ? 'versions' : 'version'}. Flick between them under Version in the controls.`));
    if (S.original) ch.append(h('div', { class: 'kit-hint', style: 'margin-top:6px' }, 'Showing the original. Your changes are kept; turn this off to see them again.'));
    if (S.showText) {
      const t = changesText();
      if (t) {
        const ta = h('textarea', { class: 'kit-txtout', readonly: true, 'aria-label': 'Changes to paste into the chat', onfocus: ev => ev.target.select() }, t);
        ch.append(ta);
        ch.append(h('div', { class: 'kit-hint' }, S.copied === false ? 'Copying is blocked here. Tap the box, select all, then copy.' : 'Paste this into the chat.'));
      }
    }
    if (S.tab === 'changes') I.append(ch);

    if (S.tab === 'layers') { const nums = new Map(); list.forEach((c, i) => c.el && nums.set(c.el, i + 1)); I.append(layersUI(nums)); }
    I.append(h('div', { class: 'kit-msg ' + (S.err ? 'err' : 'st'), role: 'status', 'aria-live': 'polite' }, S.err || S.status));
    if (S.tab === 'props' && !sel.length && S.wide) I.append(fold('keys', 'Shortcuts', false, h('div', { class: 'kit-pk' }, [['Pick the smallest part', '⌘ click'], ['Pick more than one', '⇧ click'], ['Write a note', 'N'], ['Show spacing', 'hold ⌥'], ['Nudge by 1, or 10', '←  ⇧←'], ['Drag a copy', '⌥ drag'], ['Drag without snapping', '⌘ drag'], ['Repeat the last move', '⌘D'], ['Group', '⌘G'], ['Lock', '⇧⌘L'], ['Hide guides', '⌘;'], ['Deselect', 'Esc']].flatMap(([a, b]) => [h('span', null, a), h('kbd', null, b)]))));
    if (!S.wide) { const bad = I.querySelector('.kit-fs>summary .bad'), go = (t, k) => () => { S.tab = t; S.inspFull = true; if (k) S.secs[k] = true; render(); if (k) { const f = [...S.el.insp.querySelectorAll('.kit-fs')].find(x => x.textContent.startsWith(k === 'checks' ? 'Checks' : 'Position')); if (f) S.el.insp.scrollTop = f.offsetTop - 116; } }, chip = (l, fn, c) => h('button', { type: 'button', class: c || '', onclick: fn }, l);
      I.append(h('div', { class: 'kit-chips' }, S.tab === 'props' && sel.length === 1 ? [bad ? chip('Checks · ' + bad.textContent, go('props', 'checks'), 'bad') : '', chip('Position and size', go('props', 'tx'))] : '', sel.length ? chip('Pick several', () => { S.multi = !S.multi; render(); }, S.multi ? 'on' : '') : '', sel.length > 1 ? chip('Arrange', go('props')) : '', chip(nCh ? `Changes · ${nCh}` : 'Changes', go('changes')), chip('Layers', go('layers'))));
      const lv = I.querySelector('.kit-lay li.cur'); if (S.tab === 'layers' && lv && S.inspFull) lv.scrollIntoView({ block: 'nearest' }); requestAnimationFrame(clearCard); }
    if (keep) { const n = I.querySelector(`[data-kf="${keep.kf}"]`); if (n) { n.value = keep.v; n.focus({ preventScroll: true }); try { n.setSelectionRange(keep.a, keep.b); } catch (e) { } } }
  }

  /* ---------- versions and locking ---------- */
  function setViewing(i) {
    if (i === S.viewing || i >= S.versions.length) return;
    if (S.viewing < 0 && i >= 0) S.draftModel = S.model;
    S.model = i >= 0 ? JSON.parse(JSON.stringify(S.versions[i].model)) : S.draftModel;
    if (i < 0) S.draftModel = null;
    S.viewing = i; S.sel = []; S.key = null; S.err = ''; S.saving = false; S.showText = false; S.copied = null;
    S.status = i >= 0 ? `Viewing “${S.versions[i].name}”. It can't be changed.` : '';
    tween(applyAll); renderPanel(); render(); fire();
    if (i < 0) pushSoon();
  }
  function saveVersion(name) {
    S.err = ''; const n = String(name || '').trim();
    if (S.viewing >= 0) { S.err = 'Go back to Draft to save a version'; return render(); }
    if (!n) { S.err = 'Give the version a name first'; return render(); }
    if (S.versions.some(v => v.name.toLowerCase() === n.toLowerCase())) { S.err = 'There is already a version with that name'; return render(); }
    if (S.versions.length >= 30) { S.err = 'That’s 30 versions, the most the kit keeps'; return render(); }
    S.versions.push({ name: n.slice(0, 24), model: JSON.parse(JSON.stringify(S.model)) });
    saveVersions(); S.saving = false; S.status = `Saved “${n.slice(0, 24)}”. Keep editing the draft, or pick it under Version to look back.`;
    renderPanel(); render(); fire(); return true;
  }
  function makeDraft() {
    if (S.viewing < 0) return; const v = S.versions[S.viewing];
    setViewing(-1);
    tween(() => commit('Restore version', () => { S.model.edits = JSON.parse(JSON.stringify(v.model.edits)); }));
    S.status = `The draft now matches “${v.name}”. Undo puts it back.`; render();
  }
  function toggleLock() {
    S.err = ''; S.status = ''; if (!needSel()) return;
    const sel = liveSel(), all = sel.every(isLocked);
    commit(all ? 'Unlock' : 'Lock', () => sel.forEach(el => { if (all) { const e = peek(el); if (e) delete e.lock; } else E(el).lock = true; }));
    S.status = all ? 'Unlocked' : 'Locked. You can still pick and inspect it, but not move it.'; render();
  }
  function unlockByDouble(t) {
    if (S.viewing >= 0) { S.err = RO; return; }
    const mem = members(t);
    commit('Unlock', () => mem.forEach(m => { const e = peek(m); if (e) delete e.lock; }));
    S.status = 'Unlocked ' + nameOf(t);
  }

  /* ---------- hover tips (mouse and trackpad only) ---------- */
  const TIP = { el: null, timer: 0, warm: 0, cur: null };
  function tipEl() { if (!TIP.el) { TIP.el = h('div', { class: 'kit-tip', role: 'tooltip' }); document.body.append(TIP.el); } return TIP.el; }
  function tipShow(target, parts, rect) {
    const el = tipEl(); el.textContent = '';
    el.append(h('b', null, parts[0]));
    if (parts[2]) el.append(h('span', { class: 'kit-tip-k' }, parts[2]));
    if (parts[1]) el.append(h('span', { class: 'kit-tip-d' }, parts[1]));
    el.style.left = '0px'; el.style.top = '0px'; el.classList.add('on');
    const tw = el.offsetWidth, th = el.offsetHeight;
    let x = rect.left + rect.width / 2 - tw / 2; x = Math.max(6, Math.min(x, window.innerWidth - tw - 6));
    let y = rect.bottom + 6; if (y + th > window.innerHeight - 6) y = Math.max(6, rect.top - th - 6);
    el.style.left = x + 'px'; el.style.top = y + 'px'; TIP.cur = target;
  }
  function tipSchedule(target, parts, rect) {
    clearTimeout(TIP.timer);
    const warm = TIP.cur || Date.now() < TIP.warm;
    TIP.timer = setTimeout(() => { if (target.isConnected && (target.matches(':hover') || target === S.hover || (S.root.contains(target) && S.el.layer.matches(':hover')))) tipShow(target, parts(), rect()); }, warm ? 0 : 600);
  }
  function tipHide(hard) { clearTimeout(TIP.timer); if (TIP.el) TIP.el.classList.remove('on'); if (TIP.cur && !hard) TIP.warm = Date.now() + 1200; if (hard) TIP.warm = 0; TIP.cur = null; }
  function bindTips() {
    document.addEventListener('pointerover', ev => {
      if (ev.pointerType !== 'mouse') return;
      const t = ev.target.closest && ev.target.closest('[data-tip]');
      if (!t || t === TIP.cur) return;
      tipSchedule(t, () => t.getAttribute('data-tip').split('|'), () => t.getBoundingClientRect());
    });
    document.addEventListener('pointerout', ev => {
      const t = ev.target.closest && ev.target.closest('[data-tip]');
      if (t && !(ev.relatedTarget && t.contains(ev.relatedTarget))) tipHide(false);
    });
    document.addEventListener('pointerdown', () => tipHide(true), true);
    document.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse' || !TIP.cur) return; const c = TIP.cur; const over = S.root.contains(c) ? S.hover === c || (S.skel && S.el.layer.matches(':hover') && pick(hit(ev.clientX, ev.clientY), false) === c) : (c.isConnected && c.matches(':hover')); if (!over) tipHide(false); }, { passive: true });
    window.addEventListener('scroll', () => tipHide(true), true);
  }
  function boxTip(el) {
    if (!el) return tipHide(false);
    tipSchedule(el, () => {
      const r = rectOf(el), bits = [`${fmt(r.w)} × ${fmt(r.h)}`];
      const multi = units().length > 1;
      if (multi && S.key && members(S.key).includes(el)) bits.push('key object: the others line up to this');
      else if (multi && liveSel().includes(el)) bits.push('will move when you align');
      if (isLocked(el)) bits.push('locked, double-click to unlock');
      const e = peek(el); if (e && e.note) bits.push('note: ' + e.note.slice(0, 40));
      return [nameOf(el), bits.join(' · '), ''];
    }, () => el.getBoundingClientRect());
  }

  function deselect() { if (!liveSel().length && !S.hover) return; S.sel = []; S.key = null; S.hover = null; S.err = ''; S.status = ''; tipHide(true); render(); }
  function bindOutside() {
    // A click on the empty background or the phone's bezel clears the selection; the bar, page list and inspector keep it.
    document.addEventListener('pointerdown', ev => {
      if (!S.inspect || ev.button > 0) return;
      const t = ev.target;
      if (!t || !t.closest || S.el.screen.contains(t)) return;
      if (t.closest('.kit-panel, .kit-insp, .kit-bar, .kit-tip, .kit-rz')) return;
      if (t.closest('.kit-stage') || t === document.body || t === document.documentElement) deselect();
    });
  }

  /* ---------- keyboard ---------- */
  function bindKeys() {
    document.addEventListener('keydown', ev => {
      const tg = ev.target, typing = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable);
      const mod = ev.metaKey || ev.ctrlKey, k = (ev.key || '').toLowerCase();
      if (mod && k === 'k' && S.wide && S.opts.pages.length) { ev.preventDefault(); return findPage(); }
      if (!typing && !mod && k === '\\' && S.wide) { ev.preventDefault(); return setClean(!S.clean); }
      if (!typing && ev.key === 'Escape' && (S.clean || S.popOpen)) { ev.preventDefault(); if (S.popOpen) { S.popOpen = false; return renderBar(); } return setClean(false); }
      if (!typing && !mod && !ev.altKey && k === 'p' && S.wide) { ev.preventDefault(); return setOpen(!S.open); }
      if (!typing && !mod && !ev.altKey && k === 'n' && S.inspect && liveSel().length === 1) { const t = S.el.insp.querySelector('.kit-note'); if (t) { ev.preventDefault(); return t.focus(); } }
      if (!typing && !mod && !ev.altKey && k === 'i') { ev.preventDefault(); return setInspect(!S.inspect); }
      if (!typing && !mod && !ev.altKey && (k === '[' || k === ']') && S.opts.pages.length) { ev.preventDefault(); return stepPage(k === '[' ? -1 : 1); }
      if (!typing && !mod && !ev.altKey && k === 'f' && S.flip) { ev.preventDefault(); return flip(); }
      if (!S.inspect) return;
      if (mod && k === ';') { ev.preventDefault(); return toggleGuides(); }
      if (mod && k === 'u') { ev.preventDefault(); S.snap = !S.snap; S.status = 'Smart snapping ' + (S.snap ? 'on' : 'off'); return render(); }
      if (mod && k === 'z' && !typing) { ev.preventDefault(); return ev.shiftKey ? redo() : undo(); }
      if (typing) return;
      if (mod && ev.shiftKey && k === 'l') { ev.preventDefault(); return toggleLock(); }
      if (mod && !ev.shiftKey && k === 'd') { ev.preventDefault(); return transformAgain(); }
      if (mod && k === 'g') { ev.preventDefault(); return ev.shiftKey ? ungroup() : group(); }
      if (ev.key === 'Escape' || (mod && ev.shiftKey && k === 'a')) { ev.preventDefault(); return deselect(); }
      if ((ev.key === 'Backspace' || ev.key === 'Delete') && liveSel().length) { ev.preventDefault(); return removeCopies(); }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
      if (!d || !liveSel().length) return;
      ev.preventDefault(); const n = ev.shiftKey ? 10 : 1; nudge(d[0] * n, d[1] * n);
    });
  }

  /* ---------- start ---------- */
  function start(opts) {
    S.opts = Object.assign({ app: '', id: location.pathname + location.search, root: '#app', controls: [], mac: false, gaps: [16], margin: 16, title: '', parts: false, partSettings: null, screen: '', version: '', real: null, store: true, look: 'auto', inspect: null, pages: [], page: null, tune: [] }, opts || {}); S.tune = {};
    if (S.opts.pages.length && !S.opts.pages[0].pages) S.opts.pages = [{ name: 'Pages', pages: S.opts.pages }];
    const root = typeof S.opts.root === 'string' ? document.querySelector(S.opts.root) : S.opts.root;
    if (!root) throw new Error('Kit: root not found');
    S.root = root; S.lsKey = 'kit:' + S.opts.id;
    S.opts.controls.forEach(c => { S.custom[c.name] = c.value || 0; });
    document.body.classList.add('kit');
    const el = S.el;
    el.panel = h('div', { class: 'kit-panel', role: 'region', 'aria-label': 'Prototype controls' });
    el.rt = sv('svg', { class: 'kit-ruler', 'aria-hidden': 'true' }); el.rl = sv('svg', { class: 'kit-ruler', 'aria-hidden': 'true' });
    el.screen = h('div', { class: 'kit-screen is-iphone' });
    el.layer = h('div', { class: 'kit-layer', 'aria-hidden': 'true' });
    el.ov = sv('svg', { class: 'kit-ov', 'aria-hidden': 'true' });
    el.realImg = h('img', { class: 'kit-real', alt: '', 'aria-hidden': 'true', draggable: 'false' });
    el.realSide = h('div', { class: 'kit-real-side', 'aria-label': 'The real app' }, h('div', null, h('img', { alt: 'The real app, from the Atlas', draggable: 'false' })), h('span', null, 'Real app'));
    el.device = h('div', { class: 'kit-device' }, el.screen);
    el.box = h('div', { class: 'kit-box' }, el.device, el.realSide);
    el.hud = h('div', { class: 'kit-hud', role: 'status' }); el.box.append(el.hud); bindResize();
    el.insp = h('aside', { class: 'kit-insp', 'aria-label': 'Inspector' });
    root.classList.add('kit-root');
    el.screen.append(root, el.realImg, el.ov, el.layer);
    const canvas = el.canvas = h('div', { class: 'kit-canvas' }, el.rt, el.rl, el.box);
    el.bar = h('div', { class: 'kit-bar', role: 'toolbar', 'aria-label': 'Prototype controls, not part of the app' });
    el.back = h('button', { type: 'button', class: 'kit-back', onclick: () => setClean(false) }, h('span', null, 'Show the controls '), h('kbd', null, '\\'));
    document.body.append(h('div', { class: 'kit-stage' }, el.bar, el.panel, canvas, el.insp), el.back); S.wide = isWide(); document.body.classList.toggle('kit-wide', S.wide);
    document.addEventListener('pointerdown', e => { if (S.popOpen && !e.target.closest('.kit-pw')) { S.popOpen = false; renderBar(); } }, true);
    document.addEventListener('pointerdown', e => { if (S.draft && !e.target.closest('.kit-note') && keepNote()) window.addEventListener('pointerup', () => setTimeout(render, 30), { once: true, capture: true }); }, true);
    const alt = v => { if (S.inspect && S.box !== v) { S.box = v; drawOv(); } }; document.addEventListener('keydown', e => { if (e.key === 'Alt') alt(true); }); document.addEventListener('keyup', e => { if (e.key === 'Alt') alt(false); }); window.addEventListener('blur', () => alt(false));
    S.open = isWide() && !!(S.opts.pages.length || S.opts.controls.length || S.opts.tune.length || S.opts.parts); document.body.classList.add('kit-neat');
    try { const g = JSON.parse((store && store.getItem('kit:' + S.opts.id + ':guides')) || '[]'); if (Array.isArray(g)) S.userGuides = g.filter(x => x && (x.a === 'x' || x.a === 'y') && Number.isFinite(x.v)).slice(0, 40); } catch (e) { }
    load(); try { SYNC.t = +((store && store.getItem(S.lsKey + ':t')) || 0) || 0; } catch (e) { }
    if (S.opts.real) S.real = typeof S.opts.real === 'string' ? { iphone: S.opts.real } : Object.assign({}, S.opts.real);
    try { const pr = store && JSON.parse(store.getItem('kit:prefs') || '{}'); if (pr && typeof pr.inspect === 'boolean') S.inspect = pr.inspect; if (pr && [0, 1, 2].includes(pr.onion)) S.onion = pr.onion; if (pr && [1, 2].includes(pr.onionDepth)) S.onionDepth = pr.onionDepth; } catch (e) { }
    try { const pr = JSON.parse((store && store.getItem('kit:prefs')) || '{}'); if (pr.guidesOn === false) S.guidesOn = false; S.rulOn = pr.rulOn === true; if (['auto', 'screen', 'page'].includes(pr.ruler)) S.ruler = pr.ruler; if (['props', 'layers', 'changes'].includes(pr.tab)) S.tab = pr.tab; if (pr.folds && typeof pr.folds === 'object') S.folds = pr.folds; if (pr.secs && typeof pr.secs === 'object') S.secs = pr.secs; } catch (e) { }
    if (S.opts.inspect != null) S.inspect = !!S.opts.inspect;
    S.look = S.opts.look === 'light' ? 0 : S.opts.look === 'dark' || matchMedia('(prefers-color-scheme: dark)').matches ? 1 : 0;
    S.opts.tune.forEach(t => { S.tune[t.name] = t.value; });
    document.body.classList.toggle('kit-edit', S.inspect);
    if (S.opts.parts && !window.Parts) S.err = NOPARTS;
    bindFab(); applyLook(); applyMotion(); bindLayer(); bindKeys(); bindTips(); bindOutside(); bindGuides();
    renderPanel(); layout(); applyAll(); render();
    if (S.opts.store !== false) connectStore();
    try { document.fonts && document.fonts.ready.then(() => { applyAll(); schedule(); }); } catch (e) { }
    let rz = 0; window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); renderPanel(); render(); }); });
    let mt = 0; new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(() => { if (S.skel) markText(); seePage(); applyAll(); schedule(); }, 30); }).observe(root, { childList: true, subtree: true });
    root.addEventListener('click', () => setTimeout(seePage, 60)); S.pageSeen = pageNow();
    return api;
  }

  const api = {
    resizeTo(t) { S.rz = { t, alt: true }; setT(t); }, resizeEnd: keep => settle(keep), guides: v => { S.guidesOn = v; render(); }, reorder(a, b, after) { reorder(a, b, after); },
    pages: () => pageList().map(p => ({ id: p.id, name: p.name, group: p.group })), goPage, flip, tune: () => Object.assign({}, S.tune),
    version: VERSION,
    notes: () => [...noteRecords().entries()].map(([id, r]) => Object.assign({ id }, r)),
    store: () => ({ state: SYNC.state, off: S.opts.store === false, code: SYNC.code || null, notes: [...SYNC.notes.keys()], t: SYNC.t }),
    real(src, mode) { if (src !== undefined) setReal(src); if (mode != null) { S.realMode = mode; layout(); applyReal(); renderPanel(); render(); } return { mode: S.realMode, src: realSrc() }; },
    push: () => { clearTimeout(SYNC.timer); return push(); },
    start,
    get: () => ({ device: S.device, look: S.look, motion: S.motion, inspect: S.inspect, skeleton: S.skel, custom: Object.assign({}, S.custom) }),
    set(name, i) { const g = groups().find(x => x.name === name); if (!g) throw new Error('Kit: no control called ' + name); g.set(i); renderPanel(); fire(); },
    groups: () => groups().map(g => ({ name: g.name, options: g.options.slice() })),
    select(q) { const list = (Array.isArray(q) ? q : [q]).map(x => typeof x === 'string' ? S.root.querySelector('[data-name="' + CSS.escape(x) + '"]') : x).filter(Boolean); S.sel = list; S.key = null; render(); return list.length; },
    open: v => setOpen(v !== false), clean: v => setClean(v !== false), contrast: q => contrastOf(typeof q === 'string' ? S.root.querySelector(q) : q),
    setLauncher() { }, // the launcher shapes went in 1.2; kept so older prototypes still open
    changesText, undo, redo, align, distribute, group, ungroup, nudge, field: applyField,
    setAlignTo(v) { S.alignTo = v; render(); },
    inspect: v => setInspect(v !== false), deselect, removeCopies, again: transformAgain, clearGuides() { S.userGuides = []; saveGuides(); render(); }, onion(i, depth) { S.onion = i; if (depth) S.onionDepth = depth; savePrefs(); renderPanel(); render(); }, note(text) { const sel = liveSel(); if (sel.length !== 1) return false; commit('Note', () => { E(sel[0]).note = String(text); }); return true; },
    lock: toggleLock, saveVersion, view: setViewing, makeDraft, versions: () => S.versions.map(v => v.name),
    tap(name, shift) { const el = S.root.querySelector('[data-name="' + CSS.escape(name) + '"]'); if (!el) return false; tapSelect({ target: el, shift: !!shift, deep: false }); render(); return true; },
    setGap(v) { S.gapVal = String(v); },
    clear() { commit('Clear changes', () => { S.model.edits = {}; }); },
    original(v) { S.original = !!v; applyAll(); applyReal(); render(); },
    refresh() { applyAll(); render(); },
    k: () => (S.motion === 1 ? 4 : 1),
    reduced: () => S.motion === 2,
    state: () => ({ guides: S.userGuides.map(g => g.a + ' ' + g.v), lastTx: S.lastTx, onion: S.onion, tweening: S.tweening, key: S.key ? nameOf(S.key) : null, viewing: S.viewing, edits: JSON.parse(JSON.stringify(S.model.edits)), undo: S.undo.map(u => u.name), redo: S.redo.map(u => u.name), sel: liveSel().map(nameOf), scale: S.scale, phone: S.phone, wide: S.wide, open: S.open, page: pageNow(), ruler: S.ruler, guidesOn: S.guidesOn, tab: S.tab, clean: S.clean, status: S.status, err: S.err })
  };
  window.Kit = api;
})();
