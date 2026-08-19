/**
 * 前后端共享常量（单一真源）。
 * 前端经 `/shared/constants.js`，后端经相对路径引用。
 */

export const AUTH_HEADER = 'X-Auth-Password';

export const LANGUAGES = ['zh-CN', 'zh-TW', 'en'];

export const THEME_MODES = ['system', 'light', 'dark'];

/** app_settings 键名（domain:subject[:field]） */
export const SETTING_KEYS = {
  display: 'settings:display',
  profile: 'settings:profile',
  authPasswordHash: 'settings:auth:password_hash',
  authSessionDefault: 'settings:auth:session_default',
  migrationVersion: 'settings:migrations:version',
};

export const DEFAULT_SESSION = '24h';

/** 会话时长选项（毫秒） */
export const SESSION_DURATIONS = {
  '4h': 4 * 60 * 60 * 1000,
  '8h': 8 * 60 * 60 * 1000,
  '12h': 12 * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '14d': 14 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
  '90d': 90 * 24 * 60 * 60 * 1000,
  'until-browser': 365 * 24 * 60 * 60 * 1000,
};

/** 会话时长 UI 分组顺序 */
export const SESSION_HOURS = ['4h', '8h', '12h', '24h'];
export const SESSION_DAYS = ['7d', '14d', '30d', '90d'];
export const SESSION_UNTIL_BROWSER = 'until-browser';

/** 体积预算（gzip，字节） */
export const BUDGET = {
  firstScreenJs: 40 * 1024,
  moduleChunk: 15 * 1024,
  criticalCss: 8 * 1024,
};
