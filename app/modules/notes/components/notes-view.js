/**
 * `<notes-view>` —— 笔记列表 + 搜索/标签筛选 + 新建/编辑/删除。
 * 信息卡片遵循"反留白铁律"；空状态有图标 + 引导文案 + 操作按钮。
 */
import { t } from '../../../core/i18n.js';
import { notesStore } from '../store.js';
import { notesApi } from '../api.js';
import { formatRelativeTime } from '../../../lib/format.js';
import { toast } from '../../../components/ui/ui-toast.js';
import { confirmDialog } from '../../../components/ui/ui-confirm.js';
import '../../../components/ui/ui-icon.js';
import '../../../components/ui/ui-button.js';
import '../../../components/ui/ui-card.js';
import '../../../components/ui/ui-badge.js';
import '../../../components/ui/ui-input.js';
import '../../../components/ui/ui-dialog.js';
import '../../../components/ui/ui-select.js';

const STYLES = `
:host{display:block;max-width:960px;margin:0 auto}
.header{display:flex;align-items:flex-end;justify-content:space-between;gap:var(--spacing-4);margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm);margin-top:var(--spacing-2)}
.toolbar{display:flex;align-items:center;gap:var(--spacing-3);margin-bottom:var(--spacing-4)}
.toolbar ui-input{flex:1;max-width:320px}
.list{display:flex;flex-direction:column;gap:var(--spacing-3)}
.note{display:flex;align-items:center;justify-content:space-between;gap:var(--spacing-3);padding:var(--spacing-3);cursor:pointer}
.note:hover{border-color:hsl(var(--ring))}
.note .main{min-width:0}
.note .title{font-size:var(--text-sm);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.note .meta{display:flex;align-items:center;gap:var(--spacing-2);margin-top:var(--spacing-2);flex-wrap:wrap}
.note .time{font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
.empty{display:flex;flex-direction:column;align-items:center;gap:var(--spacing-3);padding:var(--spacing-10) var(--spacing-4);text-align:center;color:hsl(var(--muted-foreground))}
.empty ui-icon{opacity:.5}
.empty p{font-size:var(--text-sm)}
.form{display:flex;flex-direction:column;gap:var(--spacing-4)}
.form textarea{
  width:100%;min-height:140px;resize:vertical;
  padding:var(--spacing-2) var(--spacing-3);
  font-family:var(--font-sans);font-size:var(--text-sm);line-height:1.5;
  color:hsl(var(--foreground));background:hsl(var(--background));
  border:1px solid hsl(var(--input));border-radius:var(--radius);
}
.form textarea:focus{outline:none;border-color:hsl(var(--ring));box-shadow:0 0 0 3px hsl(var(--ring) / .15)}
.form .hint{font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
`;

function splitTags(tags) {
  if (Array.isArray(tags)) return tags.map((s) => String(s).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export class NotesView extends HTMLElement {
  #unsub = null;
  #dialog = null;

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <div class="header">
        <div>
          <h1>${t('notes.title')}</h1>
          <p>${t('notes.subtitle')}</p>
        </div>
        <ui-button data-add><ui-icon name="plus" size="16"></ui-icon>${t('notes.add')}</ui-button>
      </div>
      <div class="toolbar">
        <ui-input data-search></ui-input>
        <ui-select data-tagfilter></ui-select>
      </div>
      <div class="list"></div>
    `;

    this.shadowRoot.querySelector('[data-add]').addEventListener('click', () => this.openEditor(null));
    const search = this.shadowRoot.querySelector('[data-search]');
    search.setAttribute('placeholder', t('notes.searchPlaceholder'));
    search.addEventListener('input', (e) => notesStore.set({ query: e.detail.value }));

    const filter = this.shadowRoot.querySelector('[data-tagfilter]');
    filter.setAttribute('placeholder', t('notes.allTags'));
    filter.addEventListener('change', (e) => notesStore.set({ activeTag: e.detail.value }));

    this.#unsub = notesStore.subscribe(() => this.render());
    this.load();
  }

  disconnectedCallback() {
    this.#unsub?.();
  }

  async load() {
    if (notesStore.state.loading) return;
    notesStore.set({ loading: true, error: null });
    try {
      const [data, tagsData] = await Promise.all([notesApi.list(), notesApi.listTags()]);
      notesStore.set({ notes: data.notes || [], tags: tagsData.tags || [], loading: false });
    } catch (err) {
      notesStore.set({ error: err.message, loading: false });
    }
  }

  filteredNotes() {
    const { notes, query, activeTag } = notesStore.state;
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      const titleMatch = !q || String(n.title).toLowerCase().includes(q);
      const tagMatch = !activeTag || splitTags(n.tags).includes(activeTag);
      return titleMatch && tagMatch;
    });
  }

  render() {
    const list = this.shadowRoot?.querySelector('.list');
    const filter = this.shadowRoot?.querySelector('[data-tagfilter]');
    if (!list) return;

    if (filter) {
      filter.options = [
        { value: '', label: t('notes.allTags') },
        ...notesStore.state.tags.map((tag) => ({ value: tag.name, label: `${tag.name} (${tag.count})` })),
      ];
    }

    const notes = this.filteredNotes();
    if (notesStore.state.loading && !notes.length) {
      list.innerHTML = `<ui-card><div class="note"><span class="title">${t('common.loading')}</span></div></ui-card>`;
      return;
    }

    if (!notes.length) {
      const hasFilter = Boolean(notesStore.state.query || notesStore.state.activeTag);
      list.innerHTML = `
        <div class="empty">
          <ui-icon name="inbox" size="32"></ui-icon>
          <p>${hasFilter ? t('notes.emptyFiltered') : t('notes.empty')}</p>
          ${hasFilter ? '' : `<ui-button data-add-empty><ui-icon name="plus" size="16"></ui-icon>${t('notes.add')}</ui-button>`}
        </div>`;
      list.querySelector('[data-add-empty]')?.addEventListener('click', () => this.openEditor(null));
      return;
    }

    list.innerHTML = notes
      .map((n) => {
        const tags = splitTags(n.tags);
        const badges = tags.map((tag) => `<ui-badge variant="outline">${escapeHtml(tag)}</ui-badge>`).join('');
        return `
          <ui-card>
            <div class="note" data-id="${n.id}">
              <div class="main">
                <div class="title">${escapeHtml(n.title)}</div>
                <div class="meta">
                  <span class="time">${formatRelativeTime(n.updated_at)}</span>
                  ${badges}
                </div>
              </div>
              <ui-icon name="chevron-down" size="16" style="transform:rotate(-90deg);color:hsl(var(--muted-foreground))"></ui-icon>
            </div>
          </ui-card>`;
      })
      .join('');

    list.querySelectorAll('.note').forEach((el) => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.id);
        const note = notesStore.state.notes.find((n) => n.id === id);
        if (note) this.openEditor(note);
      });
    });
  }

  /* ---------------- 编辑器弹窗 ---------------- */

  openEditor(note) {
    this.#dialog?.close();
    const dialog = document.createElement('ui-dialog');
    dialog.title = note ? t('notes.edit') : t('notes.add');
    this.#dialog = dialog;

    const form = document.createElement('div');
    form.className = 'form';

    const title = document.createElement('ui-input');
    title.setAttribute('placeholder', t('notes.titlePlaceholder'));
    title.value = note?.title || '';

    const content = document.createElement('textarea');
    content.setAttribute('placeholder', t('notes.contentPlaceholder'));
    content.value = note?.content || '';

    const tags = document.createElement('ui-input');
    tags.setAttribute('placeholder', t('notes.tagsPlaceholder'));
    tags.value = splitTags(note?.tags).join(', ');

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = t('notes.tagsHint');

    form.append(title, content, tags, hint);
    dialog.appendChild(form);

    const footer = document.createDocumentFragment();
    if (note) {
      const del = document.createElement('ui-button');
      del.setAttribute('variant', 'destructive');
      del.setAttribute('slot', 'footer');
      del.innerHTML = `<ui-icon name="trash" size="16"></ui-icon>${t('notes.delete')}`;
      del.addEventListener('click', async () => {
        const ok = await confirmDialog({
          title: t('notes.delete'),
          message: t('notes.deleteConfirm'),
          confirmText: t('common.confirm'),
          cancelText: t('common.cancel'),
          danger: true,
        });
        if (!ok) return;
        dialog.close();
        await this.removeNote(note.id);
      });
      footer.appendChild(del);
    }

    const save = document.createElement('ui-button');
    save.setAttribute('slot', 'footer');
    save.textContent = t('notes.save');
    save.addEventListener('click', () => this.saveNote(note?.id, title.value, content.value, tags.value, dialog));
    footer.appendChild(save);

    dialog.appendChild(footer);
    dialog.open();
    title.focus();
  }

  async saveNote(id, title, content, tagText, dialog) {
    const payload = {
      title,
      content,
      tags: splitTags(tagText.split(',')),
    };
    if (!payload.title.trim()) {
      toast(t('notes.errorTitle'), { type: 'error' });
      return;
    }
    try {
      if (id) await notesApi.update(id, payload);
      else await notesApi.create(payload);
      dialog.close();
      toast(t('notes.saved'), { type: 'success' });
      await this.load();
    } catch (err) {
      toast(err.message || t('common.loading'), { type: 'error' });
    }
  }

  async removeNote(id) {
    try {
      await notesApi.remove(id);
      toast(t('notes.deleted'), { type: 'success' });
      await this.load();
    } catch (err) {
      toast(err.message, { type: 'error' });
    }
  }
}
