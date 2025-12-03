import apiClient from '@/api/apiClient'
import type { Participante } from '@/types'

export const participantesService = {
  async getByJunta(juntaId: number): Promise<Participante[]> {
    const { data } = await apiClient.get<Participante[]>(`/participantes/junta/${juntaId}`)
    return data
  },

  async create(participante: {
    id_junta: number
    id_usuario: number
    cantidad_numeros: number
    fecha_cobro?: string
    observaciones?: string
  }): Promise<Participante> {
    const { data } = await apiClient.post<Participante>('/participantes', participante)
    return data
  },

  async updateCantidadNumeros(id: number, cantidadNumeros: number): Promise<Participante> {
    const { data } = await apiClient.patch<Participante>(`/participantes/${id}/cantidad-numeros`, {
      cantidad_numeros: cantidadNumeros,
    })
    return data
  },

  async updateFechaCobro(id: number, fechaCobro: string): Promise<Participante> {
    const { data } = await apiClient.patch<Participante>(`/participantes/${id}/fecha-cobro`, {
      fecha_cobro: fechaCobro,
    })
    return data
  },
}

