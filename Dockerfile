# ============================================================================
# rizzzdev — Production Dockerfile (Bun 1.4+ Runtime & Alpine Hardened Non-Root)
# Multi-Stage Build:
#   Stage 1 (builder): Bun 1.4-alpine, install deps, prisma generate, build SvelteKit
#   Stage 2 (runner):  Bun 1.4-alpine, non-root USER bun (UID 1000), TZ=Asia/Jakarta
# ============================================================================

# Stage 1: Build & Dependencies
FROM oven/bun:1.4-alpine AS builder
WORKDIR /app

# Copy dependency definitions and prisma schema
COPY package*.json bun.lock* ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Install dependencies and generate prisma client
RUN bun install --frozen-lockfile
RUN bun x prisma generate

# Copy project source and compile production build
COPY . .
RUN bun run build

# Stage 2: Production Runner (Hardened Non-Root)
FROM oven/bun:1.4-alpine AS runner
WORKDIR /app

# Install curl for healthcheck, tzdata for Asia/Jakarta timezone alignment, and vips for sharp WebP runtime
RUN apk add --no-cache curl tzdata vips

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3001
ENV TZ=Asia/Jakarta
ENV BODY_SIZE_LIMIT=10M

# Siapkan folder uploads dengan izin kepemilikan user bun (UID 1000)
RUN mkdir -p /app/uploads && chown -R bun:bun /app/uploads

# Beralih ke non-root user bun (UID 1000)
USER bun

# Salin artifak hasil build, prisma, dan modul yang dibutuhkan
COPY --chown=bun:bun --from=builder /app/package*.json /app/bun.lock* ./
COPY --chown=bun:bun --from=builder /app/node_modules ./node_modules
COPY --chown=bun:bun --from=builder /app/build ./build
COPY --chown=bun:bun --from=builder /app/prisma ./prisma
COPY --chown=bun:bun --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --chown=bun:bun --from=builder /app/src/lib/db ./src/lib/db
COPY --chown=bun:bun --from=builder /app/src/lib/data ./src/lib/data
COPY --chown=bun:bun --from=builder /app/tsconfig.json ./tsconfig.json

EXPOSE 3001

CMD ["bun", "build/index.js"]
