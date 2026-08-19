/**
 * `toast()` —— 全局提示（替换原生 alert）。类型：info | success | warning | error。
 */
import './ui-icon.js';

const STYLES = `
:host{position:fixed;bottom:var(--spacing-4);right:var(--spacing-4);z-index:var(--z-toast);display:flex;flex-direction:column;gap:var(--spacing-2);pointer-events:none}
.item{
  display:flex;align-items:center;gap:var(--spacing-3);
  min-width:200px;max-width:340px;padding:var(--spacing-3);
  background:hsl(var(--popover));color:hsl(var(--popover-foreground));
  border:1px solid hsl(var(--border));border-radius:var(--radius);
  box-shadow:var(--shadow-lg);pointer-events:auto;
  animation:nova-slide-up var(--transition);
}
.item ui-icon{color:hsl(var(--muted-foreground))}
.item[data-type="success"] ui-icon{color:hsl(var(--success))}
.item[data-type="warning"] ui-icon{color:hsl(var(--warning))}
.item[data-type="error"] ui-icon{color:hsl(var(--destructive))}
.msg{font-size:var(--text-sm);line-height:1.4;word-break:break-word}
`;

const ICON_BY_TYPE = { info: 'info', success: 'check', warning: 'alert', error: 'alert' };

class UiToastHost extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${STYLES}</style>`;
  }

  show(message, type = 'info', duration = 3000) {
    const item = document.createElement('div');
    item.className = 'item';
    item.dataset.type = type;
    item.innerHTML = `<ui-icon name="${ICON_BY_TYPE[type] || 'info'}" size="16"></ui-icon><span class="msg"></span>`;
    item.querySelector('.msg').textContent = message;
    this.shadowRoot.appendChild(item);
    setTimeout(() => item.remove(), duration);
  }
}

let host = null;
function ensureHost() {
  if (!host || !host.isConnected) {
    if (!customElements.get('ui-toast')) customElements.define('ui-toast', UiToastHost);
    host = document.createElement('ui-toast');
    document.body.appendChild(host);
  }
  return host;
}

/**
 * @param {string} message
 * @param {{type?:'info'|'success'|'warning'|'error', duration?:number}} [opts]
 */
export function toast(message, { type = 'info', duration = 3000 } = {}) {
  ensureHost().show(message, type, duration);
}
