// Tipos basados en la estructura de Supabase

export type Moneda = 'PEN' | 'USD'

export type Frecuencia = 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'

export type EstadoRonda = 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADA'

export type EstadoJunta = 'ACTIVA' | 'FINALIZADA' | 'CANCELADA'

export type EstadoPago = 'PENDIENTE' | 'PUNTUAL' | 'TARDE' | 'MORA' | 'EXONERADO'

// -----------------------------------------------------------------------------
// ROLES
// -----------------------------------------------------------------------------
export interface Rol {
  id_rol: number
  nombre_rol: string
  descripcion?: string
  activo: boolean
  created_at: string
}

export interface UsuarioRol {
  id_usuario_rol: number
  id_usuario: number
  id_rol: number
  fecha_asignacion: string
  activo: boolean
  // Relaciones
  rol?: Rol
  usuario?: Usuario
}

// -----------------------------------------------------------------------------
// USUARIOS
// -----------------------------------------------------------------------------
export interface Usuario {
  id_usuario: number
  nombre_completo: string
  dni: string
  telefono?: string
  email?: string
  username: string
  fecha_registro: string
  activo: boolean
  // Relaciones
  roles?: Rol[]
}

// -----------------------------------------------------------------------------
// JUNTAS
// -----------------------------------------------------------------------------
export interface Junta {
  id_junta: number
  nombre: string
  monto_base: number
  moneda: Moneda
  frecuencia: Frecuencia
  fecha_inicio: string
  fecha_fin?: string
  estado: EstadoJunta
  total_numeros: number
  pozo_total: number
  descripcion?: string
  created_at: string
  updated_at: string
}

// -----------------------------------------------------------------------------
// PARTICIPANTES
// -----------------------------------------------------------------------------
export interface Participante {
  id_participante: number
  id_junta: number
  id_usuario: number
  cantidad_numeros: number
  fecha_cobro?: string
  ha_cobrado: boolean
  fecha_real_cobro?: string
  monto_cobrado?: number
  observaciones?: string
  created_at: string
  // Relaciones
  usuario?: Usuario
  junta?: Junta
  // Campo calculado (no existe en BD, se calcula en consultas)
  aporte_por_fecha?: number
}

// -----------------------------------------------------------------------------
// RONDAS
// -----------------------------------------------------------------------------
export interface Ronda {
  id_ronda: number
  id_junta: number
  numero_ronda: number
  fecha_ronda: string
  fecha_limite?: string
  estado: EstadoRonda
  id_participante_beneficiario?: number
  monto_entregado?: number
  notas?: string
  created_at: string
  // Relaciones
  participante?: Participante
  junta?: Junta
}

// -----------------------------------------------------------------------------
// PAGOS
// -----------------------------------------------------------------------------
export interface MetodoPago {
  id_metodo_pago: number
  nombre: string
  descripcion?: string
  activo: boolean
  created_at: string
}

export interface Pago {
  id_pago: number
  id_ronda: number
  id_participante: number
  id_junta: number
  monto_esperado: number
  monto_pagado: number
  fecha_pago?: string
  es_su_turno_cobro: boolean
  aporto_al_cobrar?: boolean
  descuento_aplicado: number
  estado: EstadoPago
  id_metodo_pago?: number
  comprobante_url?: string
  observaciones?: string
  created_at: string
  // Relaciones
  ronda?: Ronda
  participante?: Participante
  junta?: Junta
  metodo_pago?: MetodoPago
}

export interface EstadisticaJunta {
  total_participantes: number
  total_numeros: number
  pozo_total: number
  rondas_completadas: number
  rondas_pendientes: number
  monto_total_aportado: number
}

