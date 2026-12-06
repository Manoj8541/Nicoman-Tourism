# ==============================================================================
#  NICOMAN TOURISM — MULTI-STAGE PRODUCTION DOCKERFILE
# ==============================================================================
#  Builds booking-demo + main client, installs production-only backend deps
#  from the unified root package.json, and runs Express on Node 22 Alpine.
# ==============================================================================

# ── STAGE 1: Build Frontend Assets ───────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Install frontend dependencies cleanly with lockfiles
COPY client/package*.json ./client/
COPY booking-demo/package*.json ./booking-demo/
RUN npm --prefix client ci && npm --prefix booking-demo ci

# Copy frontend source and root build coordinator
COPY build.js ./
COPY client ./client
COPY booking-demo ./booking-demo

# Compile booking-demo and main client, merging into client/dist
RUN node build.js

# ── STAGE 2: Install Production Backend Dependencies ─────────────────────────
FROM node:22-alpine AS prod-deps

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ── STAGE 3: Lightweight Production Runtime ──────────────────────────────────
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

RUN apk add --no-cache curl

COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY server ./server
COPY --from=builder /app/client/dist ./client/dist

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

CMD ["node", "server/server.js"]
