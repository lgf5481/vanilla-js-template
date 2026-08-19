/**
 * `<ui-radio-group>` 单选组（Shadow DOM）。
 * 用法：el.options = [{value,label}...]；el.value 读写；选择派发 change。
 */

const STYLES = `
:host{display:block}
.group{display:flex;flex-wrap:wrap;gap:var(--spacing-2)}
.option{
  display:inline-flex;align-items:center;gap:var(--spacing-2);
  padding:var(--spacing-2) var(--spacing-3);
  border:1px solid hsl(var(--border));border-radius:var(--radius);
  font-size:var(--text-sm);cursor:pointer;background:hsl(var(--background));
  color:hsl(var(--foreground));
}
.option:hover{border-color:hsl(var(--ring))}
.option[aria-checked="true"]{border-color:hsl(var(--primary));background:hsl(var(--primary));color:hsl(var(--primary-foreground))}
.option:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}
`;

export class UiRadioGroup extends HTMLElement {
  #options = [];
  #value = '';

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  get options() {
    return this.#options;
  }

  set options(list) {
    this.#options = Array.isArray(list) ? list : [];
    this.render();
  }

  get value() {
    return this.#value;
  }

  set value(v) {
    this.#value = v;
    this.render();
  }

  render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = `<style>${STYLES}</style><div class="group" role="radiogroup"></div>`;
    const group = this.shadowRoot.querySelector('.group');
    this.#options.forEach((opt) => {
      const el = document.createElement('button');
      el.className = 'option';
      el.type = 'button';
      el.setAttribute('role', 'radio');
      el.setAttribute('aria-checked', String(opt.value === this.#value));
      el.textContent = opt.label;
      el.addEventListener('click', () => this.select(opt.value));
      group.appendChild(el);
    });
  }

  select(value) {
    this.#value = value;
    this.render();
    this.dispatchEvent(new CustomEvent('change', { detail: { value }, bubbles: true, composed: true }));
  }
}

if (!customElements.get('ui-radio-group')) customElements.define('ui-radio-group', UiRadioGroup);
