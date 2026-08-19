/**
 * settings 模块 API 封装（只依赖统一 fetcher，不 import 其它模块）。
 */
import { http } from '../../lib/fetcher.js';

export const settingsApi = {
  getDisplay: () => http.get('/settings/display'),
  updateDisplay: (data) => http.put('/settings/display', data),
  getProfile: () => http.get('/settings/profile'),
  updateProfile: (data) => http.put('/settings/profile', data),
  getSecurity: () => http.get('/settings/security'),
  updateSecurity: (data) => http.put('/settings/security', data),
};
