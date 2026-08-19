/**
 * `<profile-view>` —— 用户资料子模块：姓名 + 邮箱（后端 AES-GCM 加密落库）。
 */
import { t } from '../../../../core/i18n.js';
import { settingsApi } from '../../api.js';
import { toast } from '../../../../components/ui/ui-toast.js';
import '../../../../components/ui/ui-card.js';
import '../../../../components/ui/ui-input.js';
import '../../../../components/ui/ui-button.js';
import '../../../../components/ui/ui-icon.js';

const STYLES = `
:host{display:block;max-width:640px;margin:0 auto}
.header{margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm);margin-top:var(--spacing-2)}
.form{display:flex;flex-direction:column;gap:var(--spacing-4);padding:var(--spacing-4)}
.hint{display:flex;align-items:flex-start;gap:var(--spacing-2);font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
.hint ui-icon{flex:none;margin-top:1px}
`;

export class ProfileView extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.load();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="header">
        <h1>${t('settings.profile.title')}</h1>
        <p>${t('settings.profile.desc')}</p>
      </div>
      <ui-card>
        <form class="form" novalidate></form>
      </ui-card>
    `;
    const form = this.shadowRoot.querySelector('form');

    this._name = document.createElement('ui-input');
    this._name.setAttribute('placeholder', t('settings.profile.name'));
    this._name.setAttribute('required', '');

    this._email = document.createElement('ui-input');
    this._email.setAttribute('type', 'email');
    this._email.setAttribute('placeholder', t('settings.profile.email'));

    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.innerHTML = `<ui-icon name="shield" size="14"></ui-icon><span>${t('settings.profile.encrypted')}</span>`;

    const save = document.createElement('ui-button');
    save.textContent = t('common.save');
    save.addEventListener('click', (e) => {
      e.preventDefault();
      this.save();
    });

    form.append(this._name, this._email, hint, save);
  }

  async load() {
    try {
      const profile = await settingsApi.getProfile();
      this._name.value = profile.name || '';
      this._email.value = profile.email || '';
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }

  async save() {
    const name = this._name.value;
    if (!name.trim()) {
      toast(t('settings.profile.errorName'), { type: 'error' });
      return;
    }
    try {
      await settingsApi.updateProfile({ name, email: this._email.value });
      toast(t('settings.profile.saved'), { type: 'success' });
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }
}
