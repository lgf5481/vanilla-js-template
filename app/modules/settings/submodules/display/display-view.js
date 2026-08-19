/**
 * `<display-view>` —— 显示偏好子模块：主题（三段式）+ 语言，改动即持久化。
 */
import { t, getLang, setLang } from '../../../../core/i18n.js';
import { setMode, getMode } from '../../../../core/theme.js';
import { settingsApi } from '../../api.js';
import { toast } from '../../../../components/ui/ui-toast.js';
import '../../../../components/ui/ui-card.js';
import '../../../../components/ui/ui-radio-group.js';
import '../../../../components/ui/ui-select.js';

const STYLES = `
:host{display:block;max-width:640px;margin:0 auto}
.header{margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm);margin-top:var(--spacing-2)}
.card{display:flex;flex-direction:column;gap:var(--spacing-6);padding:var(--spacing-4)}
.group{display:flex;flex-direction:column;gap:var(--spacing-3)}
.label{font-size:var(--text-sm);font-weight:500}
`;

const LANG_OPTIONS = ['zh-CN', 'zh-TW', 'en'];

export class DisplayView extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.load();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="header">
        <h1>${t('settings.display.title')}</h1>
        <p>${t('settings.display.desc')}</p>
      </div>
      <ui-card>
        <div class="card">
          <div class="group">
            <div class="label">${t('settings.display.theme')}</div>
            <ui-radio-group data-theme></ui-radio-group>
          </div>
          <div class="group">
            <div class="label">${t('settings.display.language')}</div>
            <ui-select data-lang></ui-select>
          </div>
        </div>
      </ui-card>
    `;
  }

  async load() {
    try {
      const display = await settingsApi.getDisplay();
      this.renderTheme(getMode());
      this.renderLang(display.lang || getLang());
    } catch (err) {
      this.renderTheme(getMode());
      this.renderLang(getLang());
    }
  }

  renderTheme(mode) {
    const group = this.shadowRoot.querySelector('[data-theme]');
    if (!group) return;
    group.options = [
      { value: 'system', label: t('common.theme.system') },
      { value: 'light', label: t('common.theme.light') },
      { value: 'dark', label: t('common.theme.dark') },
    ];
    group.value = mode;
    group.addEventListener('change', (e) => this.onThemeChange(e.detail.value), { once: true });
  }

  renderLang(lang) {
    const select = this.shadowRoot.querySelector('[data-lang]');
    if (!select) return;
    select.options = LANG_OPTIONS.map((value) => ({ value, label: t(`settings.display.lang.${value}`) }));
    select.value = lang;
    select.addEventListener('change', (e) => this.onLangChange(e.detail.value), { once: true });
  }

  async onThemeChange(theme) {
    setMode(theme);
    try {
      await settingsApi.updateDisplay({ theme });
      toast(t('settings.display.saved'), { type: 'success' });
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }

  async onLangChange(lang) {
    try {
      await settingsApi.updateDisplay({ lang });
      if (lang !== getLang()) await setLang(lang);
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }
}
