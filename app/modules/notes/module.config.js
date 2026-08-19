/**
 * notes 模块清单（ModuleManifest）。
 */
export const notes = {
  id: 'notes',
  icon: 'notes',
  order: 20,
  i18nNamespace: 'notes',
  localeUrl: '/app/modules/notes/locales/{lang}.json',
  loadRoot: () => import('./index.js'),
  submodules: [],
};
