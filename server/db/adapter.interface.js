/**
 * DBAdapter 接口契约（仅 JSDoc 描述，非实现）。
 * 三个实现见 server/db/adapters/{sqlite,d1,turso}.adapter.js。
 * 所有方法返回统一的"行对象数组 / changes 计数"形状，业务层无感知差异。
 *
 * @typedef {Object} DBAdapter
 * @property {(sql: string, params?: any[]) => Promise<Object[]>} query    查询，返回行对象数组
 * @property {(sql: string, params?: any[]) => Promise<{changes:number, lastInsertRowid?:number}>} execute 写操作
 * @property {(fn:(tx: DBAdapter)=>Promise<void>) => Promise<void>} transaction 事务
 * @property {() => Promise<void>} close                                 释放连接
 */
