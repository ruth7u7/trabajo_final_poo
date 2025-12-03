# 📚 Documentación Técnica - Sistema ROSCA Manager

## 📋 Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Base de Datos](#base-de-datos)
6. [API Backend](#api-backend)
7. [Frontend](#frontend)
8. [Autenticación y Autorización](#autenticación-y-autorización)
9. [Seguridad](#seguridad)
10. [Variables de Entorno](#variables-de-entorno)
11. [Scripts y Utilidades](#scripts-y-utilidades)

---

## 🎯 Descripción General

**ROSCA Manager** es un sistema web completo para la gestión de Juntas de Ahorro Rotativo (ROSCA). Permite administrar participantes, rondas de cobro, pagos y generar reportes de manera eficiente y segura.

### Características Principales

- ✅ Gestión completa de juntas de ahorro
- ✅ Control de participantes y números
- ✅ Generación automática de rondas
- ✅ Registro y seguimiento de pagos
- ✅ Calendario interactivo de cobros
- ✅ Sistema de roles y permisos (ADMIN/SOCIO)
- ✅ Reportes y estadísticas
- ✅ Exportación a PDF
- ✅ Autenticación segura con bcrypt
- ✅ Interfaz moderna y responsive

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────────┐
│   Frontend      │  React + TypeScript + Vite
│   (Vercel)      │  Tailwind CSS + Shadcn/UI
└────────┬────────┘
         │ HTTP/REST
         │
┌────────▼────────┐
│   Backend       │  NestJS + TypeScript
│   (Render)      │  Express + Swagger
└────────┬────────┘
         │
┌────────▼────────┐
│   Supabase      │  PostgreSQL Database
│   (Database)    │  Row Level Security
└─────────────────┘
```

### Flujo de Datos

1. **Frontend** → Realiza peticiones HTTP al Backend
2. **Backend** → Valida autenticación y autorización
3. **Backend** → Consulta/actualiza datos en Supabase
4. **Supabase** → Retorna datos al Backend
5. **Backend** → Procesa y formatea respuesta
6. **Frontend** → Recibe y renderiza datos

---

## 💻 Stack Tecnológico

### Frontend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| React | 18.2.0 | Framework UI |
| TypeScript | 5.3.3 | Tipado estático |
| Vite | 5.0.8 | Build tool y dev server |
| Tailwind CSS | 3.4.0 | Estilos |
| Shadcn/UI | - | Componentes UI |
| React Router DOM | 6.21.1 | Routing |
| TanStack Query | 5.17.9 | Estado del servidor |
| Axios | 1.6.5 | Cliente HTTP |
| FullCalendar | 6.1.19 | Calendario interactivo |
| jsPDF | 3.0.4 | Exportación a PDF |
| Recharts | 2.10.3 | Gráficos |

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Node.js | 20.x | Runtime |
| NestJS | 10.3.0 | Framework |
| TypeScript | 5.3.3 | Tipado estático |
| Supabase JS | 2.39.3 | Cliente de base de datos |
| bcrypt | 6.0.0 | Hashing de contraseñas |
| Passport JWT | 4.0.1 | Autenticación |
| Swagger | 7.1.17 | Documentación API |
| class-validator | 0.14.0 | Validación de DTOs |
| Multer | - | Upload de archivos |

### Base de Datos

| Tecnología | Propósito |
|------------|-----------|
| PostgreSQL | Base de datos relacional |
| Supabase | Plataforma BaaS |
| Row Level Security | Seguridad a nivel de fila |

---

## 📁 Estructura del Proyecto

```
POO/
├── backend/                    # Aplicación NestJS
│   ├── src/
│   │   ├── auth/              # Módulo de autenticación
│   │   │   ├── guards/        # Guards de seguridad
│   │   │   ├── decorators/    # Decoradores personalizados
│   │   │   └── dto/           # Data Transfer Objects
│   │   ├── core/              # Módulos core
│   │   │   └── supabase/      # Servicio de Supabase
│   │   ├── juntas/            # Módulo de juntas
│   │   ├── participantes/     # Módulo de participantes
│   │   ├── rondas/            # Módulo de rondas
│   │   ├── pagos/             # Módulo de pagos
│   │   ├── reportes/          # Módulo de reportes
│   │   ├── roles/             # Módulo de roles
│   │   ├── utils/             # Utilidades
│   │   └── main.ts            # Punto de entrada
│   ├── scripts/               # Scripts de utilidad
│   │   └── hash-passwords.ts  # Script para hashear contraseñas
│   ├── DB_juntas.sql          # Schema de base de datos
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # Aplicación React
│   ├── src/
│   │   ├── api/               # Cliente API
│   │   ├── components/       # Componentes React
│   │   │   ├── auth/         # Componentes de autenticación
│   │   │   ├── shared/       # Componentes compartidos
│   │   │   └── ui/           # Componentes UI (Shadcn)
│   │   ├── contexts/         # Contextos React
│   │   ├── pages/            # Páginas/Views
│   │   ├── services/         # Servicios de API
│   │   ├── types/            # Tipos TypeScript
│   │   ├── utils/            # Utilidades
│   │   └── main.tsx          # Punto de entrada
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 🗄️ Base de Datos

### Esquema Principal

#### Tablas Core

1. **`rol`** - Catálogo de roles del sistema
   - `id_rol` (PK)
   - `nombre_rol` (UNIQUE)
   - `descripcion`
   - `activo`

2. **`usuarios`** - Usuarios del sistema
   - `id_usuario` (PK)
   - `nombre_completo`
   - `dni` (UNIQUE)
   - `username` (UNIQUE)
   - `password` (hasheado con bcrypt)
   - `email`, `telefono`
   - `activo`

3. **`usuarios_rol`** - Relación muchos a muchos (usuarios ↔ roles)
   - `id_usuario_rol` (PK)
   - `id_usuario` (FK)
   - `id_rol` (FK)
   - `activo`

4. **`juntas`** - Juntas de ahorro
   - `id_junta` (PK)
   - `nombre`
   - `monto_base`
   - `moneda` (PEN/USD)
   - `frecuencia` (SEMANAL/QUINCENAL/MENSUAL)
   - `fecha_inicio`
   - `estado` (ACTIVA/FINALIZADA/CANCELADA)
   - `total_numeros` (calculado)
   - `pozo_total` (calculado)

5. **`participantes`** - Participantes de las juntas
   - `id_participante` (PK)
   - `id_junta` (FK)
   - `id_usuario` (FK)
   - `cantidad_numeros`
   - `fecha_cobro`
   - `ha_cobrado`

6. **`rondas`** - Rondas de cobro
   - `id_ronda` (PK)
   - `id_junta` (FK)
   - `numero_ronda`
   - `fecha_ronda`
   - `estado` (PENDIENTE/EN_PROCESO/COMPLETADA)
   - `id_participante_beneficiario` (FK)
   - `monto_entregado`

7. **`pagos`** - Pagos realizados
   - `id_pago` (PK)
   - `id_ronda` (FK)
   - `id_participante` (FK)
   - `id_junta` (FK)
   - `monto_esperado`
   - `monto_pagado`
   - `fecha_pago`
   - `estado` (PENDIENTE/PUNTUAL/TARDE/MORA/EXONERADO)
   - `comprobante_url`

### Vistas (Views)

- `vista_resumen_juntas` - Resumen de juntas
- `vista_estado_pagos_participante` - Estado de pagos por participante
- `vista_calendario_cobros` - Fechas de cobro
- `vista_usuarios_roles` - Usuarios con sus roles

### Triggers

- `actualizar_updated_at` - Actualiza timestamp automáticamente
- `actualizar_total_numeros` - Calcula total de números de una junta
- `validar_fecha_cobro_unica` - Valida fechas de cobro únicas

---

## 🔌 API Backend

### Endpoints Principales

#### Autenticación
- `POST /auth/login` - Iniciar sesión

#### Juntas
- `GET /juntas` - Listar juntas (filtrado por rol)
- `GET /juntas/:id` - Obtener junta específica
- `POST /juntas` - Crear junta (solo ADMIN)
- `PATCH /juntas/:id` - Actualizar junta (solo ADMIN)

#### Participantes
- `GET /participantes/junta/:juntaId` - Listar participantes de una junta
- `POST /participantes` - Crear participante (solo ADMIN)
- `PATCH /participantes/:id/cantidad-numeros` - Actualizar números
- `PATCH /participantes/:id/fecha-cobro` - Actualizar fecha de cobro

#### Rondas
- `GET /rondas/junta/:juntaId` - Listar rondas de una junta
- `POST /rondas/junta/:juntaId/generar` - Generar rondas (solo ADMIN)
- `PATCH /rondas/:id/estado` - Actualizar estado de ronda

#### Pagos
- `GET /pagos/ronda/:rondaId` - Listar pagos de una ronda
- `GET /pagos/participante/:participanteId` - Listar pagos de un participante
- `POST /pagos` - Registrar pago
- `POST /pagos/:id/comprobante` - Subir comprobante

#### Reportes
- `GET /reportes/junta/:juntaId/estadisticas` - Estadísticas de una junta

#### Roles
- `GET /roles` - Listar roles
- `GET /roles/usuario/:usuarioId` - Roles de un usuario
- `POST /roles/asignar` - Asignar rol (solo ADMIN)
- `DELETE /roles/:id` - Remover rol (solo ADMIN)

### Autenticación

Todas las rutas (excepto `/auth/login`) requieren:
- Header: `x-user-id` - ID del usuario
- Header: `x-username` - Username del usuario

### Autorización

- **ADMIN**: Acceso completo a todas las funcionalidades
- **SOCIO**: Acceso limitado a sus propias juntas y datos

---

## 🎨 Frontend

### Páginas Principales

1. **Login** (`/login`)
   - Autenticación de usuarios
   - Validación de credenciales

2. **Dashboard** (`/dashboard`)
   - Resumen general del sistema
   - Estadísticas rápidas
   - Mensaje de bienvenida

3. **Juntas** (`/juntas`)
   - Lista de juntas
   - Crear/editar juntas (ADMIN)
   - Filtros y búsqueda

4. **Participantes** (`/participantes`)
   - Lista de participantes
   - Agregar participantes (ADMIN)
   - Gestión de números y fechas

5. **Calendario** (`/calendario`)
   - Vista mensual/semanal/diaria
   - Eventos de cobro
   - Exportación a PDF

6. **Pagos** (`/pagos`)
   - Lista de pagos
   - Registrar pagos
   - Subir comprobantes

7. **Reportes** (`/reportes`)
   - Estadísticas de juntas
   - Gráficos y visualizaciones
   - Exportación

8. **Configuración** (`/configuracion`) - Solo ADMIN
   - Gestión de usuarios
   - Gestión de roles
   - Preferencias del sistema

### Componentes Clave

- **AuthContext** - Manejo de autenticación global
- **ThemeContext** - Manejo de tema (claro/oscuro)
- **ProtectedRoute** - Protección de rutas
- **Layout** - Layout principal con sidebar y navbar

---

## 🔐 Autenticación y Autorización

### Flujo de Autenticación

1. Usuario ingresa credenciales en `/login`
2. Frontend envía `POST /auth/login` con username y password
3. Backend valida credenciales contra Supabase
4. Backend verifica hash de contraseña con bcrypt
5. Backend retorna usuario con roles
6. Frontend guarda usuario en localStorage
7. Frontend envía headers `x-user-id` y `x-username` en cada request

### Guards

- **AuthGuard**: Valida que el usuario esté autenticado
- **RolesGuard**: Valida que el usuario tenga los roles necesarios

### Decoradores

- `@CurrentUser()`: Extrae datos del usuario de la request
- `@Roles('ADMIN', 'SOCIO')`: Especifica roles permitidos

### Filtrado de Datos

- **ADMIN**: Ve todos los datos
- **SOCIO**: Solo ve datos de sus propias juntas

---

## 🔒 Seguridad

### Contraseñas

- ✅ Hasheadas con bcrypt (10 salt rounds)
- ✅ Nunca se envían en respuestas
- ✅ Validación en backend

### Validación

- ✅ DTOs con class-validator
- ✅ Validación de tipos TypeScript
- ✅ Sanitización de inputs

### Autorización

- ✅ Guards en todas las rutas protegidas
- ✅ Validación de roles
- ✅ Filtrado de datos por usuario

### Base de Datos

- ✅ Row Level Security (RLS) en Supabase
- ✅ Service Role Key solo en backend
- ✅ Anon Key en frontend (limitado)

---

## 🌍 Variables de Entorno

### Backend (.env)

```env
# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key

# Server
PORT=3000
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
# API
VITE_API_URL=http://localhost:3000
```

### Producción

- **Backend (Render)**: Configurar variables en dashboard de Render
- **Frontend (Vercel)**: Configurar variables en dashboard de Vercel

---

## 🛠️ Scripts y Utilidades

### Backend

```bash
# Desarrollo
pnpm start:dev

# Producción
pnpm build
pnpm start:prod

# Hashear contraseñas
npx ts-node scripts/hash-passwords.ts
```

### Frontend

```bash
# Desarrollo
pnpm dev

# Producción
pnpm build
pnpm preview
```

### Base de Datos

- `DB_juntas.sql` - Script completo de creación de schema
- `INSERT_USUARIOS_SIMPLE.sql` - Script de inserción de usuarios
- `scripts/hash-passwords.ts` - Script para hashear contraseñas existentes

---

## 📊 Modelos de Datos

### Tipos Principales (TypeScript)

```typescript
interface Usuario {
  id_usuario: number
  nombre_completo: string
  username: string
  email?: string
  roles: Rol[]
}

interface Junta {
  id_junta: number
  nombre: string
  monto_base: number
  moneda: 'PEN' | 'USD'
  frecuencia: 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'
  estado: 'ACTIVA' | 'FINALIZADA' | 'CANCELADA'
  pozo_total: number
}

interface Participante {
  id_participante: number
  id_junta: number
  id_usuario: number
  cantidad_numeros: number
  fecha_cobro?: string
  ha_cobrado: boolean
}

interface Ronda {
  id_ronda: number
  id_junta: number
  numero_ronda: number
  fecha_ronda: string
  estado: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADA'
  id_participante_beneficiario?: number
}

interface Pago {
  id_pago: number
  id_ronda: number
  id_participante: number
  monto_esperado: number
  monto_pagado: number
  estado: 'PENDIENTE' | 'PUNTUAL' | 'TARDE' | 'MORA' | 'EXONERADO'
}
```

---

## 🚀 Rendimiento

### Optimizaciones

- ✅ React Query para cache de datos
- ✅ Lazy loading de componentes
- ✅ Code splitting con Vite
- ✅ Índices en base de datos
- ✅ Paginación en listas grandes

### Monitoreo

- Logs en Render (backend)
- Analytics en Vercel (frontend)
- Supabase Dashboard (base de datos)

---

## 📝 Convenciones de Código

### Naming

- **Archivos**: kebab-case (`create-junta.dto.ts`)
- **Clases**: PascalCase (`JuntasService`)
- **Variables**: camelCase (`juntaId`)
- **Constantes**: UPPER_SNAKE_CASE (`SALT_ROUNDS`)

### Estructura

- Un módulo por feature
- DTOs separados de servicios
- Guards reutilizables
- Utilidades en carpeta `utils/`

---

## 🐛 Troubleshooting

### Problemas Comunes

1. **Error de conexión a Supabase**
   - Verificar variables de entorno
   - Verificar que las keys sean correctas

2. **Error 403 en rutas protegidas**
   - Verificar headers `x-user-id` y `x-username`
   - Verificar que el usuario tenga los roles necesarios

3. **Contraseñas no funcionan**
   - Ejecutar script `hash-passwords.ts`
   - Verificar que las contraseñas estén hasheadas

---

## 📚 Referencias

- [NestJS Documentation](https://docs.nestjs.com/)
- [React Documentation](https://react.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Render Documentation](https://render.com/docs)

---

## 📄 Licencia

Este proyecto es parte de un trabajo académico.

---

**Última actualización**: Diciembre 2024

