/**
 * settings 模块清单（ModuleManifest），含 profile / display / security 三个子模块。
 */
export const settings = {
  id: 'settings',
  icon: 'settings',
  order: 30,
  i18nNamespace: 'settings',
  localeUrl: '/app/modules/settings/locales/{lang}.json',
  loadRoot: () => import('./index.js'),
  submodules: [
    { id: 'profile', icon: 'user', order: 10, loadRoot: () => import('./submodules/profile/index.js') },
    { id: 'display', icon: 'monitor', order: 20, loadRoot: () => import('./submodules/display/index.js') },
    { id: 'security', icon: 'lock', order: 30, loadRoot: () => import('./submodules/security/index.js') },
  ],
};
