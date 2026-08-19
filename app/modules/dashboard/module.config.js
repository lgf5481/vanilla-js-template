/**
 * dashboard 模块清单（ModuleManifest）。
 */
export const dashboard = {
  id: 'dashboard',
  icon: 'dashboard',
  order: 10,
  i18nNamespace: 'dashboard',
  localeUrl: '/app/modules/dashboard/locales/{lang}.json',
  loadRoot: () => import('./index.js'),
  submodules: [],
};
