import apiClient from '@/api/apiClient'
import type { Ronda } from '@/types'

export const rondasService = {
  async getByJunta(juntaId: number): Promise<Ronda[]> {
    const { data } = await apiClient.get<Ronda[]>(`/rondas/junta/${juntaId}`)
    return data
  },

  async generateRondas(juntaId: number): Promise<Ronda[]> {
    const { data } = await apiClient.post<Ronda[]>(`/rondas/junta/${juntaId}/generar`)
    return data
  },

  async updateEstado(id: number, estado: Ronda['estado']): Promise<Ronda> {
    const { data } = await apiClient.patch<Ronda>(`/rondas/${id}/estado`, { estado })
    return data
  },
}

