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
