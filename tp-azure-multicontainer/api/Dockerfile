# ─── Étape 1 : image de base légère ──────────────────────
FROM node:20-alpine

# Métadonnées
LABEL maintainer="Formateur Azure Cloud 2026"
LABEL description="API REST Node.js – TP Multi-conteneur Azure App Service"

# Répertoire de travail dans le conteneur
WORKDIR /app

# ─── Étape 2 : installer les dépendances ─────────────────
# Copier UNIQUEMENT les fichiers de dépendances en premier
# (exploite le cache Docker : npm install ne re-tourne pas
#  si package.json n'a pas changé)
COPY package*.json ./
RUN npm ci --only=production

# ─── Étape 3 : copier le code source ─────────────────────
COPY . .

# ─── Étape 4 : configuration ──────────────────────────────
# Port exposé (doit correspondre à PORT dans server.js)
EXPOSE 5000

# Variables d'environnement par défaut
# (seront surchargées par les App Settings Azure)
ENV NODE_ENV=production
ENV PORT=5000
ENV REDIS_HOST=redis
ENV REDIS_PORT=6379

# ─── Étape 5 : health check ───────────────────────────────
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

# ─── Étape 6 : commande de démarrage ─────────────────────
CMD ["node", "server.js"]
