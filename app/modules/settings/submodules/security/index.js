/**
 * settings / security 子模块入口。
 */
import { SecurityView } from './security-view.js';

if (!customElements.get('security-view')) customElements.define('security-view', SecurityView);

export default 'security-view';
