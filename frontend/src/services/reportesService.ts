import apiClient from '@/api/apiClient'
import type { EstadisticaJunta } from '@/types'

export const reportesService = {
  async getEstadisticasJunta(juntaId: number): Promise<EstadisticaJunta> {
    const { data } = await apiClient.get<EstadisticaJunta>(`/reportes/junta/${juntaId}/estadisticas`)
    return data
  },
}

