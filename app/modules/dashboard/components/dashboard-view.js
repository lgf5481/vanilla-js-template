/**
 * `<dashboard-view>` —— 仪表盘：概览统计 + 最近笔记（两个标签页）。
 * 信息卡片遵循"反留白铁律"：默认 --spacing-3、数值配图标、空状态有图标+引导。
 */
import { t } from '../../../core/i18n.js';
import { navigate } from '../../../core/router.js';
import { dashboardStore } from '../store.js';
import { dashboardApi } from '../api.js';
import { formatNumber, formatBytes, formatRelativeTime } from '../../../lib/format.js';
import '../../../components/ui/ui-card.js';
import '../../../components/ui/ui-icon.js';
import '../../../components/ui/ui-tabs.js';
import '../../../components/ui/ui-badge.js';
import '../../../components/ui/ui-button.js';

const STYLES = `
:host{display:block;max-width:960px;margin:0 auto}
.header{display:flex;flex-direction:column;gap:var(--spacing-2);margin-bottom:var(--spacing-6)}
.header h1{font-size:var(--text-2xl);font-weight:600}
.header p{color:hsl(var(--muted-foreground));font-size:var(--text-sm)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--spacing-4);margin-top:var(--spacing-4)}
.stat{display:flex;align-items:flex-start;gap:var(--spacing-3);padding:var(--spacing-3)}
.stat .icon{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:var(--radius);background:hsl(var(--primary) / .08);color:hsl(var(--primary))}
.stat .num{font-size:var(--text-2xl);font-weight:600;line-height:1.2}
.stat .label{font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
.recent{display:flex;flex-direction:column;gap:var(--spacing-3);margin-top:var(--spacing-4)}
.note{display:flex;align-items:center;justify-content:space-between;gap:var(--spacing-3);padding:var(--spacing-3)}
.note .title{font-size:var(--text-sm);font-weight:500}
.note .time{font-size:var(--text-xs);color:hsl(var(--muted-foreground))}
.empty{display:flex;flex-direction:column;align-items:center;gap:var(--spacing-3);padding:var(--spacing-8) var(--spacing-4);text-align:center;color:hsl(var(--muted-foreground))}
.empty ui-icon{opacity:.5}
.empty p{font-size:var(--text-sm)}
`;

export class DashboardView extends HTMLElement {
  #unsub = null;

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${STYLES}</style>
      <div class="header">
        <h1>${t('dashboard.title')}</h1>
        <p>${t('dashboard.subtitle')}</p>
      </div>
      <div class="tabbar"></div>
      <div class="content"></div>
    `;
    this.#unsub = dashboardStore.subscribe(() => this.render());
    this.renderTabs();
    this.load();
  }

  disconnectedCallback() {
    this.#unsub?.();
  }

  renderTabs() {
    const tabs = this.shadowRoot.querySelector('.tabbar');
    tabs.innerHTML = '';
    const el = document.createElement('ui-tabs');
    el.tabs = [
      { value: 'overview', label: t('dashboard.overview') },
      { value: 'recent', label: t('dashboard.recent') },
    ];
    el.value = dashboardStore.state.tab;
    el.addEventListener('change', (e) => {
      dashboardStore.set({ tab: e.detail.value });
    });
    tabs.appendChild(el);
  }

  async load() {
    if (dashboardStore.state.stats) return;
    dashboardStore.set({ loading: true, error: null });
    try {
      const stats = await dashboardApi.stats();
      dashboardStore.set({ stats, loading: false });
    } catch (err) {
      dashboardStore.set({ error: err.message, loading: false });
    }
  }

  render() {
    const content = this.shadowRoot?.querySelector('.content');
    if (!content) return;
    const { tab, stats, loading } = dashboardStore.state;
    if (tab === 'recent') return this.renderRecent(content, stats, loading);
    this.renderOverview(content, stats, loading);
  }

  renderOverview(content, stats, loading) {
    if (loading || !stats) {
      content.innerHTML = `<div class="stats"><ui-card><div class="stat"><span class="icon"><ui-icon name="notes" size="16"></ui-icon></span><div><div class="num">…</div><div class="label">${t('dashboard.stats.notes')}</div></div></div></ui-card></div>`;
      return;
    }
    const cards = [
      { icon: 'notes', num: formatNumber(stats.notesCount), label: t('dashboard.stats.notes') },
      { icon: 'database', num: formatBytes(stats.storageBytes), label: t('dashboard.stats.storage') },
      { icon: 'tag', num: formatNumber(stats.tagCount), label: t('dashboard.stats.tags') },
    ];
    content.innerHTML = `<div class="stats">${cards
      .map(
        (c) => `<ui-card><div class="stat"><span class="icon"><ui-icon name="${c.icon}" size="16"></ui-icon></span><div><div class="num">${c.num}</div><div class="label">${c.label}</div></div></div></ui-card>`,
      )
      .join('')}</div>`;
  }

  renderRecent(content, stats, loading) {
    const notes = stats?.recentNotes || [];
    if (loading) {
      content.innerHTML = `<div class="recent"><ui-card><div class="note"><span class="title">${t('common.loading')}</span></div></ui-card></div>`;
      return;
    }
    if (!notes.length) {
      content.innerHTML = `
        <div class="empty">
          <ui-icon name="inbox" size="32"></ui-icon>
          <p>${t('dashboard.recentEmpty')}</p>
          <ui-button data-go>${t('dashboard.goNotes')}</ui-button>
        </div>`;
      this.shadowRoot.querySelector('.empty ui-button')?.addEventListener('click', () => navigate('/notes'));
      return;
    }
    content.innerHTML = `<div class="recent">${notes
      .map(
        (n) => `<ui-card><div class="note"><span class="title">${escapeHtml(n.title)}</span><span class="time">${formatRelativeTime(n.updated_at)}</span></div></ui-card>`,
      )
      .join('')}</div>`;
  }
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
