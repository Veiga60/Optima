#!/bin/bash
# Script de despliegue a Railway
# Requiere: railway CLI instalado (npm i -g @railway/cli)

set -e

echo "🚀 Desplegando Optima a Railway..."

# Verificar que railway CLI está instalado
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI no está instalado"
    echo "Instala con: npm i -g @railway/cli"
    exit 1
fi

# Login si no está logueado
if ! railway whoami &> /dev/null; then
    echo "🔐 Iniciando sesión en Railway..."
    railway login
fi

# Verificar que estamos en el directorio correcto
if [ ! -f "railway.json" ]; then
    echo "❌ No se encuentra railway.json. Ejecuta desde la raíz del proyecto."
    exit 1
fi

echo "📦 Construyendo y desplegando backend..."
railway up --service backend --detach

echo "⏳ Esperando a que el backend esté listo..."
sleep 10

# Verificar health check
BACKEND_URL=$(railway status --service backend --json | jq -r '.deployments[0].url // empty')
if [ -n "$BACKEND_URL" ]; then
    echo "🔍 Verificando health check en $BACKEND_URL/health..."
    if curl -sf "$BACKEND_URL/health" > /dev/null; then
        echo "✅ Backend saludable"
    else
        echo "⚠️  Health check falló, revisa logs: railway logs --service backend"
    fi
fi

echo ""
echo "🎉 Despliegue completado!"
echo ""
echo "Próximos pasos:"
echo "1. Configura variables de entorno en Railway Dashboard"
echo "2. Despliega el frontend (New Service -> GitHub Repo -> mismo repo)"
echo "3. Configura VITE_API_URL en el frontend"
echo "4. Actualiza CLIENT_URL en el backend con la URL del frontend"
echo ""
echo "Ver logs: railway logs --follow"
echo "Ver estado: railway status"