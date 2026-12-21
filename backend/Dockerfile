FROM node:20-alpine

WORKDIR /app

# 国内构建加速，避免云托管构建拉取超时
RUN npm config set registry https://registry.npmmirror.com

COPY package.json ./
RUN npm install --omit=dev

COPY server.mjs ./
COPY lib ./lib
COPY jobs ./jobs
COPY scripts ./scripts
COPY public ./public

ENV NODE_ENV=production
ENV PORT=80
ENV WX_CLOUDRUN=1

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/api/health || exit 1

CMD ["node", "server.mjs"]
