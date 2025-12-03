# 🚀 Guía Práctica: Cómo Usar el Sistema ROSCA Manager

## 📋 Índice
1. [Configuración Inicial](#1-configuración-inicial)
2. [Iniciar el Sistema](#2-iniciar-el-sistema)
3. [Crear una Junta (ADMIN)](#3-crear-una-junta-admin)
4. [Agregar Participantes (ADMIN)](#4-agregar-participantes-admin)
5. [Generar Rondas (ADMIN)](#5-generar-rondas-admin)
6. [Registrar Pagos (ADMIN y SOCIO)](#6-registrar-pagos-admin-y-socio)
7. [Ver Reportes](#7-ver-reportes)
8. [Ejemplo Completo Paso a Paso](#8-ejemplo-completo-paso-a-paso)

---

## 1. Configuración Inicial

### 1.1 Crear Usuarios en la Base de Datos

**Paso 1:** Abre Supabase SQL Editor

**Paso 2:** Ejecuta el script de inserción de usuarios:
```sql
-- Archivo: backend/INSERT_USUARIOS_SIMPLE.sql
```

**Paso 3:** Verifica que los usuarios se crearon:
```sql
SELECT u.username, u.nombre_completo, r.nombre_rol
FROM usuarios u
LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
LEFT JOIN rol r ON ur.id_rol = r.id_rol
ORDER BY u.nombre_completo;
```

**Usuarios creados:**
- **Johan Paredes** (ADMIN) - `jparedes` / `johan123@PA`
- **María Torres** (SOCIO) - `mtorres` / `MTorrezFA521`
- **Luis Ramírez** (SOCIO) - `lramirez` / `TempPass123!`
- **Ruth Peña** (SOCIO) - `ruthpv` / `ruth123`
- **Domenica Yuyali** (SOCIO) - `domenika123` / `domenica123`

---

## 2. Iniciar el Sistema

### 2.1 Iniciar el Backend

```bash
cd backend
pnpm install  # Solo la primera vez
pnpm start:dev
```

El backend estará disponible en: `http://localhost:3000`

### 2.2 Iniciar el Frontend

En otra terminal:

```bash
cd frontend
pnpm install  # Solo la primera vez
pnpm dev
```

El frontend estará disponible en: `http://localhost:5173`

---

## 3. Crear una Junta (ADMIN)

### 3.1 Iniciar Sesión como ADMIN

1. Abre el navegador en `http://localhost:5173`
2. Verás la pantalla de login
3. Ingresa:
   - **Usuario**: `jparedes`
   - **Contraseña**: `johan123@PA`
4. Clic en **Iniciar Sesión**

### 3.2 Crear la Junta

1. Después del login, verás el **Dashboard**
2. En el menú lateral, ve a **Gestión** → **Juntas**
3. Clic en el botón **+ Nueva Junta** (arriba a la derecha)
4. Completa el formulario:

   **Ejemplo: "Junta de Ahorro Navideña"**
   ```
   Nombre: Junta de Ahorro Navideña
   Monto Base: 100
   Moneda: PEN (Soles)
   Frecuencia: MENSUAL
   Fecha de Inicio: 2024-01-15
   Estado: ACTIVA
   Descripción: Junta para ahorrar para navidad
   ```

5. Clic en **Crear Junta**

✅ **Resultado**: La junta se crea y aparece en la lista de juntas.

---

## 4. Agregar Participantes (ADMIN)

### 4.1 Abrir la Junta

1. En la lista de juntas, busca "Junta de Ahorro Navideña"
2. Clic en la tarjeta de la junta para ver detalles

### 4.2 Agregar el Primer Participante

1. En la sección **Participantes**, clic en **+ Agregar Participante**
2. Completa el formulario:

   **Ejemplo: Agregar a María Torres**
   ```
   Junta: Junta de Ahorro Navideña (seleccionada automáticamente)
   Usuario: María Torres
   Cantidad de Números: 2
   Fecha de Cobro: 2024-01-15
   Observaciones: Participante activo
   ```

3. Clic en **Agregar**

**Explicación:**
- **Cantidad de Números = 2**: María aportará 2 × 100 = **200 soles** por fecha
- **Fecha de Cobro**: Cuando le tocará recibir el pozo

### 4.3 Agregar Más Participantes

Repite el proceso para agregar:

**Luis Ramírez:**
```
Usuario: Luis Ramírez
Cantidad de Números: 1
Fecha de Cobro: 2024-02-15
```

**Ruth Peña:**
```
Usuario: Ruth Peña
Cantidad de Números: 1
Fecha de Cobro: 2024-03-15
```

**Domenica Yuyali:**
```
Usuario: Domenica Yuyali
Cantidad de Números: 2
Fecha de Cobro: 2024-04-15
```

**Resumen de Participantes:**
- María Torres: 2 números → aporta 200/fecha → cobra 15/01
- Luis Ramírez: 1 número → aporta 100/fecha → cobra 15/02
- Ruth Peña: 1 número → aporta 100/fecha → cobra 15/03
- Domenica Yuyali: 2 números → aporta 200/fecha → cobra 15/04

**Total:** 6 números → **Pozo Total: 600 soles**

---

## 5. Generar Rondas (ADMIN)

### 5.1 Generar las Rondas Automáticamente

1. En la página de detalles de la junta
2. Ve a la sección **Rondas**
3. Clic en el botón **Generar Rondas**

✅ **El sistema automáticamente:**
- Crea 4 rondas (una por cada participante)
- Asigna el orden según las fechas de cobro
- Calcula las fechas según la frecuencia (MENSUAL)
- Asigna el beneficiario de cada ronda

**Rondas Generadas:**
```
Ronda 1 - 15/01/2024 → María Torres recibe 600 soles
Ronda 2 - 15/02/2024 → Luis Ramírez recibe 600 soles
Ronda 3 - 15/03/2024 → Ruth Peña recibe 600 soles
Ronda 4 - 15/04/2024 → Domenica Yuyali recibe 600 soles
```

---

## 6. Registrar Pagos (ADMIN y SOCIO)

### 6.1 Opción A: ADMIN Registra Pagos de Todos

#### Paso 1: Ir a la Sección de Pagos
1. En el menú lateral, ve a **Operaciones** → **Pagos**
2. Verás la lista de pagos

#### Paso 2: Filtrar por Ronda
1. Usa el filtro **Ronda** para ver los pagos de una ronda específica
2. Selecciona "Ronda 1 - 15/01/2024"

#### Paso 3: Registrar un Pago
1. Clic en **+ Registrar Pago**
2. Completa el formulario:

   **Ejemplo: Registrar pago de María en Ronda 1**
   ```
   Ronda: Ronda 1 - 15/01/2024
   Participante: María Torres
   Junta: Junta de Ahorro Navideña
   Monto Pagado: 200
   Fecha de Pago: 2024-01-15
   Método de Pago: EFECTIVO
   Estado: PUNTUAL
   Observaciones: Pago completo
   ```

3. Clic en **Registrar Pago**

**Nota Importante:**
- Como María es la beneficiaria de la Ronda 1, el sistema calcula:
  - Recibe: 600 soles (pozo total)
  - Aporta: 200 soles
  - **Neto que recibe: 400 soles**

#### Paso 4: Registrar Pagos de los Demás
Repite para registrar los pagos de:
- Luis Ramírez: 100 soles
- Ruth Peña: 100 soles
- Domenica Yuyali: 200 soles

**Total recaudado en Ronda 1: 600 soles** ✅

---

### 6.2 Opción B: SOCIO Registra su Propio Pago

#### Paso 1: SOCIO Inicia Sesión
1. Cierra sesión como ADMIN
2. Inicia sesión como SOCIO:
   - **Usuario**: `mtorres`
   - **Contraseña**: `MTorrezFA521`

#### Paso 2: Ver Pagos Pendientes
1. En el menú lateral, ve a **Operaciones** → **Pagos**
2. Verás **solo tus pagos** (filtrados automáticamente)
3. Los pagos pendientes aparecen destacados

#### Paso 3: Registrar Mi Pago
1. Busca el pago pendiente de la Ronda 1
2. Clic en **Registrar Mi Pago**
3. Completa el formulario:

   ```
   Monto Pagado: 200
   Fecha de Pago: 2024-01-15
   Método de Pago: TRANSFERENCIA
   Estado: PUNTUAL
   ```

4. (Opcional) Sube un comprobante:
   - Clic en **Subir Comprobante**
   - Selecciona la imagen del comprobante
   - El sistema lo guarda automáticamente

5. Clic en **Registrar Pago**

✅ **El sistema valida automáticamente:**
- Que el pago sea tuyo (no puedes registrar pagos de otros)
- Que el monto sea correcto
- Calcula si es tu turno de cobro

---

## 7. Ver Reportes

### 7.1 Reportes como ADMIN

1. En el menú lateral, ve a **Análisis** → **Reportes**
2. Selecciona una junta del dropdown
3. Verás:
   - **Estadísticas Generales**: Total participantes, números, pozo
   - **Gráficos**: Distribución de pagos, estado de rondas
   - **Resumen**: Rondas completadas vs pendientes

### 7.2 Reportes como SOCIO

1. Ve a **Análisis** → **Reportes**
2. Verás **solo reportes de tus juntas**
3. Puedes ver:
   - Tus aportes totales
   - Estado de tus pagos
   - Próximas fechas de cobro

---

## 8. Ejemplo Completo Paso a Paso

### Escenario: "Junta de Ahorro Navideña"

#### **Día 1: Configuración (ADMIN)**

1. ✅ **Crear la Junta**
   - Nombre: "Junta de Ahorro Navideña"
   - Monto: 100 PEN
   - Frecuencia: MENSUAL
   - Inicio: 15/01/2024

2. ✅ **Agregar Participantes**
   - María (2 números, cobra 15/01)
   - Luis (1 número, cobra 15/02)
   - Ruth (1 número, cobra 15/03)
   - Domenica (2 números, cobra 15/04)

3. ✅ **Generar Rondas**
   - Sistema crea 4 rondas automáticamente

#### **Día 2: Primera Ronda - 15 de Enero**

**ADMIN notifica a los participantes:**
> "Hoy es la primera ronda. Todos deben aportar: María 200, Luis 100, Ruth 100, Domenica 200. Total: 600 soles para María."

**Los participantes pagan:**
- María: 200 soles (en persona)
- Luis: 100 soles (transferencia)
- Ruth: 100 soles (en persona)
- Domenica: 200 soles (transferencia)

**ADMIN registra los pagos:**
1. Va a **Pagos** → Filtra por "Ronda 1"
2. Registra cada pago conforme se recibe
3. Sube comprobantes de transferencias

**ADMIN entrega el pozo:**
- Total recaudado: 600 soles
- Se entrega a María: 600 soles
- María aportó: 200 soles
- **María recibe neto: 400 soles**

**ADMIN actualiza estado:**
- Va a **Rondas** → Ronda 1
- Cambia estado a **COMPLETADA**

#### **Día 3: Segunda Ronda - 15 de Febrero**

**Repite el proceso:**
- Todos aportan: María 200, Luis 100, Ruth 100, Domenica 200
- Total: 600 soles
- Se entrega a Luis: 600 soles
- **Luis recibe neto: 500 soles** (600 - 100)

#### **Día 4: Tercera Ronda - 15 de Marzo**

**Repite el proceso:**
- Todos aportan
- Total: 600 soles
- Se entrega a Ruth: 600 soles
- **Ruth recibe neto: 500 soles** (600 - 100)

#### **Día 5: Cuarta Ronda - 15 de Abril**

**Última ronda:**
- Todos aportan
- Total: 600 soles
- Se entrega a Domenica: 600 soles
- **Domenica recibe neto: 400 soles** (600 - 200)

#### **Resultado Final:**

| Participante | Aportó Total | Recibió | Balance |
|--------------|--------------|---------|---------|
| María | 800 (200×4) | 600 | -200 |
| Luis | 400 (100×4) | 600 | +200 |
| Ruth | 400 (100×4) | 600 | +200 |
| Domenica | 800 (200×4) | 600 | -200 |

**Nota:** El balance parece desigual, pero es porque:
- María y Domenica tienen más números (aportan más)
- Todos recibieron el mismo pozo (600 soles)
- Es el costo de tener más números (más aportes, mismo cobro)

---

## 🎯 Flujo de Trabajo Diario

### **Para ADMIN:**

**Cada vez que hay una ronda:**
1. ✅ Notificar a participantes la fecha y monto
2. ✅ Recibir los pagos
3. ✅ Registrar cada pago en el sistema
4. ✅ Subir comprobantes (si aplica)
5. ✅ Entregar el pozo al beneficiario
6. ✅ Actualizar estado de la ronda a COMPLETADA
7. ✅ Verificar reportes para seguimiento

### **Para SOCIO:**

**Cada vez que hay una ronda:**
1. ✅ Ver en el calendario la fecha de pago
2. ✅ Ver el monto que debo aportar
3. ✅ Realizar el pago
4. ✅ (Opcional) Registrar mi pago en el sistema
5. ✅ Subir comprobante si pagué por transferencia
6. ✅ Si es mi turno, recibir el pozo

---

## 💡 Consejos Prácticos

### **Para ADMIN:**

1. **Comunicación**: Usa el calendario para notificar fechas
2. **Registro oportuno**: Registra pagos tan pronto como se reciban
3. **Comprobantes**: Pide comprobantes para evitar confusiones
4. **Reportes**: Revisa reportes regularmente para detectar problemas
5. **Transparencia**: Comparte reportes con participantes

### **Para SOCIO:**

1. **Calendario**: Revisa el calendario regularmente
2. **Pagos puntuales**: Registra tus pagos a tiempo
3. **Comprobantes**: Guarda comprobantes de tus pagos
4. **Seguimiento**: Revisa tus reportes para ver tu estado

---

## ❓ Preguntas Frecuentes

**P: ¿Puedo crear múltiples juntas?**
R: Sí, puedes crear tantas juntas como necesites.

**P: ¿Un usuario puede estar en varias juntas?**
R: Sí, un usuario puede participar en múltiples juntas simultáneamente.

**P: ¿Qué pasa si alguien no paga?**
R: Marca el pago como TARDE o MORA. La ronda puede continuar con los demás pagos.

**P: ¿Puedo cambiar las fechas después?**
R: Sí, como ADMIN puedes editar la junta y las fechas de los participantes.

**P: ¿Los SOCIO pueden ver quién más participa?**
R: Sí, pueden ver la lista de participantes de sus juntas, pero no pueden modificarla.

---

## 🚀 ¡Listo para Usar!

El sistema está completamente funcional. Sigue estos pasos y tendrás tu junta de ahorro funcionando en minutos.

**¿Necesitas ayuda?** Revisa la documentación o contacta al administrador del sistema.

