/**
 * `<ui-select>` 自研下拉（替换原生 select 默认样式）。
 * 用法：el.options = [{value,label}...]；el.value 读写；选择后派发 change。
 * 键盘可达：Enter/Space 打开、Esc 关闭、方向键导航、Enter 选中。
 */

const STYLES = `
:host{display:inline-block;position:relative;min-width:160px}
.trigger{
  display:flex;align-items:center;justify-content:space-between;gap:var(--spacing-2);
  width:100%;padding:var(--spacing-2) var(--spacing-3);
  background:hsl(var(--background));color:hsl(var(--foreground));
  border:1px solid hsl(var(--input));border-radius:var(--radius);
  font-size:var(--text-sm);cursor:pointer;text-align:left;
}
.trigger:hover{border-color:hsl(var(--ring))}
.trigger:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}
.trigger .placeholder{color:hsl(var(--muted-foreground))}
.trigger ui-icon{color:hsl(var(--muted-foreground));transition:transform var(--transition-fast)}
.menu{
  position:absolute;top:calc(100% + var(--spacing-1));left:0;right:0;z-index:var(--z-dialog);
  background:hsl(var(--popover));color:hsl(var(--popover-foreground));
  border:1px solid hsl(var(--border));border-radius:var(--radius);
  box-shadow:var(--shadow-lg);overflow:hidden;
  animation:nova-pop var(--transition-fast);
}
.option{
  display:flex;align-items:center;justify-content:space-between;
  padding:var(--spacing-2) var(--spacing-3);font-size:var(--text-sm);cursor:pointer;
}
.option:hover{background:hsl(var(--accent))}
.option[aria-selected="true"]{color:hsl(var(--primary))}
`;

export class UiSelect extends HTMLElement {
  #options = [];
  #value = '';
  #open = false;
  #activeIndex = -1;

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${STYLES}</style>`;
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
    const selected = this.#options.find((o) => o.value === this.#value);
    const placeholder = this.getAttribute('placeholder') || '';
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <button class="trigger" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="${this.#open}">
        <span class="${selected ? 'label' : 'placeholder'}">${selected ? escapeHtml(selected.label) : placeholder}</span>
        <ui-icon name="chevron-down" size="16"></ui-icon>
      </button>
    `;
    const trigger = this.shadowRoot.querySelector('.trigger');
    trigger.addEventListener('click', () => this.toggle());
    trigger.addEventListener('keydown', (e) => this.onKeydown(e));
    if (this.#open) this.renderMenu();
  }

  renderMenu() {
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.setAttribute('role', 'listbox');
    this.#options.forEach((opt, i) => {
      const el = document.createElement('div');
      el.className = 'option';
      el.setAttribute('role', 'option');
      el.setAttribute('aria-selected', String(opt.value === this.#value));
      el.dataset.index = String(i);
      el.textContent = opt.label;
      if (opt.value === this.#value) {
        el.innerHTML = `${escapeHtml(opt.label)}<ui-icon name="check" size="14"></ui-icon>`;
      }
      el.addEventListener('click', () => this.select(i));
      el.addEventListener('mouseenter', () => this.setActive(i));
      menu.appendChild(el);
    });
    this.shadowRoot.appendChild(menu);
  }

  toggle() {
    this.#open ? this.close() : this.open();
  }

  open() {
    this.#open = true;
    this.#activeIndex = this.#options.findIndex((o) => o.value === this.#value);
    this.render();
  }

  close() {
    this.#open = false;
    this.render();
  }

  onKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this.#open) return this.open();
      if (e.key === 'ArrowDown') this.setActive((this.#activeIndex + 1) % Math.max(1, this.#options.length));
      else if (this.#activeIndex >= 0) this.select(this.#activeIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.#open) this.setActive((this.#activeIndex - 1 + this.#options.length) % Math.max(1, this.#options.length));
    } else if (e.key === 'Escape') {
      this.close();
    }
  }

  setActive(i) {
    this.#activeIndex = i;
    const items = this.shadowRoot.querySelectorAll('.option');
    items.forEach((el, idx) => el.setAttribute('data-active', String(idx === i)));
  }

  select(i) {
    const opt = this.#options[i];
    if (!opt) return;
    this.#value = opt.value;
    this.close();
    this.dispatchEvent(new CustomEvent('change', { detail: { value: opt.value }, bubbles: true, composed: true }));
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

if (!customElements.get('ui-select')) customElements.define('ui-select', UiSelect);
