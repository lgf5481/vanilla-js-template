/**
 * 应用引导（壳层唯一组装点）：主题 → i18n → 鉴权 → 路由注册 → 渲染 shell / auth。
 * 路由表由模块注册表派生；业务模块不触碰壳层代码。
 */
import { init as initTheme, setMode } from './theme.js';
import * as i18n from './i18n.js';
import * as auth from './auth.js';
import * as router from './router.js';
import { modules, resolve } from '../modules/registry.js';
import { emit, on } from '../lib/event-bus.js';
import { http } from '../lib/fetcher.js';
import '../components/layout/app-shell.js';
import '../components/layout/auth-view.js';

const ROOT_ID = 'app';

let authed = false;
let shellMounted = false;

/* ---------------- i18n ---------------- */

async function initI18n() {
  // 壳层通用文案：common 与 auth 共用同一份文件（按命名空间各自注册）。
  await i18n.registerSource('common', '/app/locales/{lang}.json');
  await i18n.registerSource('auth', '/app/locales/{lang}.json');
  // 模块语言包：骨架阶段随引导一并加载，保证侧边栏首屏即显示菜单文案。
  await Promise.all(modules.map((m) => i18n.registerSource(m.i18nNamespace, m.localeUrl)));
}

/* ---------------- 鉴权视图 ---------------- */

async function renderAuth() {
  authed = false;
  shellMounted = false;
  document.getElementById(ROOT_ID).innerHTML = '<auth-view></auth-view>';
  const view = document.querySelector('auth-view');
  let mode = 'setup';
  try {
    const { configured } = await http.post('/auth/status', {});
    mode = configured ? 'login' : 'setup';
  } catch {
    /* 后端不可达时按首次设置处理 */
  }
  view?.setAttribute('mode', mode);
}

/* ---------------- 壳层视图 ---------------- */

/** 鉴权后恢复持久化的主题 / 语言偏好。 */
async function applyPersistedPrefs() {
  try {
    const display = await http.get('/settings/display');
    if (display?.theme) setMode(display.theme);
    if (display?.lang && display.lang !== i18n.getLang()) {
      await i18n.setLang(display.lang);
    }
  } catch {
    /* 首次运行或后端暂不可用 */
  }
}

function renderShell() {
  shellMounted = true;
  document.getElementById(ROOT_ID).innerHTML = '<app-shell></app-shell>';
  mountRoute();
}

/** 将当前路径对应的模块/子模块视图挂载到 <app-main>。 */
async function mountRoute() {
  const { module, submodule } = resolve(location.pathname);
  if (!module) {
    router.navigate(`/${modules[0].id}`);
    return;
  }
  const main = document.querySelector('app-main');
  if (!main) return;
  try {
    const loader = submodule ? submodule.loadRoot : module.loadRoot;
    const mod = await loader();
    main.innerHTML = `<${mod.default}></${mod.default}>`;
  } catch (err) {
    console.error('[bootstrap] route load failed:', err);
    main.innerHTML = '';
  }
  emit('app:route', { path: location.pathname, module, submodule });
}

/* ---------------- 路由 ---------------- */

async function onRoute() {
  // 未鉴权：保持鉴权页，不响应路由变化（登录成功后按当前路径进入对应模块）。
  if (!authed) return;
  if (!shellMounted) {
    renderShell();
    return;
  }
  await mountRoute();
}

function registerRoutes() {
  for (const m of modules) {
    router.registerRoute(`/${m.id}`, () => onRoute());
    for (const s of m.submodules || []) {
      router.registerRoute(`/${m.id}/${s.id}`, () => onRoute());
    }
  }
}

/* ---------------- 引导入口 ---------------- */

export async function bootstrap() {
  initTheme();
  auth.restore();

  registerRoutes();
  await initI18n();

  // 401 兜底：清凭证并回到鉴权页。
  auth.setUnauthorizedHandler(() => {
    auth.clear();
    renderAuth();
  });

  // 登录/设置密码成功 → 应用偏好并进入壳层。
  document.addEventListener('nova-auth-success', async () => {
    authed = true;
    await applyPersistedPrefs();
    renderShell();
  });

  // 顶栏主题切换 → 立即生效并持久化到后端。
  on('app:theme-change', async (value) => {
    setMode(value);
    try {
      await http.put('/settings/display', { theme: value });
    } catch {
      /* 忽略持久化失败，视觉已生效 */
    }
  });

  // 语言切换后整体重渲染（壳层 + 当前视图），保证文案即时生效。
  i18n.onChange(() => {
    if (authed && shellMounted) renderShell();
  });

  if (auth.isAuthed()) {
    authed = true;
    await applyPersistedPrefs();
  }

  router.start();

  if (!authed) {
    await renderAuth();
  } else if (!router.match(location.pathname)) {
    router.navigate(`/${modules[0].id}`);
  }
}

bootstrap();
