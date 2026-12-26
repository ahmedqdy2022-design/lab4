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

/* Micro-frontend 1: <app-header> */
class AppHeader extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    Kit.sheet(root, `header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:18px 28px;background:var(--ink);color:var(--paper)}
.logo{font-size:22px;font-weight:700;letter-spacing:-.02em}
.logo span{color:var(--accent)}
nav{display:flex;gap:10px;flex-wrap:wrap}
nav button{background:transparent;color:var(--paper);border-color:#ffffff66}
nav button:hover,nav button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}`);
    const cats = ['All', 'Nature', 'City', 'Abstract'];
    const buttons = cats.map((c, i) => Kit.h('button', {
      type: 'button', 'aria-pressed': String(i === 0),
      onclick: () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === buttons[i])));
        Kit.emit('mfe:category', { category: c });
      }
    }, c));
    root.append(Kit.h('header', {},
      Kit.h('div', { class: 'logo' }, 'Studio', Kit.h('span', {}, '.')),
      Kit.h('nav', { 'aria-label': 'Categories' }, ...buttons)));
  }
}
Kit.define('app-header', AppHeader);

/* Micro-frontend 2: <app-gallery> */
class AppGallery extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    Kit.sheet(root, `.wrap{padding:28px;background:var(--paper)}
h2{font-size:26px;margin-bottom:6px}
.sub{margin:0 0 20px;color:#6b6880}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:var(--gap)}
.card{background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;text-align:left;padding:0}
.card:hover{background:#fff;color:var(--ink);transform:translateY(-2px)}
.card img{display:block;width:100%;height:150px;object-fit:cover}
.card div{padding:10px 12px}
.card b{display:block}
.card small{color:#6b6880}`);

    const items = [
      ['Misty Pines', 'Nature', 150], ['Quiet Lake', 'Nature', 190], ['Desert Dawn', 'Nature', 25], ['Fern Light', 'Nature', 110],
      ['Night Crossing', 'City', 240], ['Glass Towers', 'City', 205], ['Old Market', 'City', 35], ['Rain Streets', 'City', 215],
      ['Soft Waves', 'Abstract', 300], ['Color Field', 'Abstract', 340], ['Orbit', 'Abstract', 270], ['Fold', 'Abstract', 60],
    ].map(([title, cat, hue], id) => ({ id, title, cat, hue }));

    const art = i => 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${i.hue},70%,62%)"/><stop offset="1" stop-color="hsl(${(i.hue + 50) % 360},70%,40%)"/></linearGradient></defs><rect width="420" height="300" fill="url(#g)"/><circle cx="${100 + (i.id * 17) % 220}" cy="120" r="60" fill="#fff" fill-opacity=".25"/></svg>`);

    const sub = Kit.h('p', { class: 'sub' }, '');
    const grid = Kit.h('div', { class: 'grid' });
    root.append(Kit.h('div', { class: 'wrap' }, Kit.h('h2', {}, 'Gallery'), sub, grid));

    const draw = cat => {
      grid.replaceChildren();
      const list = items.filter(i => cat === 'All' || i.cat === cat);
      sub.textContent = list.length + ' items - ' + cat;
      list.forEach(i => grid.append(Kit.h('button', {
        type: 'button', class: 'card', onclick: () => Kit.emit('mfe:select', { title: i.title })
      }, Kit.h('img', { src: art(i), alt: i.title }),
         Kit.h('div', {}, Kit.h('b', {}, i.title), Kit.h('small', {}, i.cat)))));
    };
    Kit.on('mfe:category', d => draw(d.category));
    draw('All');
  }
}
Kit.define('app-gallery', AppGallery);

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
