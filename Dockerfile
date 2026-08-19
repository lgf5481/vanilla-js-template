# 零第三方运行时依赖，仅基于 Node 官方镜像。
# 本地 SQLite 需持久卷挂载 /app/data；生产默认走 Turso（见 README 环境变量）。
FROM node:22-alpine

WORKDIR /app

# 只复制运行所需文件（无 node_modules 需要安装）
COPY package.json ./
COPY index.html ./
COPY app ./app
COPY server ./server
COPY shared ./shared
COPY public ./public

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "--disable-warning=ExperimentalWarning", "server/adapters/node.entry.js"]
