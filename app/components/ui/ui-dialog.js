/**
 * `<ui-dialog>` 弹窗组件（Shadow DOM，替换原生 dialog）。
 * 支持 Esc 关闭、点击遮罩关闭、键盘可达（自动聚焦面板）。
 */
import './ui-icon.js';

const STYLES = `
:host{display:contents}
.backdrop{
  position:fixed;inset:0;z-index:var(--z-dialog);
  display:flex;align-items:center;justify-content:center;
  padding:var(--spacing-4);
  background:hsl(var(--foreground) / .5);
  animation:nova-fade-in var(--transition);
}
.panel{
  width:100%;max-width:420px;max-height:85vh;overflow-y:auto;
  background:hsl(var(--popover));color:hsl(var(--popover-foreground));
  border:1px solid hsl(var(--border));border-radius:var(--radius-lg);
  box-shadow:var(--shadow-lg);
  animation:nova-pop var(--transition);
}
.head{
  display:flex;align-items:center;justify-content:space-between;
  padding:var(--spacing-4) var(--spacing-4) var(--spacing-2);
}
.head h2{font-size:var(--text-lg);font-weight:600}
.close{
  display:inline-flex;align-items:center;justify-content:center;
  padding:var(--spacing-1);border-radius:var(--radius-sm);
  color:hsl(var(--muted-foreground));
}
.close:hover{background:hsl(var(--accent));color:hsl(var(--foreground))}
.body{padding:var(--spacing-2) var(--spacing-4)}
.footer{
  display:flex;justify-content:flex-end;gap:var(--spacing-2);
  padding:var(--spacing-2) var(--spacing-4) var(--spacing-4);
}
`;

export class UiDialog extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="backdrop" part="backdrop">
        <div class="panel" role="dialog" aria-modal="true" tabindex="-1">
          <div class="head">
            <h2><slot name="header"></slot></h2>
            <button class="close" type="button" aria-label="close"><ui-icon name="x" size="16"></ui-icon></button>
          </div>
          <div class="body"><slot></slot></div>
          <div class="footer"><slot name="footer"></slot></div>
        </div>
      </div>
    `;
    this.shadowRoot.querySelector('.close').addEventListener('click', () => this.close());
    this.shadowRoot.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target.classList.contains('backdrop')) this.close();
    });
    this._onKey = (e) => {
      if (e.key === 'Escape') this.close();
    };
  }

  open() {
    if (!this.isConnected) {
      document.body.appendChild(this);
    }
    this.shadowRoot.querySelector('.panel')?.focus();
    document.addEventListener('keydown', this._onKey);
  }

  close() {
    document.removeEventListener('keydown', this._onKey);
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    if (this.parentElement) this.remove();
  }

  /** 设置标题 */
  set title(value) {
    const h = this.shadowRoot?.querySelector('h2');
    if (h) h.textContent = value;
  }
}

if (!customElements.get('ui-dialog')) customElements.define('ui-dialog', UiDialog);
