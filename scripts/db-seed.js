/**
 * 演示数据写入：先确保迁移已执行，再写入若干示例笔记与标签。
 * 用法：node scripts/db-seed.js（等价于 just db:seed）。
 */
import { loadEnv } from './lib/env.js';
import { runMigrations } from '../server/db/migrate.js';
import { resolveAdapter } from '../server/db/resolver.js';
import { NOTES_QUERIES } from '../server/db/query/notes.queries.js';

async function main() {
  const rawEnv = loadEnv();
  const env = { ...rawEnv, NODE_ENV: rawEnv.NODE_ENV || 'development' };

  await runMigrations(env);

  const db = await resolveAdapter(env);
  const now = new Date().toISOString();
  const samples = [
    { title: '欢迎使用 Nova', content: '这是第一篇演示笔记。试试新建、编辑、删除，以及标签筛选。', tags: ['开始', '指南'] },
    { title: '架构速记', content: '零第三方依赖、Web Components、同构后端，一份代码部署四平台。', tags: ['架构'] },
    { title: '待办清单', content: '配置 Turso、接入部署、补齐测试用例。', tags: ['待办'] },
  ];

  for (const sample of samples) {
    const result = await db.execute(NOTES_QUERIES.insert, [sample.title, sample.content, now, now]);
    const noteId = Number(result.lastInsertRowid);
    for (const name of sample.tags) {
      let tag = (await db.query(NOTES_QUERIES.getTagByName, [name]))[0];
      if (!tag) {
        const tagResult = await db.execute(NOTES_QUERIES.insertTag, [name]);
        tag = { id: Number(tagResult.lastInsertRowid) };
      }
      await db.execute(NOTES_QUERIES.addBinding, [noteId, tag.id]);
    }
  }

  await db.close();
  console.log('[db] 已写入演示数据。');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
