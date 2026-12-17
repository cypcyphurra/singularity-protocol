# Stage 1: Build static PWA bundle
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

ARG VITE_HUB_URL=https://endpointpulse.net
ENV VITE_HUB_URL=$VITE_HUB_URL

COPY . .
RUN npm run build

# Stage 2: Lightweight zero-dependency Node 20 PWA + Scoreboard API server for Railway
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV DATA_DIR=/app/data

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
RUN mkdir -p /app/data

EXPOSE 8080

CMD ["node", "server/index.mjs"]
