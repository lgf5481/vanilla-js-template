/**
 * 极简 i18n：按命名空间合并消息，点路径取值。
 * 语言包随模块懒加载；语言切换时重载所有已注册的命名空间源。
 */

const state = {
  lang: 'zh-CN',
  messages: {}, // namespace -> { key: value }
  sources: new Map(), // namespace -> url 模板（含 {lang} 占位符）
  listeners: new Set(),
};

/** 当前语言 */
export function getLang() {
  return state.lang;
}

/**
 * 注册一个命名空间的语言包来源（URL 模板，`{lang}` 会被替换）。
 * 注册后立即按当前语言拉取一次。
 */
export function registerSource(namespace, urlTemplate) {
  state.sources.set(namespace, urlTemplate);
  return loadCurrent(namespace);
}

/** 按当前语言拉取并合并某命名空间 */
export async function loadCurrent(namespace) {
  const url = state.sources.get(namespace);
  if (!url) return;
  return loadLocale(namespace, url.replace('{lang}', state.lang));
}

/** 同步合并一组消息（无需网络时使用） */
export function registerMessages(namespace, messages) {
  const prev = state.messages[namespace] || {};
  state.messages[namespace] = { ...prev, ...messages };
  notify();
}

async function loadLocale(namespace, url) {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`locale ${url} -> ${res.status}`);
    const data = await res.json();
    registerMessages(namespace, data[namespace] ?? data);
  } catch (err) {
    console.warn('[i18n]', err.message);
  }
}

/**
 * 切换语言并重载所有已注册命名空间。
 * @param {string} lang
 */
export async function setLang(lang) {
  state.lang = lang;
  await Promise.all([...state.sources.keys()].map((ns) => loadCurrent(ns)));
  notify();
}

/**
 * 点路径取文案，支持 `{key}` 插值。
 * @param {string} key 例如 `common.save` / `dashboard.title`
 * @param {Record<string, string|number>} [params]
 */
export function t(key, params) {
  let node = state.messages;
  for (const seg of key.split('.')) {
    if (node == null) break;
    node = node[seg];
  }
  let str = typeof node === 'string' ? node : key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

/** 语言变化监听 */
export function onChange(fn) {
  state.listeners.add(fn);
  return () => state.listeners.delete(fn);
}

function notify() {
  for (const fn of [...state.listeners]) {
    try {
      fn(state.lang);
    } catch (err) {
      console.error('[i18n] listener error', err);
    }
  }
}
