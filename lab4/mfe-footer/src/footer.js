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
