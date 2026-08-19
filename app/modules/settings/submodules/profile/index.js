/**
 * settings / profile 子模块入口。
 */
import { ProfileView } from './profile-view.js';

if (!customElements.get('profile-view')) customElements.define('profile-view', ProfileView);

export default 'profile-view';
