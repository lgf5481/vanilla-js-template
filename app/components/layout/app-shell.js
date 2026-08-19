/**
 * `<app-shell>` —— 应用骨架，固定挂载 header + sidebar + main 三区域。
 * 网格布局由 utilities.css 提供（light DOM）。
 */
import './app-header.js';
import './app-sidebar.js';
import './app-main.js';

export class AppShell extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('app-header')) return; // 幂等
    this.append(
      document.createElement('app-header'),
      document.createElement('app-sidebar'),
      document.createElement('app-main'),
    );
  }
}

if (!customElements.get('app-shell')) customElements.define('app-shell', AppShell);
