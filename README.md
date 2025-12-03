# 🌟 Sistema Web de Gestión de Juntas de Ahorro (ROSCA)

## 📌 Descripción General

Este proyecto implementa un sistema web completo para la gestión de **Juntas de Ahorro Rotativo (ROSCA)**, también conocidas como "juntas" en Perú.

La aplicación permite administrar grupos de ahorro, asignar participantes, gestionar fechas de cobro, registrar pagos y visualizar el progreso de cada junta de manera moderna y digital.

La aplicación utiliza **Supabase** como backend de datos ya configurado, mientras que el frontend y backend consumen sus servicios a través del cliente oficial.

---

## 🚀 Tecnologías Principales

### 🖥 Frontend
- React + TypeScript + Vite
- Tailwind CSS
- Shadcn/UI
- React Router DOM
- React Query (TanStack Query)
- Axios
- React Hook Form + Zod
- FullCalendar (React)
- Recharts (Gráficos)
- Supabase JS Client

### ⚙️ Backend
- Node.js + NestJS + TypeScript
- Supabase JS Client (como ORM/data layer)
- Zod / class-validator
- Swagger para documentación

### 🗄 Base de Datos
- **Supabase (PostgreSQL)** - La base de datos ya existe, el backend solo la consume.

---

## 📋 Requisitos Previos

- Node.js 18+
- Gestor de paquetes: npm, yarn o pnpm (recomendado: pnpm)
- Cuenta de Supabase con proyecto configurado
- Variables de entorno configuradas

---

## 🛠 Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd POO
```

### 2. Configurar Frontend

```bash
cd frontend
pnpm install
# o: npm install
# o: yarn install
```

Crear archivo `.env` en el directorio `frontend/`:

```env
VITE_API_URL=http://localhost:3000
```

**Nota:** El frontend se comunica con el backend NestJS. El backend es el que se conecta a Supabase.

### 3. Configurar Backend

```bash
cd backend
pnpm install
# o: npm install
# o: yarn install
```

Crear archivo `.env` en el directorio `backend/`:

```env
SUPABASE_URL=https://yqkljfqcsywpofsghchm.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxa2xqZnFjc3l3cG9mc2doY2htIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1NjY1MTgsImV4cCI6MjA4MDE0MjUxOH0.pnhCmfdQoQqaPxRFDoc2QgybjmNIbNygJlwiKCinU5s
PORT=3000
FRONTEND_URL=http://localhost:5173
```

**Información de conexión PostgreSQL:**
```
postgresql://postgres:Kritadechocolate12@db.yqkljfqcsywpofsghchm.supabase.co:5432/postgres
```

---

## 🚀 Ejecución

### Frontend

```bash
cd frontend
pnpm dev
# o: npm run dev
# o: yarn dev
```

El frontend estará disponible en `http://localhost:5173`

### Backend

```bash
cd backend
pnpm start:dev
# o: npm run start:dev
# o: yarn start:dev
```

El backend estará disponible en `http://localhost:3000`
La documentación Swagger estará disponible en `http://localhost:3000/api`

---

## 📁 Estructura del Proyecto

```
POO/
├── frontend/
│   ├── src/
│   │   ├── api/              # Cliente HTTP (axios) para comunicarse con el backend
│   │   ├── components/        # Componentes React
│   │   │   ├── ui/           # Componentes de Shadcn
│   │   │   └── shared/       # Navbar, Sidebar, etc.
│   │   ├── pages/            # Páginas de la aplicación
│   │   ├── services/         # Servicios de API
│   │   ├── types/            # Tipos TypeScript
│   │   └── lib/              # Utilidades
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── core/             # Configuración core
    │   │   └── supabase/     # Servicio de Supabase
    │   ├── juntas/           # Módulo de juntas
    │   ├── participantes/    # Módulo de participantes
    │   ├── rondas/           # Módulo de rondas
    │   ├── pagos/            # Módulo de pagos
    │   ├── reportes/         # Módulo de reportes
    │   └── main.ts           # Punto de entrada
    └── package.json
```

---

## 🧠 Lógica de Negocio

### 🔸 Participación ("Número")
Cada participante puede tener **uno o más números**, y cada número representa una contribución fija por fecha.

### 🔸 Contribuciones
Aporte por fecha:
```
aporte = monto base × número(s)
```

### 🔸 Pozo
```
pozo total = monto base × total de números
```

### 🔸 Turno de Cobro
Cuando a un participante le toca cobrar:
- **Si aporta ese día** → recibe el pozo completo.
- **Si no aporta** → se descuenta su aporte automáticamente.
  - Ejemplo: Pozo 1200, aporte 100 → cobra 1100.

### 🔸 Frecuencias
- Semanal
- Quincenal
- Mensual

### 🔸 Monedas
- Soles (PEN)
- Dólares (USD)

---

## 📡 Endpoints Principales del Backend

### **Juntas**
- `GET /juntas` - Obtener todas las juntas
- `POST /juntas` - Crear una nueva junta
- `GET /juntas/:id` - Obtener una junta por ID
- `PATCH /juntas/:id` - Actualizar una junta

### **Participantes**
- `GET /participantes/junta/:juntaId` - Obtener participantes de una junta
- `POST /participantes` - Crear un nuevo participante
- `PATCH /participantes/:id/numeros` - Actualizar números de un participante
- `PATCH /participantes/:id/fecha-cobro` - Actualizar fecha de cobro

### **Rondas**
- `GET /rondas/junta/:juntaId` - Obtener rondas de una junta
- `POST /rondas/junta/:juntaId/generar` - Generar rondas para una junta
- `PATCH /rondas/:id/estado` - Actualizar estado de una ronda

### **Pagos**
- `GET /pagos/ronda/:rondaId` - Obtener pagos de una ronda
- `GET /pagos/participante/:participanteId` - Obtener pagos de un participante
- `POST /pagos` - Registrar un nuevo pago

### **Reportes**
- `GET /reportes/junta/:juntaId/estadisticas` - Obtener estadísticas de una junta

---

## 🧪 Flujos del Sistema

### ✔ Crear Junta
→ Configuración inicial
→ Seleccionar frecuencia
→ Definir monto base
→ Registrar moneda
→ Activar

### ✔ Agregar Participantes
→ Seleccionar usuarios
→ Definir números
→ Asignar fecha en calendar

### ✔ Registrar Pago
→ Seleccionar ronda
→ Registrar monto
→ Subir comprobante
→ Aplicar descuento si corresponde

---

## 📝 Notas Importantes

1. **Base de Datos**: La base de datos en Supabase debe estar previamente configurada con las tablas necesarias:
   - `rol`
   - `usuarios`
   - `usuarios_rol`
   - `juntas`
   - `participantes`
   - `rondas`
   - `pagos`

2. **Autenticación**: El sistema utiliza la autenticación de Supabase. Asegúrate de configurar las políticas RLS (Row Level Security) según tus necesidades.

3. **Storage**: Para subir comprobantes, necesitas crear un bucket llamado `comprobantes` en Supabase Storage.

---

## 🚀 Despliegue en Vercel

Para desplegar el proyecto en Vercel, consulta la guía completa en [`DEPLOY_VERCEL.md`](./DEPLOY_VERCEL.md)

### Configuración Rápida:

1. **Variables de Entorno en Vercel Dashboard:**
   - Ve a Settings → Environment Variables
   - Agrega las variables del frontend y backend
   - Selecciona los ambientes (Production, Preview, Development)

2. **Frontend:**
   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   ```

3. **Backend (si usas Vercel Serverless Functions):**
   ```
   SUPABASE_URL
   SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY
   PORT
   FRONTEND_URL
   ```

**⚠️ IMPORTANTE:** Actualiza `FRONTEND_URL` con la URL de tu proyecto en Vercel después del primer deploy.

---

## 🧾 Licencia

Uso académico / educativo.

---

## 👥 Contribuciones

Este es un proyecto educativo. Las contribuciones son bienvenidas.

---

## 📞 Soporte

Para problemas o preguntas, por favor abre un issue en el repositorio.

