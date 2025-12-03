# 📚 Guía Completa de Funcionamiento del Sistema ROSCA Manager

## 🎯 ¿Qué es ROSCA Manager?

ROSCA Manager es un sistema web para gestionar **Juntas de Ahorro Rotativo** (ROSCA - Rotating Savings and Credit Association). Este sistema permite administrar grupos de personas que se reúnen periódicamente para ahorrar dinero de forma rotativa.

---

## 👥 Roles del Sistema

### 🔴 ADMIN (Administrador)
- **Acceso completo** a todas las funcionalidades
- Puede crear, editar y eliminar juntas
- Gestiona participantes, pagos y rondas
- Ve reportes de todas las juntas
- Configura el sistema

### 🟢 SOCIO (Participante)
- **Acceso limitado** a sus propias juntas
- Solo puede ver información de juntas donde participa
- Puede registrar sus propios pagos
- Ve reportes solo de sus juntas
- **NO puede** crear juntas ni agregar participantes

---

## 🔄 Flujo Completo del Sistema

### **PASO 1: Configuración Inicial (Solo ADMIN)**

#### 1.1 Crear Usuarios y Asignar Roles
El ADMIN debe crear usuarios en la base de datos y asignarles roles:

**Usuarios de ejemplo:**
- **Johan Paredes** (ADMIN) - `jparedes` / `johan123@PA`
- **María Torres** (SOCIO) - `mtorres` / `MTorrezFA521`
- **Luis Ramírez** (SOCIO) - `lramirez` / `TempPass123!`
- **Ruth Peña** (SOCIO) - `ruthpv` / `ruth123`
- **Domenica Yuyali** (SOCIO) - `domenika123` / `domenica123`

**Cómo crear usuarios:**
1. Ejecutar el script SQL: `backend/INSERT_USUARIOS_SIMPLE.sql` en Supabase
2. Los usuarios se crearán automáticamente con sus roles asignados

---

### **PASO 2: Crear una Junta (Solo ADMIN)**

#### 2.1 ¿Qué es una Junta?
Una **Junta** es un grupo de personas que se comprometen a aportar una cantidad fija de dinero periódicamente. Cada participante tiene un turno para recibir el "pozo" (suma total de todos los aportes).

#### 2.2 Datos Necesarios para Crear una Junta

**Ejemplo: "Junta de Ahorro Navideña"**

```json
{
  "nombre": "Junta de Ahorro Navideña",
  "monto_base": 100,              // Cada participante aporta 100 soles
  "moneda": "PEN",                // PEN (Soles) o USD (Dólares)
  "frecuencia": "MENSUAL",        // SEMANAL, QUINCENAL o MENSUAL
  "fecha_inicio": "2024-01-15",   // Fecha de inicio de la primera ronda
  "descripcion": "Junta para ahorrar para navidad"
}
```

**Explicación de campos:**
- **nombre**: Nombre descriptivo de la junta
- **monto_base**: Cantidad que cada participante debe aportar por fecha
- **moneda**: Moneda en la que se manejará (PEN o USD)
- **frecuencia**: Cada cuánto se reúnen (SEMANAL, QUINCENAL, MENSUAL)
- **fecha_inicio**: Cuándo comienza la primera ronda
- **descripcion**: Información adicional (opcional)

#### 2.3 Proceso de Creación
1. ADMIN inicia sesión
2. Va a **Juntas** → **Crear Nueva Junta**
3. Completa el formulario con los datos
4. El sistema crea la junta con estado **ACTIVA**

---

### **PASO 3: Agregar Participantes (Solo ADMIN)**

#### 3.1 ¿Qué es un Participante?
Un **Participante** es una persona que forma parte de una junta. Puede tener uno o más "números" (participaciones) en la junta.

#### 3.2 Datos Necesarios para Agregar un Participante

**Ejemplo: Agregar a María Torres a la Junta**

```json
{
  "id_junta": 1,                  // ID de la junta creada
  "id_usuario": 2,                // ID del usuario (María Torres)
  "cantidad_numeros": 2,          // María tiene 2 números (aportará 200 soles)
  "fecha_cobro": "2024-03-15",   // Fecha en que le tocará recibir el pozo
  "observaciones": "Participante activo"
}
```

**Explicación:**
- **id_junta**: La junta a la que pertenece
- **id_usuario**: El usuario que será participante (debe existir en el sistema)
- **cantidad_numeros**: Cuántas participaciones tiene (si tiene 2 números, aporta el doble)
- **fecha_cobro**: Cuándo le tocará recibir el pozo total
- **observaciones**: Notas adicionales (opcional)

**Cálculo del aporte:**
- Si `monto_base = 100` y `cantidad_numeros = 2`
- El participante aporta: **100 × 2 = 200 soles** por fecha

#### 3.3 Proceso de Agregar Participantes
1. ADMIN va a la junta creada
2. Clic en **Agregar Participante**
3. Selecciona el usuario de la lista
4. Define cantidad de números y fecha de cobro
5. El sistema agrega al participante

**Ejemplo práctico:**
- **Junta**: "Junta de Ahorro Navideña" (monto_base: 100)
- **Participantes**:
  - María Torres: 2 números → aporta 200 soles/fecha
  - Luis Ramírez: 1 número → aporta 100 soles/fecha
  - Ruth Peña: 1 número → aporta 100 soles/fecha
  - Domenica Yuyali: 2 números → aporta 200 soles/fecha

**Total de números**: 6 números
**Pozo total por ronda**: 100 × 6 = **600 soles**

---

### **PASO 4: Generar Rondas (Solo ADMIN)**

#### 4.1 ¿Qué es una Ronda?
Una **Ronda** es una reunión donde todos los participantes aportan dinero y uno de ellos recibe el pozo total.

#### 4.2 Proceso de Generación
1. ADMIN va a la junta
2. Clic en **Generar Rondas**
3. El sistema automáticamente:
   - Crea una ronda por cada participante
   - Asigna el orden según las fechas de cobro
   - Calcula las fechas según la frecuencia
   - Asigna el beneficiario de cada ronda

**Ejemplo con frecuencia MENSUAL:**
- **Ronda 1** (15/01/2024): María Torres recibe 600 soles
- **Ronda 2** (15/02/2024): Luis Ramírez recibe 600 soles
- **Ronda 3** (15/03/2024): Ruth Peña recibe 600 soles
- **Ronda 4** (15/04/2024): Domenica Yuyali recibe 600 soles

**Estado de rondas:**
- **PENDIENTE**: Aún no se ha realizado
- **EN_PROCESO**: Se está realizando actualmente
- **COMPLETADA**: Ya se completó y se entregó el pozo

---

### **PASO 5: Registrar Pagos (ADMIN y SOCIO)**

#### 5.1 ¿Qué es un Pago?
Un **Pago** es el registro de que un participante aportó su dinero en una ronda específica.

#### 5.2 Datos Necesarios para Registrar un Pago

**Ejemplo: María registra su pago en la Ronda 1**

```json
{
  "id_ronda": 1,                  // Ronda en la que está pagando
  "id_participante": 1,            // Participante que paga (María)
  "id_junta": 1,                  // Junta a la que pertenece
  "monto_pagado": 200,            // Cuánto pagó (debe ser 200 según sus números)
  "fecha_pago": "2024-01-15",     // Fecha en que pagó
  "metodo_pago": "EFECTIVO",      // Cómo pagó (EFECTIVO, TRANSFERENCIA, etc.)
  "estado": "PUNTUAL",            // PUNTUAL, TARDE, MORA, etc.
  "observaciones": "Pago completo"
}
```

#### 5.3 Casos Especiales

**Caso 1: Es su turno de cobro**
- Si María está en la Ronda 1 (su turno de cobro)
- Recibe 600 soles del pozo
- Pero debe aportar 200 soles
- **Descuento aplicado**: 600 - 200 = 400 soles netos que recibe

**Caso 2: Pago tardío**
- Si Luis paga después de la fecha límite
- Estado: **TARDE** o **MORA**
- Se registra la fecha real de pago

**Caso 3: Pago parcial**
- Si Ruth paga solo 50 soles de los 100 que debe
- Estado: **PENDIENTE** o **MORA**
- Se registra el monto pagado

#### 5.4 Proceso de Registro

**Para ADMIN:**
1. Va a **Pagos** → Selecciona la ronda
2. Clic en **Registrar Pago**
3. Selecciona participante y completa datos
4. Opcional: Sube comprobante

**Para SOCIO:**
1. Va a **Pagos** → Ve sus pagos pendientes
2. Clic en **Registrar Mi Pago**
3. Completa datos y sube comprobante
4. **Solo puede registrar sus propios pagos**

---

### **PASO 6: Ver Reportes y Estadísticas**

#### 6.1 ¿Qué información muestran los reportes?

**Para ADMIN:**
- Estadísticas de todas las juntas
- Total de participantes
- Montos totales aportados
- Rondas completadas vs pendientes
- Gráficos y análisis

**Para SOCIO:**
- Estadísticas solo de sus juntas
- Sus aportes totales
- Estado de sus pagos
- Próximas fechas de cobro

#### 6.2 Tipos de Reportes

1. **Reporte por Junta:**
   - Total de participantes
   - Total de números
   - Pozo total
   - Rondas completadas/pendientes
   - Monto total aportado

2. **Reporte de Pagos:**
   - Pagos puntuales vs tardíos
   - Montos por participante
   - Historial completo

3. **Reporte de Calendario:**
   - Próximas fechas de pago
   - Fechas de cobro
   - Rondas programadas

---

## 📊 Ejemplo Completo: Junta de Ahorro Navideña

### **Configuración Inicial**

**Junta creada:**
```
Nombre: Junta de Ahorro Navideña
Monto Base: 100 PEN
Frecuencia: MENSUAL
Fecha Inicio: 15/01/2024
```

**Participantes agregados:**
1. María Torres - 2 números (aporta 200/fecha) - Cobra: 15/01
2. Luis Ramírez - 1 número (aporta 100/fecha) - Cobra: 15/02
3. Ruth Peña - 1 número (aporta 100/fecha) - Cobra: 15/03
4. Domenica Yuyali - 2 números (aporta 200/fecha) - Cobra: 15/04

**Total:** 6 números → Pozo: 600 soles por ronda

### **Rondas Generadas**

| Ronda | Fecha | Beneficiario | Monto a Recibir | Estado |
|-------|-------|--------------|-----------------|--------|
| 1 | 15/01/2024 | María Torres | 600 soles | PENDIENTE |
| 2 | 15/02/2024 | Luis Ramírez | 600 soles | PENDIENTE |
| 3 | 15/03/2024 | Ruth Peña | 600 soles | PENDIENTE |
| 4 | 15/04/2024 | Domenica Yuyali | 600 soles | PENDIENTE |

### **Ronda 1 - 15 de Enero**

**Pagos registrados:**
- María Torres: 200 soles (es su turno, recibe 600 - 200 = 400 netos)
- Luis Ramírez: 100 soles
- Ruth Peña: 100 soles
- Domenica Yuyali: 200 soles

**Total recaudado:** 600 soles
**Entregado a María:** 600 soles
**Estado:** COMPLETADA

### **Ronda 2 - 15 de Febrero**

**Pagos registrados:**
- María Torres: 200 soles
- Luis Ramírez: 100 soles (es su turno, recibe 600 - 100 = 500 netos)
- Ruth Peña: 100 soles
- Domenica Yuyali: 200 soles

**Total recaudado:** 600 soles
**Entregado a Luis:** 600 soles
**Estado:** COMPLETADA

Y así sucesivamente...

---

## 🔐 Seguridad y Permisos

### **Lo que puede hacer ADMIN:**
✅ Crear, editar y eliminar juntas
✅ Agregar y eliminar participantes
✅ Generar rondas
✅ Registrar pagos de cualquier participante
✅ Ver reportes de todas las juntas
✅ Configurar el sistema

### **Lo que puede hacer SOCIO:**
✅ Ver sus juntas
✅ Ver participantes de sus juntas (solo lectura)
✅ Ver rondas de sus juntas
✅ Registrar sus propios pagos
✅ Subir comprobantes de sus pagos
✅ Ver reportes de sus juntas
❌ **NO puede** crear juntas
❌ **NO puede** agregar participantes
❌ **NO puede** registrar pagos de otros
❌ **NO puede** ver datos de otras juntas

---

## 📝 Checklist para Poner en Marcha una Junta

### **Para ADMIN:**

1. ✅ **Usuarios creados** en la base de datos
2. ✅ **Crear la junta** con datos básicos
3. ✅ **Agregar participantes** (usuarios existentes)
4. ✅ **Definir fechas de cobro** para cada participante
5. ✅ **Generar rondas** automáticamente
6. ✅ **Comunicar a los participantes** las fechas y montos
7. ✅ **Registrar pagos** conforme se reciben
8. ✅ **Entregar el pozo** al beneficiario de cada ronda
9. ✅ **Actualizar estado** de rondas completadas
10. ✅ **Generar reportes** para seguimiento

---

## 🎯 Casos de Uso Comunes

### **Caso 1: Un participante no pagó a tiempo**
1. ADMIN ve el pago pendiente en el calendario
2. Marca el pago como **TARDE** o **MORA**
3. Registra la fecha real de pago cuando se recibe
4. El sistema actualiza las estadísticas

### **Caso 2: Un participante quiere salir de la junta**
1. ADMIN va a la junta
2. Elimina al participante (solo si no ha cobrado aún)
3. El sistema recalcula las rondas pendientes

### **Caso 3: Un participante quiere agregar más números**
1. ADMIN va a la junta
2. Actualiza la cantidad de números del participante
3. El sistema recalcula su aporte y el pozo total

### **Caso 4: Un SOCIO quiere ver su estado**
1. SOCIO inicia sesión
2. Va a **Dashboard** → Ve sus juntas
3. Ve sus pagos pendientes y completados
4. Ve el calendario con sus fechas de cobro
5. Ve reportes de sus juntas

---

## 💡 Consejos y Mejores Prácticas

1. **Comunicación clara**: Informa a los participantes las fechas y montos
2. **Registro oportuno**: Registra los pagos tan pronto como se reciban
3. **Comprobantes**: Pide comprobantes para evitar confusiones
4. **Seguimiento**: Revisa regularmente los reportes para detectar problemas
5. **Transparencia**: Comparte reportes con los participantes

---

## 🚀 Próximos Pasos

Una vez que tengas el sistema funcionando:

1. **Crear tu primera junta** siguiendo los pasos
2. **Agregar participantes** reales
3. **Generar las rondas**
4. **Comenzar a registrar pagos**
5. **Usar los reportes** para seguimiento

---

## ❓ Preguntas Frecuentes

**P: ¿Puedo tener múltiples juntas activas?**
R: Sí, puedes crear tantas juntas como necesites.

**P: ¿Un usuario puede participar en múltiples juntas?**
R: Sí, un usuario puede ser participante en varias juntas simultáneamente.

**P: ¿Qué pasa si un participante no paga?**
R: Se marca como TARDE o MORA, pero la ronda puede continuar con los demás pagos.

**P: ¿Puedo cambiar las fechas después de crear la junta?**
R: Sí, como ADMIN puedes editar la junta y las fechas de los participantes.

**P: ¿Los SOCIO pueden ver quién más participa?**
R: Sí, pueden ver la lista de participantes de sus juntas, pero no pueden modificarla.

---

¡El sistema está listo para usar! 🎉

