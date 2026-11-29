# Minimarket Primavera

Sistema de gestión de inventario y ventas para Minimarket Primavera.
Arquitectura desacoplada con **Backend API REST (Python + Flask + PostgreSQL)** en `backend/` y **Frontend (React + Vite + Tailwind CSS)** en `frontend/`.

## Requisitos
- Python 3.12+
- Node.js 20+ y npm
- Base de datos PostgreSQL (ej. Neon o Heroku Postgres)

## Desarrollo Local

### 1. Backend (`backend/`)
```bash
python -m venv venv
venv\Scripts\activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
# Edita backend/.env con tu DATABASE_URL y SECRET_KEY
python backend/run.py
```
La API correrá en `http://localhost:5000`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
La interfaz correrá en `http://localhost:5173`. En desarrollo, Vite reenvía `/api` al backend para conservar la cookie de sesión en el mismo origen.

## Despliegue en Heroku (1 solo Dyno)

En producción, Flask sirve el build estático de React (`frontend/dist`) y expone la API bajo `/api/*` en el mismo dominio, evitando problemas de cookies cross-site y reduciendo costos a un único dyno.

### 1. Crear app y configurar Buildpacks
```bash
heroku login
heroku create minimarket-primavera
heroku buildpacks:add --index 1 heroku/nodejs
heroku buildpacks:add --index 2 heroku/python
```

### 2. Configurar Variables de Entorno (`Config Vars`)
```bash
heroku config:set FLASK_ENV=production
heroku config:set FLASK_DEBUG=false
heroku config:set SECRET_KEY="tu-clave-secreta-larga-y-segura"
heroku config:set DATABASE_URL="postgresql://usuario:clave@host/basededatos?sslmode=require"
```

> **Nota:** Si también deseas permitir orígenes externos, configura `CORS_ORIGINS=https://tu-dominio.com`.

### 3. Desplegar
```bash
git add .
git commit -m "Refactor: arquitectura backend/frontend y config Heroku"
git push heroku main
```

## Integrantes
1. Fabio Cruz
2. Josue Biminchumo
3. Enrique Dextre
4. Jose Carlos Olivares
5. Mathias Herrera
