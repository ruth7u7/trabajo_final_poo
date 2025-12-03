# 🔄 Flujo Visual del Sistema ROSCA Manager

## 📋 Diagrama de Flujo Simplificado

```
┌─────────────────────────────────────────────────────────────┐
│                    INICIO DEL SISTEMA                       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 1: ADMIN crea usuarios y asigna roles                │
│  - Ejecuta script SQL en Supabase                          │
│  - Usuarios: ADMIN y SOCIOs                                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 2: ADMIN crea una JUNTA                              │
│  Datos: nombre, monto_base, frecuencia, fecha_inicio       │
│  Ejemplo: "Junta Navideña", 100 PEN, MENSUAL, 15/01/2024  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 3: ADMIN agrega PARTICIPANTES a la junta             │
│  Datos: usuario, cantidad_numeros, fecha_cobro             │
│  Ejemplo: María (2 números), Luis (1 número), etc.        │
│  → Calcula: Pozo Total = monto_base × total_números         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 4: ADMIN genera RONDAS automáticamente                │
│  - Una ronda por cada participante                          │
│  - Asigna beneficiario según fecha_cobro                   │
│  - Calcula fechas según frecuencia                         │
│  Estado inicial: PENDIENTE                                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 5: ADMIN/SOCIO registran PAGOS                        │
│  - Cada participante paga su aporte en cada ronda          │
│  - El beneficiario recibe el pozo menos su aporte          │
│  - Se marca estado: PUNTUAL, TARDE, MORA                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 6: ADMIN actualiza estado de RONDA a COMPLETADA      │
│  - Cuando se entregó el pozo al beneficiario               │
│  - Sistema actualiza estadísticas                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  PASO 7: ADMIN/SOCIO consultan REPORTES                     │
│  - Estadísticas de juntas                                  │
│  - Estado de pagos                                         │
│  - Calendario de fechas                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Roles y Responsabilidades

### 👨‍💼 ADMIN (Administrador)

```
┌─────────────────────────────────────┐
│         ADMIN                        │
├─────────────────────────────────────┤
│ ✅ Crear Juntas                      │
│ ✅ Agregar Participantes             │
│ ✅ Generar Rondas                    │
│ ✅ Registrar Pagos (todos)          │
│ ✅ Ver Reportes (todas las juntas)   │
│ ✅ Configurar Sistema                │
└─────────────────────────────────────┘
```

### 👤 SOCIO (Participante)

```
┌─────────────────────────────────────┐
│         SOCIO                        │
├─────────────────────────────────────┤
│ ✅ Ver sus Juntas                    │
│ ✅ Ver Participantes (solo lectura)  │
│ ✅ Registrar sus Pagos              │
│ ✅ Subir Comprobantes                │
│ ✅ Ver Reportes (sus juntas)         │
│ ❌ NO puede crear juntas             │
│ ❌ NO puede agregar participantes    │
└─────────────────────────────────────┘
```

---

## 📊 Ejemplo Práctico: Flujo de una Ronda

### **Ronda 1 - 15 de Enero**

```
┌──────────────────────────────────────────────────────────┐
│  JUNTA: "Junta Navideña"                                │
│  Pozo Total: 600 soles (6 números × 100 soles)         │
│  Beneficiario: María Torres                             │
└──────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│  PAGOS REGISTRADOS:                                      │
│  ├─ María Torres: 200 soles (2 números)                 │
│  ├─ Luis Ramírez: 100 soles (1 número)                 │
│  ├─ Ruth Peña: 100 soles (1 número)                    │
│  └─ Domenica Yuyali: 200 soles (2 números)             │
│                                                          │
│  Total Recaudado: 600 soles ✅                           │
└──────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│  ENTREGA DEL POZO:                                       │
│  María recibe: 600 soles                                 │
│  Menos su aporte: -200 soles                             │
│  ─────────────────────────                               │
│  Neto que recibe: 400 soles 💰                           │
└──────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│  ACTUALIZACIÓN:                                          │
│  Estado Ronda: PENDIENTE → COMPLETADA ✅                 │
│  Sistema actualiza estadísticas                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🔐 Matriz de Permisos Visual

| Acción | ADMIN | SOCIO |
|--------|:-----:|:-----:|
| **Ver Juntas** | ✅ Todas | ✅ Solo propias |
| **Crear Juntas** | ✅ | ❌ |
| **Editar Juntas** | ✅ | ❌ |
| **Ver Participantes** | ✅ Todos | ✅ Solo de sus juntas |
| **Agregar Participantes** | ✅ | ❌ |
| **Generar Rondas** | ✅ | ❌ |
| **Ver Rondas** | ✅ Todas | ✅ Solo de sus juntas |
| **Registrar Pagos** | ✅ Todos | ✅ Solo propios |
| **Subir Comprobantes** | ✅ Todos | ✅ Solo propios |
| **Ver Reportes** | ✅ Todos | ✅ Solo de sus juntas |
| **Configuración** | ✅ | ❌ |

---

## 📅 Timeline de una Junta (Ejemplo)

```
Enero 2024
├─ 15/01: Ronda 1 → María recibe 600 soles
│   └─ Todos pagan: María(200), Luis(100), Ruth(100), Domenica(200)
│
Febrero 2024
├─ 15/02: Ronda 2 → Luis recibe 600 soles
│   └─ Todos pagan: María(200), Luis(100), Ruth(100), Domenica(200)
│
Marzo 2024
├─ 15/03: Ronda 3 → Ruth recibe 600 soles
│   └─ Todos pagan: María(200), Luis(100), Ruth(100), Domenica(200)
│
Abril 2024
└─ 15/04: Ronda 4 → Domenica recibe 600 soles
    └─ Todos pagan: María(200), Luis(100), Ruth(100), Domenica(200)
```

**Resultado final:**
- Cada participante aportó: 600 soles (suma de todos sus aportes)
- Cada participante recibió: 600 soles (una vez)
- **Balance: 0** (todos aportaron y recibieron lo mismo)

---

## 🎬 Secuencia de Uso Típica

### **Para ADMIN:**

1. **Iniciar sesión** → `jparedes` / `johan123@PA`
2. **Ir a Juntas** → Ver lista de juntas
3. **Crear Nueva Junta** → Completar formulario
4. **Agregar Participantes** → Seleccionar usuarios y definir números
5. **Generar Rondas** → Sistema crea automáticamente
6. **Registrar Pagos** → Conforme se reciben
7. **Ver Reportes** → Seguimiento y estadísticas

### **Para SOCIO:**

1. **Iniciar sesión** → `mtorres` / `MTorrezFA521`
2. **Ir a Dashboard** → Ver sus juntas
3. **Ver Calendario** → Próximas fechas de pago
4. **Ir a Pagos** → Ver pagos pendientes
5. **Registrar Mi Pago** → Completar y subir comprobante
6. **Ver Reportes** → Estado de sus juntas

---

## 💰 Cálculos Importantes

### **Cálculo del Pozo Total:**
```
Pozo Total = monto_base × total_números

Ejemplo:
- monto_base = 100 soles
- Participantes: María(2), Luis(1), Ruth(1), Domenica(2)
- Total números = 2 + 1 + 1 + 2 = 6
- Pozo Total = 100 × 6 = 600 soles
```

### **Cálculo del Aporte por Participante:**
```
Aporte = monto_base × cantidad_numeros

Ejemplo:
- María tiene 2 números
- Aporte de María = 100 × 2 = 200 soles por fecha
```

### **Cálculo del Neto que Recibe el Beneficiario:**
```
Neto = Pozo Total - Aporte del Beneficiario

Ejemplo:
- María es beneficiaria
- Pozo Total = 600 soles
- Aporte de María = 200 soles
- Neto que recibe = 600 - 200 = 400 soles
```

---

## 🎯 Resumen Ejecutivo

**¿Qué hace el sistema?**
- Gestiona grupos de ahorro rotativo donde personas aportan dinero periódicamente y cada una recibe el pozo total una vez.

**¿Qué hace el ADMIN?**
- Crea juntas, agrega participantes, genera rondas, registra pagos y gestiona todo el sistema.

**¿Qué hace el SOCIO?**
- Ve sus juntas, registra sus propios pagos y consulta reportes de sus juntas.

**¿Qué datos necesito ingresar?**
1. **Usuarios** (una vez, vía SQL)
2. **Juntas** (nombre, monto, frecuencia, fecha inicio)
3. **Participantes** (usuario, números, fecha cobro)
4. **Pagos** (monto, fecha, método, comprobante)

**¿Cómo funciona?**
1. ADMIN crea la junta y agrega participantes
2. Sistema genera rondas automáticamente
3. Cada ronda, todos aportan y uno recibe el pozo
4. Se registran los pagos y se actualiza el estado
5. Al final, todos aportaron y recibieron lo mismo

¡Es así de simple! 🚀

