/**
 * `<settings-view>` —— 设置首页：三个子模块的卡片入口（profile / display / security）。
 */
import { t } from '../../../core/i18n.js';
import { navigate } from '../../../core/router.js';
import '../../../components/ui/ui-card.js';
import '../../../components/ui/ui-icon.js';

const STYLES = `
:host{display:block;max-width:960px;margin:0 auto}
.header{margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm);margin-top:var(--spacing-2)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--spacing-4)}
.card{display:flex;align-items:center;gap:var(--spacing-3);padding:var(--spacing-3);cursor:pointer}
.card:hover{border-color:hsl(var(--ring))}
.icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:var(--radius);background:hsl(var(--primary) / .08);color:hsl(var(--primary));flex:none}
.body{min-width:0}
.title{font-size:var(--text-sm);font-weight:500}
.desc{font-size:var(--text-xs);color:hsl(var(--muted-foreground));margin-top:var(--spacing-1)}
.arrow{margin-left:auto;color:hsl(var(--muted-foreground));flex:none}
`;

const SUBMODULES = [
  { id: 'profile', icon: 'user' },
  { id: 'display', icon: 'monitor' },
  { id: 'security', icon: 'lock' },
];

export class SettingsView extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="header">
        <h1>${t('settings.title')}</h1>
        <p>${t('settings.subtitle')}</p>
      </div>
      <div class="cards"></div>
    `;
    const cards = this.shadowRoot.querySelector('.cards');
    cards.innerHTML = SUBMODULES.map(
      (s) => `
        <ui-card>
          <div class="card" data-nav="/settings/${s.id}">
            <span class="icon"><ui-icon name="${s.icon}" size="18"></ui-icon></span>
            <div class="body">
              <div class="title">${t(`settings.${s.id}.title`)}</div>
              <div class="desc">${t(`settings.${s.id}.desc`)}</div>
            </div>
            <ui-icon class="arrow" name="chevron-down" size="16" style="transform:rotate(-90deg)"></ui-icon>
          </div>
        </ui-card>`,
    ).join('');

    cards.querySelectorAll('.card').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });
  }
}
