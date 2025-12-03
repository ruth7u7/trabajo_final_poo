# Contenido de archivos .env para Backend

## 📝 Archivo `.env`

Crea un archivo `.env` en la raíz del directorio `backend/` con el siguiente contenido:

```env
SUPABASE_URL=https://yqkljfqcsywpofsghchm.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2xqZnFjc3l3cG9mc2doY2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1NjY1MTgsImV4cCI6MjA4MDE0MjUxOH0.pnhCmfdQoQqaPxRFDoc2QgybjmNIbNygJlwiKCinU5s
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2xqZnFjc3l3cG9mc2doY2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDU2NjUxOCwiZXhwIjoyMDgwMTQyNTE4fQ.dhofGBfRZY3xL_XqYTAF4ZEo5Z8mNPm7i8OP4qQkghE
PORT=3000
FRONTEND_URL=http://localhost:5173
```

## 📝 Archivo `.env.local` (opcional, para desarrollo local)

Si necesitas valores diferentes para desarrollo local, crea `.env.local`:

```env
SUPABASE_URL=https://yqkljfqcsywpofsghchm.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2xqZnFjc3l3cG9mc2doY2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1NjY1MTgsImV4cCI6MjA4MDE0MjUxOH0.pnhCmfdQoQqaPxRFDoc2QgybjmNIbNygJlwiKCinU5s
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2xqZnFjc3l3cG9mc2doY2htIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDU2NjUxOCwiZXhwIjoyMDgwMTQyNTE4fQ.dhofGBfRZY3xL_XqYTAF4ZEo5Z8mNPm7i8OP4qQkghE
PORT=3000
FRONTEND_URL=http://localhost:5173
```

## ⚠️ IMPORTANTE: Seguridad de Service Role Key

**La clave `SUPABASE_SERVICE_ROLE_KEY` es muy poderosa:**
- ⛔ **NUNCA** debe usarse en el frontend
- ⛔ **NUNCA** debe exponerse en el código del cliente
- ✅ Solo debe usarse en el backend (servidor)
- ✅ Bypasea las políticas RLS (Row Level Security)
- ✅ Úsala solo cuando necesites operaciones administrativas

**Recomendación:** En producción, usa la `ANON_KEY` para operaciones normales y `SERVICE_ROLE_KEY` solo para tareas administrativas específicas.

## 🔐 Información de conexión PostgreSQL

```
postgresql://postgres:Kritadechocolate12@db.yqkljfqcsywpofsghchm.supabase.co:5432/postgres
```

**Nota:** Los archivos `.env` y `.env.local` están en `.gitignore` y no se subirán al repositorio por seguridad.

