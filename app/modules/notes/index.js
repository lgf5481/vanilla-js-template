/**
 * notes 模块入口：注册视图自定义元素并默认导出标签名。
 */
import { NotesView } from './components/notes-view.js';

if (!customElements.get('notes-view')) customElements.define('notes-view', NotesView);

export default 'notes-view';
