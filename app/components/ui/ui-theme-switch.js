/**
 * `<ui-theme-switch>` 三段式主题胶囊（系统 / 浅色 / 深色）。
 * 只负责切换主题（theme.setMode），持久化由 settings 模块完成。
 */
import { getMode, setMode } from '../../core/theme.js';
import { t } from '../../core/i18n.js';
import './ui-icon.js';

const STYLES = `
:host{display:inline-flex}
.pill{
  display:inline-flex;align-items:center;position:relative;
  padding:var(--spacing-1);background:hsl(var(--muted));
  border-radius:var(--radius-full);
}
.seg{
  display:inline-flex;align-items:center;gap:var(--spacing-1);
  padding:var(--spacing-1) var(--spacing-3);
  border-radius:var(--radius-full);font-size:var(--text-xs);font-weight:500;
  color:hsl(var(--muted-foreground));cursor:pointer;position:relative;z-index:1;
  transition:color var(--transition-fast);
}
.seg[aria-checked="true"]{color:hsl(var(--primary-foreground))}
.slider{
  position:absolute;top:var(--spacing-1);bottom:var(--spacing-1);left:var(--spacing-1);
  border-radius:var(--radius-full);background:hsl(var(--primary));
  transition:transform var(--transition),width var(--transition);
  z-index:0;
}
.seg:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}
`;

const MODES = [
  { value: 'system', icon: 'monitor' },
  { value: 'light', icon: 'sun' },
  { value: 'dark', icon: 'moon' },
];

export class UiThemeSwitch extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    const mode = getMode();
    const labels = {
      system: t('common.theme.system'),
      light: t('common.theme.light'),
      dark: t('common.theme.dark'),
    };
    const segs = MODES.map(
      (m) =>
        `<button class="seg" type="button" role="radio" aria-checked="${m.value === mode}" data-mode="${m.value}" title="${labels[m.value]}"><ui-icon name="${m.icon}" size="14"></ui-icon><span>${labels[m.value]}</span></button>`,
    ).join('');

    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="pill" role="radiogroup">
        <div class="slider" part="slider"></div>
        ${segs}
      </div>
    `;

    this.shadowRoot.querySelectorAll('.seg').forEach((seg) => {
      seg.addEventListener('click', () => {
        const value = seg.dataset.mode;
        setMode(value);
        this.render();
        this.dispatchEvent(new CustomEvent('change', { detail: { value }, bubbles: true, composed: true }));
      });
    });
    this.positionSlider(mode);
  }

  positionSlider(mode) {
    const seg = this.shadowRoot?.querySelector(`.seg[data-mode="${mode}"]`);
    const slider = this.shadowRoot?.querySelector('.slider');
    if (!seg || !slider) return;
    slider.style.width = `${seg.offsetWidth}px`;
    slider.style.transform = `translateX(${seg.offsetLeft - 4}px)`;
  }
}

if (!customElements.get('ui-theme-switch')) customElements.define('ui-theme-switch', UiThemeSwitch);
