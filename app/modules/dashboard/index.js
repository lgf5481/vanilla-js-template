/**
 * dashboard 模块入口：注册视图自定义元素并默认导出标签名。
 */
import { DashboardView } from './components/dashboard-view.js';

if (!customElements.get('dashboard-view')) customElements.define('dashboard-view', DashboardView);

export default 'dashboard-view';
