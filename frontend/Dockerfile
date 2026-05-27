FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY shared/package.json ./shared/
COPY frontend/package.json ./frontend/
RUN npm install
COPY shared ./shared
COPY frontend ./frontend
RUN npm run build --workspace=shared
RUN npm run build --workspace=frontend

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/frontend/.next/standalone ./
COPY --from=builder /app/frontend/.next/static ./frontend/.next/static
COPY --from=builder /app/frontend/public ./frontend/public
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "frontend/server.js"]
