(function () {
"use strict";
/* kit.js: shared design kit. build.js copies it into every bundle. */
const Kit = (() => {
  const TOKENS = `:host{--ink:#1d1b2e;--paper:#faf8f4;--accent:#e4572e;--accent2:#2e86ab;--line:#e3ded3;--radius:10px;--gap:16px;font-family:"Segoe UI",system-ui,sans-serif;color:var(--ink);display:block}
*{box-sizing:border-box}
button{font:inherit;cursor:pointer;border:1.5px solid var(--ink);background:#fff;color:var(--ink);padding:8px 14px;border-radius:var(--radius)}
button:hover{background:var(--ink);color:#fff}
button[aria-pressed="true"]{background:var(--ink);color:#fff}
button:focus-visible{outline:3px solid var(--accent2);outline-offset:2px}
a{color:inherit;text-decoration:none}
h1,h2,h3{margin:0;line-height:1.15}
.row{display:flex;gap:var(--gap);align-items:center;flex-wrap:wrap}`;

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    kids.flat().forEach(c => el.append(c));
    return el;
  }
  function define(name, cls) { if (!customElements.get(name)) customElements.define(name, cls); }
  function sheet(root, extra) {
    const s = document.createElement('style');
    s.textContent = TOKENS + (extra || '');
    root.appendChild(s);
  }
  function emit(name, detail) { window.dispatchEvent(new CustomEvent(name, { detail })); }
  function on(name, fn) { window.addEventListener(name, e => fn(e.detail)); }
  return { h, define, sheet, emit, on };
})();

/* Micro-frontend 3: <app-footer> */
class AppFooter extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    Kit.sheet(root, `footer{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:18px 28px;background:#efeae0;border-top:1px solid var(--line);font-size:14px}`);
    const status = Kit.h('span', {}, 'Category: All | Selected: none');
    root.append(Kit.h('footer', {}, Kit.h('span', {}, 'Micro-Frontends Lab: module 3 of 3'), status));
    let cat = 'All', sel = 'none';
    const upd = () => { status.textContent = 'Category: ' + cat + ' | Selected: ' + sel; };
    Kit.on('mfe:category', d => { cat = d.category; upd(); });
    Kit.on('mfe:select', d => { sel = d.title; upd(); });
  }
}
Kit.define('app-footer', AppFooter);

})();
