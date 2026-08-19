/**
 * `<app-main>` —— 唯一允许滚动的区域，模块视图挂载点。
 * 样式由 app/styles/utilities.css 提供（light DOM）。
 */
export class AppMain extends HTMLElement {
  connectedCallback() {
    // 无额外逻辑：仅作为滚动容器与挂载点。
  }
}

if (!customElements.get('app-main')) customElements.define('app-main', AppMain);
