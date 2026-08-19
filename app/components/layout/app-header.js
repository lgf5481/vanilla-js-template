/**
 * `<app-header>` —— 顶栏：汉堡按钮（移动端）、品牌、面包屑、主题切换、退出登录。
 */
import { resolve } from '../../modules/registry.js';
import { t, getLang } from '../../core/i18n.js';
import { on, emit } from '../../lib/event-bus.js';
import { clear as clearAuth } from '../../core/auth.js';
import { confirmDialog } from '../ui/ui-confirm.js';
import '../ui/ui-icon.js';
import '../ui/ui-button.js';
import '../ui/ui-theme-switch.js';

const STYLES = `
:host{display:block;background:hsl(var(--background));border-bottom:1px solid hsl(var(--border))}
.bar{display:flex;align-items:center;gap:var(--spacing-3);height:var(--header-height);padding:0 var(--spacing-4)}
.hamburger{display:none;padding:var(--spacing-2);border-radius:var(--radius-sm);color:hsl(var(--muted-foreground))}
.hamburger:hover{background:hsl(var(--accent))}
.brand{display:flex;align-items:center;gap:var(--spacing-2);font-weight:600;font-size:var(--text-base)}
.brand ui-icon{color:hsl(var(--primary))}
.crumb{display:flex;align-items:center;gap:var(--spacing-2);font-size:var(--text-sm);color:hsl(var(--muted-foreground));min-width:0}
.crumb .sep{opacity:.5}
.crumb .current{color:hsl(var(--foreground));font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.spacer{flex:1}
.iconbtn{display:inline-flex;align-items:center;justify-content:center;padding:var(--spacing-2);border-radius:var(--radius-sm);color:hsl(var(--muted-foreground))}
.iconbtn:hover{background:hsl(var(--accent));color:hsl(var(--foreground))}
@media (max-width:640px){.hamburger{display:inline-flex}}
`;

export class AppHeader extends HTMLElement {
  #unsubscribers = [];

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="bar">
        <button class="hamburger" type="button" aria-label="menu"><ui-icon name="menu" size="18"></ui-icon></button>
        <div class="brand"><ui-icon name="sparkles" size="18"></ui-icon><span></span></div>
        <nav class="crumb" aria-label="breadcrumb"></nav>
        <div class="spacer"></div>
        <ui-theme-switch></ui-theme-switch>
        <button class="iconbtn logout" type="button" aria-label="logout"><ui-icon name="logout" size="18"></ui-icon></button>
      </div>
    `;
    this.shadowRoot.querySelector('.hamburger').addEventListener('click', () => emit('app:sidebar:toggle'));
    this.shadowRoot.querySelector('.logout').addEventListener('click', () => this.onLogout());

    const themeSwitch = this.shadowRoot.querySelector('ui-theme-switch');
    themeSwitch.addEventListener('change', (e) => emit('app:theme-change', e.detail.value));

    this.#unsubscribers.push(on('app:route', () => this.renderBreadcrumb()));
    this.renderBrand();
    this.renderBreadcrumb();
  }

  disconnectedCallback() {
    this.#unsubscribers.forEach((fn) => fn());
  }

  renderBrand() {
    const span = this.shadowRoot.querySelector('.brand span');
    if (span) span.textContent = t('common.appName');
  }

  renderBreadcrumb() {
    const nav = this.shadowRoot.querySelector('.crumb');
    if (!nav) return;
    const { module, submodule } = resolve(location.pathname);
    nav.innerHTML = '';
    const root = document.createElement('span');
    root.textContent = t('common.appName');
    root.classList.add('sep');
    nav.appendChild(root);

    if (!module) return;
    const sep = document.createElement('span');
    sep.textContent = '/';
    sep.classList.add('sep');
    nav.appendChild(sep);

    const cur = document.createElement('span');
    cur.classList.add('current');
    cur.textContent = t(`${module.i18nNamespace}.title`);
    nav.appendChild(cur);

    if (submodule) {
      const sep2 = document.createElement('span');
      sep2.textContent = '/';
      sep2.classList.add('sep');
      nav.appendChild(sep2);
      const sub = document.createElement('span');
      sub.classList.add('current');
      sub.textContent = t(`${module.i18nNamespace}.${submodule.id}.title`);
      nav.appendChild(sub);
    }
  }

  async onLogout() {
    const ok = await confirmDialog({
      title: t('common.logout'),
      message: t('common.logoutConfirm'),
      confirmText: t('common.confirm'),
      cancelText: t('common.cancel'),
      danger: true,
    });
    if (!ok) return;
    clearAuth();
    location.reload();
  }
}

if (!customElements.get('app-header')) customElements.define('app-header', AppHeader);
