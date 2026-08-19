/**
 * `<ui-input>` 输入框组件（Shadow DOM，包装原生 input 但视觉走 token）。
 * 暴露 value 读写；转发 input / change 事件。
 */

const STYLES = `
:host{display:block}
label{display:block;font-size:var(--text-sm);font-weight:500;margin-bottom:var(--spacing-2)}
input{
  width:100%;padding:var(--spacing-2) var(--spacing-3);
  font-family:var(--font-sans);font-size:var(--text-sm);line-height:1.4;
  color:hsl(var(--foreground));background:hsl(var(--background));
  border:1px solid hsl(var(--input));border-radius:var(--radius);
  transition:border-color var(--transition-fast),box-shadow var(--transition-fast);
}
input::placeholder{color:hsl(var(--muted-foreground))}
input:focus{outline:none;border-color:hsl(var(--ring));box-shadow:0 0 0 3px hsl(var(--ring) / .15)}
input:disabled{opacity:.5;cursor:not-allowed}
`;

export class UiInput extends HTMLElement {
  static get observedAttributes() {
    return ['type', 'placeholder', 'disabled', 'label', 'name', 'autocomplete', 'required', 'value'];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${STYLES}</style>`;
      this.render(true);
      this.shadowRoot.addEventListener('input', (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent('input', { detail: { value: e.target.value }, bubbles: true, composed: true }));
      });
      this.shadowRoot.addEventListener('change', (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent('change', { detail: { value: e.target.value }, bubbles: true, composed: true }));
      });
    }
  }

  attributeChangedCallback() {
    this.render();
  }

  render(initial = false) {
    if (!this.shadowRoot || (!initial && !this.shadowRoot.querySelector('input'))) return;
    const label = this.getAttribute('label');
    const type = this.getAttribute('type') || 'text';
    const placeholder = this.getAttribute('placeholder') || '';
    const name = this.getAttribute('name') || '';
    const autocomplete = this.getAttribute('autocomplete') || '';
    const disabled = this.hasAttribute('disabled') ? 'disabled' : '';
    const required = this.hasAttribute('required') ? 'required' : '';
    const value = this.getAttribute('value') || '';

    const labelHtml = label ? `<label for="in">${label}</label>` : '';
    this.shadowRoot.innerHTML =
      `<style>${STYLES}</style>${labelHtml}<input id="in" type="${type}" placeholder="${placeholder}" name="${name}" autocomplete="${autocomplete}" ${disabled} ${required} value="${escapeHtml(value)}">`;
  }

  get value() {
    return this.shadowRoot?.querySelector('input')?.value ?? '';
  }

  set value(v) {
    const input = this.shadowRoot?.querySelector('input');
    if (input) input.value = v;
    else this.setAttribute('value', v);
  }

  focus() {
    this.shadowRoot?.querySelector('input')?.focus();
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

if (!customElements.get('ui-input')) customElements.define('ui-input', UiInput);
