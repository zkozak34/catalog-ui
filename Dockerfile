# syntax=docker/dockerfile:1

# ---- Bağımlılıklar ----
FROM node:24-alpine AS deps
RUN apk add --no-cache libc6-compat && npm install -g pnpm@12.23.0
WORKDIR /app
# postinstall `prisma generate` çalıştırır; şema ve config bu yüzden önce kopyalanır
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
RUN pnpm install --frozen-lockfile

# ---- Build ----
FROM deps AS builder
# NEXT_PUBLIC_* değerleri build sırasında koda gömülür
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN pnpm build

# ---- Araçlar: migration ve seed (compose "migrate" servisi) ----
FROM builder AS tools
CMD ["pnpm", "exec", "prisma", "migrate", "deploy"]

# ---- Çalıştırma ----
FROM node:24-alpine AS runner
# Güvenlik: paketleri güncelle; çalışma zamanında gerekmeyen npm/yarn/corepack'i kaldır
# (CVE taramalarında en sık bunların gömülü bağımlılıkları çıkar)
RUN apk upgrade --no-cache && apk add --no-cache libc6-compat \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
       /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn* /opt/yarn* \
       /usr/local/include/node
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    UPLOAD_DIR=/data/uploads
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs \
    && mkdir -p /data/uploads/images /data/uploads/pdfs \
    && chown -R nextjs:nodejs /data
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
