/**
 * `<ui-tabs>` 受控标签栏（Shadow DOM）。
 * 用法：el.tabs = [{value,label}...]；el.value 读写；切换派发 change。
 * 键盘可达：左右方向键在标签间移动。
 */

const STYLES = `
:host{display:block}
.nav{
  display:inline-flex;align-items:center;gap:var(--spacing-1);
  padding:var(--spacing-1);background:hsl(var(--muted));
  border-radius:var(--radius);
}
.tab{
  padding:var(--spacing-2) var(--spacing-3);
  border-radius:var(--radius-sm);font-size:var(--text-sm);font-weight:500;
  color:hsl(var(--muted-foreground));cursor:pointer;white-space:nowrap;
}
.tab:hover{color:hsl(var(--foreground))}
.tab[aria-selected="true"]{background:hsl(var(--background));color:hsl(var(--foreground));box-shadow:var(--shadow-sm)}
.tab:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}
`;

export class UiTabs extends HTMLElement {
  #tabs = [];
  #value = '';

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  get tabs() {
    return this.#tabs;
  }

  set tabs(list) {
    this.#tabs = Array.isArray(list) ? list : [];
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
    this.shadowRoot.innerHTML = `<style>${STYLES}</style><div class="nav" role="tablist"></div>`;
    const nav = this.shadowRoot.querySelector('.nav');
    this.#tabs.forEach((tab, i) => {
      const btn = document.createElement('button');
      btn.className = 'tab';
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(tab.value === this.#value));
      btn.dataset.index = String(i);
      btn.textContent = tab.label;
      btn.addEventListener('click', () => this.select(tab.value));
      btn.addEventListener('keydown', (e) => this.onKeydown(e, i));
      nav.appendChild(btn);
    });
  }

  onKeydown(e, i) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next = e.key === 'ArrowRight' ? (i + 1) % this.#tabs.length : (i - 1 + this.#tabs.length) % this.#tabs.length;
    const btns = this.shadowRoot.querySelectorAll('.tab');
    btns[next]?.focus();
  }

  select(value) {
    this.#value = value;
    this.render();
    this.dispatchEvent(new CustomEvent('change', { detail: { value }, bubbles: true, composed: true }));
  }
}

if (!customElements.get('ui-tabs')) customElements.define('ui-tabs', UiTabs);
