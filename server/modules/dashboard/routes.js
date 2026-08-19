/**
 * dashboard 模块路由：概览统计（只读 GET，建议设置 Cache-Control，见 ARCHITECTURE 4.7）。
 */
import { dashboardStats } from './service.js';

export function registerDashboardRoutes(router) {
  router.add('GET', '/api/dashboard/stats', async (ctx) => {
    const data = await dashboardStats(ctx);
    return ctx.json(data, 200, {
      'Cache-Control': 'public, max-age=10, stale-while-revalidate=30',
    });
  });
}
