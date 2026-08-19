/**
 * `<ui-card>` 卡片容器（Shadow DOM）。
 * 默认内边距遵循"反留白铁律"：--spacing-3；padding="lg" 可切 --spacing-4。
 */

const STYLES = `
:host{display:block}
.card{
  background:hsl(var(--card));color:hsl(var(--card-foreground));
  border:1px solid hsl(var(--border));border-radius:var(--radius-lg);
  box-shadow:var(--shadow-sm);
}
.card[data-padding="md"]{padding:var(--spacing-3)}
.card[data-padding="lg"]{padding:var(--spacing-4)}
.card[data-flat="true"]{box-shadow:none}
`;

export class UiCard extends HTMLElement {
  static get observedAttributes() {
    return ['padding', 'flat'];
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
    const padding = this.getAttribute('padding') || 'md';
    const flat = this.getAttribute('flat') === 'true';
    this.shadowRoot.innerHTML = `<style>${STYLES}</style><div class="card" data-padding="${padding}" data-flat="${flat}"><slot></slot></div>`;
  }
}

if (!customElements.get('ui-card')) customElements.define('ui-card', UiCard);
