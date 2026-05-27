FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY shared/package.json ./shared/
COPY backend/package.json ./backend/
COPY prisma ./prisma/
RUN npm install
COPY shared ./shared
COPY backend ./backend
RUN npm run build --workspace=shared
RUN npx prisma generate
RUN npm run build --workspace=backend

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/package.json ./backend/
COPY --from=builder /app/shared/dist ./shared/dist
COPY --from=builder /app/prisma ./prisma
ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "backend/dist/index.js"]
