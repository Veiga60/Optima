# Despliegue en Railway - Guía Paso a Paso

## 📋 Prerrequisitos
- Cuenta en [Railway](https://railway.app) (con GitHub)
- Cuenta en [Google Cloud Console](https://console.cloud.google.com) para OAuth2
- Cuenta en [Anthropic Console](https://console.anthropic.com) para API key de Claude

---

## 1. Preparar el Repositorio

```bash
# Asegúrate de que todos los archivos estén commitados
git add .
git commit -m "Prepare for Railway deployment"
git push origin main
```

---

## 2. Crear Proyecto en Railway

1. Ve a [Railway Dashboard](https://railway.app/dashboard)
2. Click **New Project** → **Deploy from GitHub repo**
3. Selecciona tu repositorio `Optima`
4. Railway detectará automáticamente el `Dockerfile` en `server/optima/`

---

## 3. Agregar Base de Datos PostgreSQL

1. En tu proyecto Railway, click **New Service** → **Database** → **PostgreSQL**
2. Espera a que se cree (1-2 min)
3. Click en el servicio PostgreSQL → **Variables** → copia la `DATABASE_URL`
   - Formato: `postgresql://user:pass@host:port/dbname`

---

## 4. Configurar Variables de Entorno

En tu **servicio web** (no en la DB), ve a **Variables** y agrega:

| Variable | Valor | Dónde conseguirlo |
|----------|-------|-------------------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://...` | De `DATABASE_URL` de PostgreSQL (cambia `postgresql://` por `jdbc:postgresql://`) |
| `SPRING_DATASOURCE_USERNAME` | `user` | Usuario de la DB (ver Variables de PostgreSQL) |
| `SPRING_DATASOURCE_PASSWORD` | `password` | Password de la DB (ver Variables de PostgreSQL) |
| `GOOGLE_CLIENT_ID` | `xxx.apps.googleusercontent.com` | Google Cloud Console → Credenciales OAuth 2.0 |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-xxx` | Google Cloud Console → Credenciales OAuth 2.0 |
| `JWT_SECRET` | `clave-aleatoria-64-chars` | Genera con: `openssl rand -hex 32` |
| `CLIENT_URL` | `https://tu-frontend.railway.app` | **Ver paso 6** |
| `ANTHROPIC_API_KEY` | `sk-ant-api03-xxx` | Anthropic Console → API Keys |

### ⚠️ Importante: Convertir DATABASE_URL
La `DATABASE_URL` de Railway viene como:
```
postgresql://user:pass@host.railway.internal:5432/dbname
```
Debes cambiarla a formato JDBC:
```
jdbc:postgresql://host.railway.internal:5432/dbname
```
Y poner user/pass en variables separadas.

---

## 5. Configurar Google OAuth2

1. Ve a [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. **Crear credenciales** → **ID de cliente OAuth 2.0**
3. Tipo: **Aplicación web**
4. **URIs de redirección autorizados**:
   ```
   https://TU-BACKEND.railway.app/login/oauth2/code/google
   ```
   (El backend URL lo ves en Railway → tu servicio web → Settings → Domain)
5. Copia **Client ID** y **Client Secret** a las variables de Railway

---

## 6. Desplegar Frontend (Opción A: Servicio separado en Railway)

1. En el mismo proyecto Railway: **New Service** → **GitHub Repo** → Mismo repo
2. Railway detectará `client/Dockerfile.prod`
3. En **Variables** del frontend:
   ```
   VITE_API_URL=https://TU-BACKEND.railway.app
   ```
4. Obtén la URL del frontend (Settings → Domain) y ponla en `CLIENT_URL` del backend

---

## 7. Verificar Despliegue

### Backend Health Check
```
curl https://TU-BACKEND.railway.app/health
```
Debe responder: `healthy` o JSON con status UP

### Frontend
Abre `https://TU-FRONTEND.railway.app` en el navegador

---

## 8. Dominio Personalizado (Opcional)

1. En cada servicio (backend y frontend): **Settings** → **Domains**
2. **Custom Domain** → agrega tu dominio
3. Configura DNS en tu proveedor:
   - Type: `CNAME`
   - Name: `api` (para backend) / `@` o `www` (para frontend)
   - Value: `xxx.railway.app` (el dominio que te da Railway)

---

## 🔧 Comandos Útiles

```bash
# Ver logs en tiempo real
railway logs --follow

# Ejecutar comandos en el contenedor
railway run --service backend "java -jar app.jar --help"

# Conectar a la DB localmente (tunnel)
railway connect postgresql

# Redeploy manual
railway up --detach
```

---

## 💰 Coste Estimado

| Recurso | Coste/mes |
|---------|-----------|
| Backend (512MB RAM, 0.5 vCPU) | ~$5 |
| Frontend (nginx estático) | ~$1-2 |
| PostgreSQL (1GB) | ~$1-2 |
| **Total** | **~$7-9/mes** |

*Railway da $5/mes gratis en créditos al inicio*

---

## 🐛 Troubleshooting

### Backend no arranca
- Revisa logs: `railway logs --service backend`
- Verifica variables de entorno (especialmente DB y JWT_SECRET)
- Health check falla: asegúrate que `/health` existe en `HealthController.java`

### Frontend muestra página en blanco
- Revisa consola del navegador (F12)
- Verifica `VITE_API_URL` apunta al backend correcto
- CORS: backend debe permitir el dominio del frontend

### Error 403 en OAuth2
- Verifica `CLIENT_URL` en backend coincide EXACTAMENTE con frontend
- URI de redirección en Google Console debe ser exacta

### DB connection timeout
- Asegúrate que `SPRING_DATASOURCE_URL` usa host interno (`.railway.internal`)
- No uses `localhost` ni IP pública

---

## 📝 Checklist Final

- [ ] Repo empujado a GitHub
- [ ] Proyecto Railway creado
- [ ] PostgreSQL agregado
- [ ] Variables de entorno configuradas (backend)
- [ ] Google OAuth2 configurado
- [ ] Frontend desplegado
- [ ] `CLIENT_URL` actualizado en backend
- [ ] Health check pasa
- [ ] Login Google funciona
- [ ] API responde correctamente
- [ ] (Opcional) Dominio personalizado configurado

---

## 🆘 Soporte

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- Issues del proyecto: GitHub Issues