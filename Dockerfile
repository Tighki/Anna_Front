# ============================================================
# Stage 1: Build React
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps 2>/dev/null || npm install --legacy-peer-deps

COPY . .
# Укажите URL бэкенда при сборке: docker build --build-arg REACT_APP_API_URL=https://your-api.com/api .
ARG REACT_APP_API_URL=
ENV REACT_APP_API_URL=${REACT_APP_API_URL}
RUN npm run build

# ============================================================
# Stage 2: Serve static (без nginx — через serve)
# ============================================================
FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/build ./build

ENV PORT=4000
EXPOSE 4000

# serve -s: SPA fallback (все маршруты → index.html)
CMD ["sh", "-c", "serve -s build -l ${PORT:-4000}"]
