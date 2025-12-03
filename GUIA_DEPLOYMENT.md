# 🚀 Guía de Deployment - ROSCA Manager

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Configuración de Supabase](#configuración-de-supabase)
3. [Deployment del Backend (Render)](#deployment-del-backend-render)
4. [Deployment del Frontend (Vercel)](#deployment-del-frontend-vercel)
5. [Configuración Post-Deployment](#configuración-post-deployment)
6. [Verificación y Testing](#verificación-y-testing)
7. [Troubleshooting](#troubleshooting)

---

## ✅ Requisitos Previos

Antes de comenzar, asegúrate de tener:

- ✅ Cuenta en [Supabase](https://supabase.com)
- ✅ Cuenta en [Render](https://render.com)
- ✅ Cuenta en [Vercel](https://vercel.com)
- ✅ Repositorio en GitHub
- ✅ Node.js 20.x instalado localmente (para pruebas)

---

## 🗄️ Configuración de Supabase

### Paso 1: Crear Proyecto en Supabase

1. Ve a [Supabase Dashboard](https://app.supabase.com)
2. Clic en **"New Project"**
3. Completa:
   - **Name**: `rosca-manager` (o el nombre que prefieras)
   - **Database Password**: Genera una contraseña segura (guárdala)
   - **Region**: Elige la más cercana
4. Espera a que se cree el proyecto (2-3 minutos)

### Paso 2: Configurar Base de Datos

1. En el dashboard de Supabase, ve a **SQL Editor**
2. Abre el archivo `backend/DB_juntas.sql` de tu repositorio
3. Copia todo el contenido y pégalo en el SQL Editor
4. Ejecuta el script (botón **Run**)
5. Verifica que todas las tablas se crearon correctamente

### Paso 3: Insertar Usuarios Iniciales

1. En SQL Editor, abre `backend/INSERT_USUARIOS_SIMPLE.sql`
2. Copia y ejecuta el script
3. **IMPORTANTE**: Después, ejecuta el script para hashear contraseñas:
   ```bash
   cd backend
   npx ts-node scripts/hash-passwords.ts
   ```

### Paso 4: Obtener Credenciales

1. Ve a **Settings** → **API**
2. Copia las siguientes credenciales:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ Mantén esto secreto)

### Paso 5: Configurar Storage (Opcional - para comprobantes)

1. Ve a **Storage**
2. Crea un bucket llamado `comprobantes`
3. Configura políticas de acceso según necesites

---

## ⚙️ Deployment del Backend (Render)

### Paso 1: Conectar Repositorio

1. Ve a [Render Dashboard](https://dashboard.render.com)
2. Clic en **"New +"** → **"Web Service"**
3. Conecta tu repositorio de GitHub
4. Selecciona el repositorio `trabajo_final_poo`

### Paso 2: Configurar Servicio

Completa la configuración:

- **Name**: `rosca-backend` (o el nombre que prefieras)
- **Environment**: `Node`
- **Build Command**: 
  ```bash
  cd backend && pnpm install && pnpm build
  ```
- **Start Command**: 
  ```bash
  cd backend && pnpm start:prod
  ```
- **Root Directory**: Deja vacío (o `backend` si Render lo requiere)

### Paso 3: Variables de Entorno

En la sección **Environment Variables**, agrega:

```env
NODE_ENV=production
PORT=10000

# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui

# Frontend URL (se configurará después)
FRONTEND_URL=https://tu-frontend.vercel.app
```

**Nota**: `FRONTEND_URL` se configurará después de desplegar el frontend.

### Paso 4: Desplegar

1. Clic en **"Create Web Service"**
2. Espera a que se complete el build (5-10 minutos)
3. Una vez desplegado, copia la URL del servicio (ej: `https://rosca-backend.onrender.com`)

### Paso 5: Verificar Deployment

1. Visita `https://tu-backend.onrender.com` (debería mostrar un error 404, es normal)
2. Prueba el endpoint de salud: `https://tu-backend.onrender.com/api` (si lo tienes)
3. Revisa los logs en Render para verificar que no hay errores

---

## 🎨 Deployment del Frontend (Vercel)

### Paso 1: Conectar Repositorio

1. Ve a [Vercel Dashboard](https://vercel.com/dashboard)
2. Clic en **"Add New..."** → **"Project"**
3. Importa tu repositorio de GitHub
4. Selecciona el repositorio `trabajo_final_poo`

### Paso 2: Configurar Proyecto

Vercel detectará automáticamente que es un proyecto Vite. Configura:

- **Framework Preset**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `pnpm build` (o `npm run build`)
- **Output Directory**: `dist`
- **Install Command**: `pnpm install` (o `npm install`)

### Paso 3: Variables de Entorno

En **Environment Variables**, agrega:

```env
VITE_API_URL=https://tu-backend.onrender.com
```

**Reemplaza** `https://tu-backend.onrender.com` con la URL real de tu backend en Render.

### Paso 4: Desplegar

1. Clic en **"Deploy"**
2. Espera a que se complete el build (2-5 minutos)
3. Una vez desplegado, copia la URL del frontend (ej: `https://rosca-manager.vercel.app`)

### Paso 5: Actualizar Backend con Frontend URL

1. Ve de vuelta a Render Dashboard
2. Edita las variables de entorno del backend
3. Actualiza `FRONTEND_URL` con la URL de Vercel:
   ```env
   FRONTEND_URL=https://tu-frontend.vercel.app
   ```
4. Guarda y espera a que se reinicie el servicio

---

## 🔧 Configuración Post-Deployment

### Paso 1: Actualizar CORS en Backend

Si tienes problemas de CORS, verifica que en `backend/src/main.ts` esté configurado:

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
});
```

### Paso 2: Verificar Variables de Entorno

**Backend (Render)**:
- ✅ `SUPABASE_URL`
- ✅ `SUPABASE_ANON_KEY`
- ✅ `SUPABASE_SERVICE_ROLE_KEY`
- ✅ `FRONTEND_URL`
- ✅ `PORT`

**Frontend (Vercel)**:
- ✅ `VITE_API_URL`

### Paso 3: Configurar Dominio Personalizado (Opcional)

**Vercel**:
1. Ve a **Settings** → **Domains**
2. Agrega tu dominio personalizado
3. Sigue las instrucciones de DNS

**Render**:
1. Ve a **Settings** → **Custom Domain**
2. Agrega tu dominio
3. Configura los registros DNS

---

## ✅ Verificación y Testing

### Paso 1: Probar Login

1. Visita tu frontend en Vercel
2. Intenta hacer login con:
   - Usuario: `jparedes`
   - Contraseña: `johan123@PA`
3. Deberías poder iniciar sesión correctamente

### Paso 2: Probar Endpoints

Usa Postman o curl para probar:

```bash
# Login
curl -X POST https://tu-backend.onrender.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"jparedes","password":"johan123@PA"}'

# Listar juntas (requiere autenticación)
curl -X GET https://tu-backend.onrender.com/juntas \
  -H "x-user-id: 1" \
  -H "x-username: jparedes"
```

### Paso 3: Verificar Funcionalidades

- ✅ Login funciona
- ✅ Dashboard carga correctamente
- ✅ Lista de juntas se muestra
- ✅ Calendario funciona
- ✅ Reportes se generan
- ✅ Exportación a PDF funciona

---

## 🐛 Troubleshooting

### Problema: Backend no inicia

**Solución**:
1. Revisa los logs en Render
2. Verifica que todas las variables de entorno estén configuradas
3. Asegúrate de que el `package.json` tenga el script `start:prod`

### Problema: Frontend no se conecta al backend

**Solución**:
1. Verifica que `VITE_API_URL` esté configurada correctamente en Vercel
2. Verifica que el backend esté corriendo en Render
3. Revisa la consola del navegador para ver errores de CORS

### Problema: Error 403 en todas las rutas

**Solución**:
1. Verifica que los headers `x-user-id` y `x-username` se estén enviando
2. Revisa que el usuario tenga los roles correctos en la base de datos

### Problema: Contraseñas no funcionan

**Solución**:
1. Ejecuta el script de hashing localmente:
   ```bash
   cd backend
   npx ts-node scripts/hash-passwords.ts
   ```
2. Verifica que las contraseñas en la BD estén hasheadas

### Problema: CORS Error

**Solución**:
1. Verifica que `FRONTEND_URL` en Render sea correcta
2. Asegúrate de que el backend tenga CORS habilitado
3. Verifica que la URL del frontend coincida exactamente (con/sin www, http/https)

### Problema: Build falla en Render

**Solución**:
1. Verifica que el `package.json` tenga todas las dependencias
2. Asegúrate de que el `build` command sea correcto
3. Revisa los logs de build para ver el error específico

### Problema: Build falla en Vercel

**Solución**:
1. Verifica que el `Root Directory` sea `frontend`
2. Asegúrate de que `vite.config.ts` esté configurado correctamente
3. Revisa los logs de build

---

## 📊 Monitoreo

### Render

- **Logs**: Disponibles en el dashboard de Render
- **Métricas**: CPU, Memoria, Request rate
- **Alertas**: Configura alertas para errores

### Vercel

- **Analytics**: Disponible en el dashboard
- **Logs**: Function logs disponibles
- **Performance**: Métricas de rendimiento

### Supabase

- **Database**: Monitoreo de queries y conexiones
- **Storage**: Uso de almacenamiento
- **API**: Límites y uso

---

## 🔄 Actualizaciones

### Actualizar Backend

1. Haz cambios en tu código local
2. Haz commit y push a GitHub
3. Render detectará automáticamente los cambios
4. Se iniciará un nuevo build y deployment

### Actualizar Frontend

1. Haz cambios en tu código local
2. Haz commit y push a GitHub
3. Vercel detectará automáticamente los cambios
4. Se iniciará un nuevo build y deployment

### Rollback

**Render**:
1. Ve a **Deploys**
2. Selecciona un deployment anterior
3. Clic en **"Rollback"**

**Vercel**:
1. Ve a **Deployments**
2. Encuentra el deployment anterior
3. Clic en los tres puntos → **"Promote to Production"**

---

## 🔐 Seguridad en Producción

### Checklist de Seguridad

- ✅ Todas las contraseñas están hasheadas
- ✅ `SUPABASE_SERVICE_ROLE_KEY` solo está en backend
- ✅ Variables de entorno no están en el código
- ✅ CORS configurado correctamente
- ✅ HTTPS habilitado (automático en Render y Vercel)
- ✅ Logs no contienen información sensible

### Mejores Prácticas

1. **Nunca** commitees archivos `.env`
2. **Siempre** usa HTTPS en producción
3. **Rota** las keys periódicamente
4. **Monitorea** los logs regularmente
5. **Mantén** las dependencias actualizadas

---

## 📚 Recursos Adicionales

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [NestJS Deployment](https://docs.nestjs.com/recipes/deployment)

---

## 🎉 ¡Listo!

Tu aplicación debería estar funcionando en:
- **Frontend**: `https://tu-app.vercel.app`
- **Backend**: `https://tu-backend.onrender.com`
- **Base de Datos**: Supabase Cloud

---

**Última actualización**: Diciembre 2024

