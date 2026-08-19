/**
 * `<auth-view>` —— 统一鉴权视图（首次设置密码 / 后续输入密码）。
 * mode 属性：setup | login（由 bootstrap 依据后端状态设置）。
 */
import { setSession } from '../../core/auth.js';
import { http } from '../../lib/fetcher.js';
import { t } from '../../core/i18n.js';
import { toast } from '../ui/ui-toast.js';
import '../ui/ui-icon.js';
import '../ui/ui-input.js';
import '../ui/ui-button.js';

const STYLES = `
:host{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:var(--spacing-4);background:hsl(var(--background))}
.wrap{width:100%;max-width:360px}
.brand{display:flex;align-items:center;justify-content:center;gap:var(--spacing-2);margin-bottom:var(--spacing-6);font-size:var(--text-2xl);font-weight:600;color:hsl(var(--foreground))}
.brand ui-icon{color:hsl(var(--primary))}
.card{background:hsl(var(--card));border:1px solid hsl(var(--border));border-radius:var(--radius-lg);box-shadow:var(--shadow);padding:var(--spacing-6);display:flex;flex-direction:column;gap:var(--spacing-4)}
.card h1{font-size:var(--text-xl);font-weight:600}
.card .desc{font-size:var(--text-sm);color:hsl(var(--muted-foreground));line-height:1.5}
.error{display:none;align-items:flex-start;gap:var(--spacing-2);padding:var(--spacing-3);border-radius:var(--radius);background:hsl(var(--destructive) / .12);color:hsl(var(--destructive));font-size:var(--text-sm)}
.error[data-visible="true"]{display:flex}
.error ui-icon{flex:none;margin-top:2px}
form{display:flex;flex-direction:column;gap:var(--spacing-3)}
`;

export class AuthView extends HTMLElement {
  static get observedAttributes() {
    return ['mode'];
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  get mode() {
    return this.getAttribute('mode') || 'login';
  }

  render() {
    if (!this.shadowRoot) return;
    const setup = this.mode === 'setup';
    const title = setup ? t('auth.setupTitle') : t('auth.loginTitle');
    const desc = setup ? t('auth.setupDesc') : t('auth.loginDesc');

    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="wrap">
        <div class="brand"><ui-icon name="sparkles" size="24"></ui-icon><span>${t('common.appName')}</span></div>
        <div class="card">
          <h1>${title}</h1>
          <p class="desc">${desc}</p>
          <div class="error" role="alert"><ui-icon name="alert" size="16"></ui-icon><span class="errmsg"></span></div>
          <form novalidate></form>
        </div>
      </div>
    `;

    const form = this.shadowRoot.querySelector('form');

    const password = document.createElement('ui-input');
    password.setAttribute('type', 'password');
    password.setAttribute('placeholder', t('auth.password'));
    password.setAttribute('autocomplete', setup ? 'new-password' : 'current-password');
    password.setAttribute('required', '');
    form.appendChild(password);

    let confirm = null;
    if (setup) {
      confirm = document.createElement('ui-input');
      confirm.setAttribute('type', 'password');
      confirm.setAttribute('placeholder', t('auth.confirmPassword'));
      confirm.setAttribute('autocomplete', 'new-password');
      confirm.setAttribute('required', '');
      form.appendChild(confirm);
    }

    const submit = document.createElement('ui-button');
    submit.setAttribute('type', 'submit');
    submit.setAttribute('block', '');
    submit.textContent = setup ? t('auth.setupSubmit') : t('auth.loginSubmit');
    form.appendChild(submit);

    // 注：ui-button 内部的原生 <button> 位于 Shadow DOM，不会触发外层 form 的 submit，
    // 因此改为监听按钮 click + 输入框 Enter 键。
    const doSubmit = () => this.submit(password.value, confirm ? confirm.value : null);
    submit.addEventListener('click', (e) => {
      e.preventDefault();
      doSubmit();
    });
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSubmit();
      }
    });
    password.focus();
  }

  showError(msg) {
    const el = this.shadowRoot.querySelector('.error');
    const span = this.shadowRoot.querySelector('.errmsg');
    if (!el) return;
    span.textContent = msg;
    el.dataset.visible = 'true';
  }

  async submit(password, confirm) {
    const setup = this.mode === 'setup';
    if (!password) return this.showError(t('auth.errorRequired'));
    if (password.length < 8) return this.showError(t('auth.errorTooShort'));
    if (setup && password !== confirm) return this.showError(t('auth.errorMismatch'));

    try {
      const res = setup
        ? await http.post('/auth/setup', { password })
        : await http.post('/auth/login', { password });
      setSession(res.token, res.expiresAt, res.scope);
      toast(t('auth.success'), { type: 'success' });
      document.dispatchEvent(new CustomEvent('nova-auth-success'));
    } catch (err) {
      this.showError(err.message || t('auth.errorUnknown'));
    }
  }
}

if (!customElements.get('auth-view')) customElements.define('auth-view', AuthView);
