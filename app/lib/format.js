/**
 * 前端纯函数格式化工具（无 DOM 依赖）。
 */

const nf = new Intl.NumberFormat();

/** 数字千分位 */
export function formatNumber(n) {
  return nf.format(n);
}

/** 相对时间（如 "3 分钟前"） */
export function formatRelativeTime(iso, lang = 'zh-CN') {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return lang.startsWith('zh') ? '刚刚' : 'just now';
  if (min < 60) return lang.startsWith('zh') ? `${min} 分钟前` : `${min}m ago`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return lang.startsWith('zh') ? `${hours} 小时前` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return lang.startsWith('zh') ? `${days} 天前` : `${days}d ago`;
  return new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(date);
}

/** 字节 -> 人类可读 */
export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

/** 截断文本 */
export function truncate(str, max = 120) {
  return str.length > max ? `${str.slice(0, max)}…` : str;
}
