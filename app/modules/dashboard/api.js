/**
 * dashboard 模块 API 封装（只依赖统一 fetcher，不 import 其它模块）。
 */
import { http } from '../../lib/fetcher.js';

export const dashboardApi = {
  /** 概览统计（含最近笔记） */
  stats: () => http.get('/dashboard/stats'),
};
