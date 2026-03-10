# 🚀 TP Azure App Service – Application Multi-Conteneur

> **Formation Azure Cloud 2026 – Filière DEVOWFS**  
> TP : Déployer une application multi-conteneur sur Azure App Service

---

## 📋 Description du projet

Application **TaskManager** — gestionnaire de tâches composé de **3 services** :

| Service | Technologie | Port | Rôle |
|---------|-------------|------|------|
| `frontend` | React 18 + Nginx | 3000 | Interface utilisateur |
| `api` | Node.js 20 + Express | 5000 | API REST (CRUD tâches) |
| `redis` | Redis 7 Alpine | 6379 | Cache et persistance |

---

## 🏗️ Structure du projet

```
tp-azure-multicontainer/
├── frontend/
│   ├── src/
│   │   ├── App.jsx          ← Composant principal React
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   ├── Dockerfile           ← Multi-stage build (Node → Nginx)
│   ├── .dockerignore
│   └── package.json
├── api/
│   ├── server.js            ← API REST (Express + Redis)
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
├── redis/
│   └── redis.conf           ← Configuration Redis (optionnelle)
├── docker-compose.yml       ← Test LOCAL (avec build)
├── docker-compose.azure.yml ← Déploiement AZURE (sans build)
├── .gitignore
└── README.md
```

---

## 🖥️ Test en local

### Prérequis
- Docker Desktop ≥ 24.x
- `docker compose` v2 disponible
- Node.js 20 LTS (pour le développement sans Docker)

### Démarrer tous les services

```bash
# Cloner le dépôt
git clone https://github.com/[formateur]/tp-azure-multicontainer.git
cd tp-azure-multicontainer

# Démarrer (build + run)
docker compose up --build

# En arrière-plan
docker compose up --build -d
```

### Accès

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Interface React |
| http://localhost:5000/health | Santé de l'API |
| http://localhost:5000/api/tasks | Liste des tâches (JSON) |

### Commandes utiles

```bash
# Voir les logs de tous les services
docker compose logs -f

# Logs d'un seul service
docker compose logs -f api

# Statut des conteneurs
docker compose ps

# Arrêter et supprimer les conteneurs
docker compose down

# Arrêter et supprimer les volumes (⚠️ efface les données Redis)
docker compose down -v
```

---

## ☁️ Déploiement sur Azure App Service

### Étape 1 — Créer l'Azure Container Registry

```bash
az group create --name rg-tp-multicontainer --location francecentral

az acr create \
  --resource-group rg-tp-multicontainer \
  --name acrtp[INITIALES] \
  --sku Basic

az acr update --name acrtp[INITIALES] --admin-enabled true
```

### Étape 2 — Build & Push des images

```bash
# Se connecter à ACR
az acr login --name acrtp[INITIALES]

# Frontend
docker build -t acrtp[INITIALES].azurecr.io/frontend:v1 ./frontend/
docker push acrtp[INITIALES].azurecr.io/frontend:v1

# API
docker build -t acrtp[INITIALES].azurecr.io/api:v1 ./api/
docker push acrtp[INITIALES].azurecr.io/api:v1

# Vérifier
az acr repository list --name acrtp[INITIALES]
```

> **Alternative rapide (sans Docker local) :**
> ```bash
> az acr build --registry acrtp[INITIALES] --image frontend:v1 ./frontend/
> az acr build --registry acrtp[INITIALES] --image api:v1 ./api/
> ```

### Étape 3 — Préparer docker-compose.azure.yml

Éditer `docker-compose.azure.yml` et remplacer `[INITIALES]` par vos initiales.

### Étape 4 — Créer la Web App

```bash
# App Service Plan B2 Linux
az appservice plan create \
  --name asp-multi-tp \
  --resource-group rg-tp-multicontainer \
  --sku B2 --is-linux

# Web App multi-conteneur
ACR_PASSWORD=$(az acr credential show --name acrtp[INITIALES] --query passwords[0].value -o tsv)

az webapp create \
  --resource-group rg-tp-multicontainer \
  --plan asp-multi-tp \
  --name webapp-multi-[INITIALES] \
  --multicontainer-config-type compose \
  --multicontainer-config-file docker-compose.azure.yml

# Configurer les credentials ACR
az webapp config container set \
  --name webapp-multi-[INITIALES] \
  --resource-group rg-tp-multicontainer \
  --docker-registry-server-url https://acrtp[INITIALES].azurecr.io \
  --docker-registry-server-user acrtp[INITIALES] \
  --docker-registry-server-password $ACR_PASSWORD
```

### Étape 5 — Configurer les App Settings

```bash
az webapp config appsettings set \
  --resource-group rg-tp-multicontainer \
  --name webapp-multi-[INITIALES] \
  --settings \
    NODE_ENV=production \
    PORT=5000 \
    REDIS_HOST=redis \
    REDIS_PORT=6379
```

### Étape 6 — Vérifier les logs

```bash
# Activer les logs
az webapp log config \
  --name webapp-multi-[INITIALES] \
  --resource-group rg-tp-multicontainer \
  --docker-container-logging filesystem

# Flux en temps réel
az webapp log tail \
  --name webapp-multi-[INITIALES] \
  --resource-group rg-tp-multicontainer
```

---

## 🗑️ Nettoyage (OBLIGATOIRE après le TP)

```bash
az group delete --name rg-tp-multicontainer --yes --no-wait
```

---

## 📡 Endpoints de l'API

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/health` | Santé de l'API + statut Redis |
| GET | `/api/tasks` | Lister toutes les tâches |
| POST | `/api/tasks` | Créer une tâche `{ title, description }` |
| PATCH | `/api/tasks/:id/toggle` | Basculer le statut done/pending |
| DELETE | `/api/tasks/:id` | Supprimer une tâche |

---

*Formation Azure Cloud 2026 — Filière DEVOWFS*
