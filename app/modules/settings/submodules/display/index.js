/**
 * settings / display 子模块入口。
 */
import { DisplayView } from './display-view.js';

if (!customElements.get('display-view')) customElements.define('display-view', DisplayView);

export default 'display-view';
