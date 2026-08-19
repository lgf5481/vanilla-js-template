/**
 * settings 模块入口：根视图为设置首页（子模块卡片入口）。
 */
import { SettingsView } from './components/settings-view.js';

if (!customElements.get('settings-view')) customElements.define('settings-view', SettingsView);

export default 'settings-view';
