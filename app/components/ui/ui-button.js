/**
 * `<ui-button>` 按钮组件（Shadow DOM，只消费 token）。
 * variant: primary | secondary | outline | ghost | destructive
 * size: sm | md | lg | icon
 */

const STYLES = `
:host{display:inline-flex}
:host([block]){display:flex;width:100%}
:host([block]) button{width:100%}
button{
  display:inline-flex;align-items:center;justify-content:center;gap:var(--spacing-2);
  font-family:var(--font-sans);font-weight:500;font-size:var(--text-sm);
  border:1px solid transparent;border-radius:var(--radius);
  padding:var(--spacing-2) var(--spacing-4);
  background:hsl(var(--primary));color:hsl(var(--primary-foreground));
  cursor:pointer;transition:opacity var(--transition-fast),background var(--transition-fast);
  line-height:1;
}
button:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}
button:disabled{opacity:.5;cursor:not-allowed}
button[data-variant="secondary"]{background:hsl(var(--secondary));color:hsl(var(--secondary-foreground))}
button[data-variant="outline"]{background:transparent;border-color:hsl(var(--border));color:hsl(var(--foreground))}
button[data-variant="outline"]:hover{background:hsl(var(--accent))}
button[data-variant="ghost"]{background:transparent;color:hsl(var(--foreground))}
button[data-variant="ghost"]:hover{background:hsl(var(--accent))}
button[data-variant="destructive"]{background:hsl(var(--destructive));color:hsl(var(--destructive-foreground))}
button[data-size="sm"]{padding:var(--spacing-1) var(--spacing-3);font-size:var(--text-xs)}
button[data-size="lg"]{padding:var(--spacing-3) var(--spacing-6);font-size:var(--text-base)}
button[data-size="icon"]{padding:var(--spacing-2);border-radius:var(--radius)}
`;

export class UiButton extends HTMLElement {
  static get observedAttributes() {
    return ['disabled', 'variant', 'size', 'type', 'block'];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${STYLES}</style>`;
    }
    this.render();
    this.shadowRoot.querySelector('button')?.addEventListener('click', (e) => {
      if (this.disabled) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    if (!this.shadowRoot) return;
    const variant = this.getAttribute('variant') || 'primary';
    const size = this.getAttribute('size') || 'md';
    const type = this.getAttribute('type') || 'button';
    const disabled = this.hasAttribute('disabled');
    const btn = this.shadowRoot.querySelector('button');
    if (!btn) {
      this.shadowRoot.innerHTML = `<style>${STYLES}</style><button><slot></slot></button>`;
    }
    const el = this.shadowRoot.querySelector('button');
    el.dataset.variant = variant;
    el.dataset.size = size;
    el.type = type;
    el.disabled = disabled;
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(v) {
    this.toggleAttribute('disabled', Boolean(v));
  }
}

if (!customElements.get('ui-button')) customElements.define('ui-button', UiButton);
