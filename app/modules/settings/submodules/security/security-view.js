/**
 * `<security-view>` —— 安全子模块：默认会话时长选择（4h..90d + 直到下次浏览器打开）。
 */
import { t } from '../../../../core/i18n.js';
import { settingsApi } from '../../api.js';
import { toast } from '../../../../components/ui/ui-toast.js';
import { SESSION_HOURS, SESSION_DAYS, SESSION_UNTIL_BROWSER } from '../../../../../shared/constants.js';
import '../../../../components/ui/ui-card.js';
import '../../../../components/ui/ui-radio-group.js';

const STYLES = `
:host{display:block;max-width:640px;margin:0 auto}
.header{margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm);margin-top:var(--spacing-2)}
.card{display:flex;flex-direction:column;gap:var(--spacing-4);padding:var(--spacing-4)}
.label{font-size:var(--text-sm);font-weight:500}
.hint{font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
`;

function durationLabel(value) {
  if (value === SESSION_UNTIL_BROWSER) return t('settings.security.untilBrowser');
  if (value.endsWith('h')) return `${value.slice(0, -1)} ${t('settings.security.hours')}`;
  if (value.endsWith('d')) return `${value.slice(0, -1)} ${t('settings.security.days')}`;
  return value;
}

export class SecurityView extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.load();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="header">
        <h1>${t('settings.security.title')}</h1>
        <p>${t('settings.security.desc')}</p>
      </div>
      <ui-card>
        <div class="card">
          <div class="label">${t('settings.security.session')}</div>
          <ui-radio-group data-session></ui-radio-group>
          <p class="hint">${t('settings.security.hint')}</p>
        </div>
      </ui-card>
    `;
  }

  async load() {
    let session = '24h';
    try {
      const data = await settingsApi.getSecurity();
      session = data.session || session;
    } catch {
      /* 读取失败时使用默认值 */
    }
    this.renderOptions(session);
  }

  renderOptions(current) {
    const group = this.shadowRoot.querySelector('[data-session]');
    if (!group) return;
    const options = [...SESSION_HOURS, ...SESSION_DAYS, SESSION_UNTIL_BROWSER].map((value) => ({
      value,
      label: durationLabel(value),
    }));
    group.options = options;
    group.value = current;
    group.addEventListener('change', (e) => this.onChange(e.detail.value), { once: true });
  }

  async onChange(session) {
    try {
      await settingsApi.updateSecurity({ session });
      toast(t('settings.security.saved'), { type: 'success' });
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }
}
