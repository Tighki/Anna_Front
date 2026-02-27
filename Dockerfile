# ============================================================
# Stage 1: Build React
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps 2>/dev/null || npm install --legacy-peer-deps

COPY . .
RUN npm run build

# ============================================================
# Stage 2: Serve static (без nginx — через serve)
# ============================================================
FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/build ./build
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

ENV PORT=4000
EXPOSE 4000

# При старте: entrypoint генерирует build/config.js из ENV, затем serve
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["sh", "-c", "serve -s build -l ${PORT:-4000}"]
