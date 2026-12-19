# Multi-stage Dockerfile for Nafas Microservices & API Gateway
FROM node:22-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

# 1. Install dependencies
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

# 2. Build Vite frontend bundle
FROM deps AS builder
COPY . .
RUN npm run build

# 3. Slim runtime image (runs gateway or any microservice via SERVICE_ENTRY)
FROM base AS runner
RUN addgroup --system --gid 1001 nafas && adduser --system --uid 1001 nafas
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/server ./server
COPY --from=builder /app/services ./services
RUN mkdir -p /app/data && chown -R nafas:nafas /app/data

USER nafas
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" || wget -qO- "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["npx", "tsx", "server.ts"]
