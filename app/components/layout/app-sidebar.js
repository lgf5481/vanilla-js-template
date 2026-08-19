/**
 * `<app-sidebar>` —— 侧边栏菜单从模块注册表自动派生，禁止手写菜单项。
 * light DOM，样式在 utilities.css；移动端为抽屉（data-open 控制）。
 */
import { modules } from '../../modules/registry.js';
import { t } from '../../core/i18n.js';
import { on, emit } from '../../lib/event-bus.js';
import { navigate } from '../../core/router.js';
import '../ui/ui-icon.js';

const STYLES = `
:host{display:flex;flex-direction:column;background:hsl(var(--background));border-right:1px solid hsl(var(--border))}
nav{flex:1;padding:var(--spacing-3);display:flex;flex-direction:column;gap:var(--spacing-1);overflow:hidden}
.item{
  display:flex;align-items:center;gap:var(--spacing-3);
  padding:var(--spacing-2) var(--spacing-3);border-radius:var(--radius);
  font-size:var(--text-sm);font-weight:500;color:hsl(var(--muted-foreground));
  cursor:pointer;transition:background var(--transition-fast),color var(--transition-fast);
}
.item:hover{background:hsl(var(--accent));color:hsl(var(--foreground))}
.item.active{background:hsl(var(--primary));color:hsl(var(--primary-foreground))}
.item ui-icon{color:currentColor}
.sub{
  display:flex;align-items:center;gap:var(--spacing-3);
  margin-left:var(--spacing-4);padding:var(--spacing-2) var(--spacing-3);
  border-radius:var(--radius);font-size:var(--text-sm);color:hsl(var(--muted-foreground));
  cursor:pointer;transition:background var(--transition-fast),color var(--transition-fast);
}
.sub:hover{background:hsl(var(--accent));color:hsl(var(--foreground))}
.sub.active{background:hsl(var(--accent));color:hsl(var(--foreground));font-weight:500}
`;

export class AppSidebar extends HTMLElement {
  #unsubscribers = [];

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${STYLES}</style><nav></nav>`;
    this.shadowRoot.addEventListener('click', (e) => this.onClick(e));
    this.#unsubscribers.push(on('app:route', () => this.render()));
    this.#unsubscribers.push(on('app:sidebar:toggle', () => this.toggleOpen()));
    this.render();
  }

  disconnectedCallback() {
    this.#unsubscribers.forEach((fn) => fn());
  }

  toggleOpen() {
    const open = this.getAttribute('data-open') === 'true';
    this.setAttribute('data-open', String(!open));
  }

  onClick(e) {
    const link = e.target.closest('[data-nav]');
    if (link) {
      e.preventDefault();
      this.setAttribute('data-open', 'false');
      navigate(link.dataset.nav);
    }
  }

  render() {
    if (!this.shadowRoot) return;
    const active = location.pathname;
    const nav = this.shadowRoot.querySelector('nav');
    nav.innerHTML = '';

    for (const m of [...modules].sort((a, b) => a.order - b.order)) {
      const path = `/${m.id}`;
      const isActive = active === path || active.startsWith(`${path}/`);

      const item = document.createElement('a');
      item.className = `item${isActive ? ' active' : ''}`;
      item.setAttribute('href', path);
      item.dataset.nav = path;
      item.innerHTML = `<ui-icon name="${m.icon}" size="18"></ui-icon><span>${escapeHtml(t(`${m.i18nNamespace}.title`))}</span>`;
      nav.appendChild(item);

      if (m.submodules?.length && isActive) {
        for (const s of m.submodules) {
          const subPath = `${path}/${s.id}`;
          const subActive = active === subPath;
          const sub = document.createElement('a');
          sub.className = `sub${subActive ? ' active' : ''}`;
          sub.setAttribute('href', subPath);
          sub.dataset.nav = subPath;
          sub.innerHTML = `<ui-icon name="${s.icon}" size="15"></ui-icon><span>${escapeHtml(t(`${m.i18nNamespace}.${s.id}.title`))}</span>`;
          nav.appendChild(sub);
        }
      }
    }
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

if (!customElements.get('app-sidebar')) customElements.define('app-sidebar', AppSidebar);
