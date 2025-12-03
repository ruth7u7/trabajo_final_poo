import apiClient from '@/api/apiClient'
import type { Junta, EstadisticaJunta } from '@/types'

export const juntasService = {
  async getAll(): Promise<Junta[]> {
    const { data } = await apiClient.get<Junta[]>('/juntas')
    return data
  },

  async getById(id: number): Promise<Junta | null> {
    const { data } = await apiClient.get<Junta>(`/juntas/${id}`)
    return data
  },

  async create(junta: {
    nombre: string
    monto_base: number
    moneda: 'PEN' | 'USD'
    frecuencia: 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'
    fecha_inicio: string
    estado?: 'ACTIVA' | 'FINALIZADA' | 'CANCELADA'
    descripcion?: string
  }): Promise<Junta> {
    const { data } = await apiClient.post<Junta>('/juntas', junta)
    return data
  },

  async update(id: number, updates: Partial<Junta>): Promise<Junta> {
    const { data } = await apiClient.patch<Junta>(`/juntas/${id}`, updates)
    return data
  },

  async getEstadisticas(juntaId: number): Promise<EstadisticaJunta> {
    const { data } = await apiClient.get<EstadisticaJunta>(`/reportes/junta/${juntaId}/estadisticas`)
    return data
  },
}

