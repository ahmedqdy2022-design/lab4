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
