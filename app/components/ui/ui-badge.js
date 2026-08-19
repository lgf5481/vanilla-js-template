/**
 * `<ui-badge>` 徽标组件（Shadow DOM）。
 * variant: default | outline | success | warning | destructive | info
 */

const STYLES = `
:host{display:inline-flex}
.badge{
  display:inline-flex;align-items:center;gap:var(--spacing-1);
  padding:var(--spacing-1) var(--spacing-3);
  border-radius:var(--radius-full);
  font-size:var(--text-xs);font-weight:500;line-height:1.4;
  background:hsl(var(--secondary));color:hsl(var(--secondary-foreground));
  border:1px solid transparent;
}
.badge[data-variant="outline"]{background:transparent;border-color:hsl(var(--border));color:hsl(var(--muted-foreground))}
.badge[data-variant="success"]{background:hsl(var(--success) / .15);color:hsl(var(--success))}
.badge[data-variant="warning"]{background:hsl(var(--warning) / .15);color:hsl(var(--warning))}
.badge[data-variant="destructive"]{background:hsl(var(--destructive) / .15);color:hsl(var(--destructive))}
.badge[data-variant="info"]{background:hsl(var(--info) / .15);color:hsl(var(--info))}
`;

export class UiBadge extends HTMLElement {
  static get observedAttributes() {
    return ['variant'];
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    if (!this.shadowRoot) return;
    const variant = this.getAttribute('variant') || 'default';
    this.shadowRoot.innerHTML =
      `<style>${STYLES}</style><span class="badge" data-variant="${variant}"><slot></slot></span>`;
  }
}

if (!customElements.get('ui-badge')) customElements.define('ui-badge', UiBadge);
