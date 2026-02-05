# ============================================
# Frontend Build Stage
# ============================================
FROM node:20-alpine AS frontend-build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ============================================
# Frontend Production Stage
# ============================================
FROM nginx:alpine AS frontend

COPY --from=frontend-build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# ============================================
# Backend Stage
# ============================================
FROM node:20-alpine AS backend

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY backend ./backend

EXPOSE 3060

CMD ["node", "backend/server.js"]
