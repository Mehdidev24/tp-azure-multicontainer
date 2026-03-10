# ─── Étape 1 : Build (image temporaire, non incluse dans l'image finale) ──
FROM node:20-alpine AS builder

LABEL description="Build du frontend React – TP Azure App Service"

WORKDIR /app

# Copier les dépendances et installer
COPY package*.json ./
RUN npm ci

# Copier le code source et builder
COPY . .

# Variable d'environnement injectée au build
# (sera surchargée par App Settings Azure)
ARG REACT_APP_API_URL=""
ENV REACT_APP_API_URL=$REACT_APP_API_URL

RUN npm run build

# ─── Étape 2 : Serveur de production (Nginx léger) ────────────────────────
FROM nginx:1.25-alpine

LABEL maintainer="Formateur Azure Cloud 2026"
LABEL description="Frontend React – TP Multi-conteneur Azure App Service"

# Copier les fichiers buildés dans le répertoire Nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Configuration Nginx pour une SPA React (gère le routing côté client)
RUN echo 'server { \
  listen 3000; \
  root /usr/share/nginx/html; \
  index index.html; \
  location / { try_files $uri $uri/ /index.html; } \
  location /api { proxy_pass http://api:5000; } \
  location /health { proxy_pass http://api:5000/health; } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s \
  CMD wget -qO- http://localhost:3000 || exit 1

CMD ["nginx", "-g", "daemon off;"]
