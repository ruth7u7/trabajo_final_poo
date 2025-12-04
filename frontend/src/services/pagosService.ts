import apiClient from '@/api/apiClient'
import type { Pago } from '@/types'

export interface MetodoPago {
  id_metodo_pago: number
  nombre: string
  descripcion?: string
  activo: boolean
  created_at: string
}

export const pagosService = {
  async getAll(): Promise<Pago[]> {
    const { data } = await apiClient.get<Pago[]>('/pagos')
    return data
  },

  async getByRonda(rondaId: number): Promise<Pago[]> {
    const { data } = await apiClient.get<Pago[]>(`/pagos/ronda/${rondaId}`)
    return data
  },

  async getByParticipante(participanteId: number): Promise<Pago[]> {
    const { data } = await apiClient.get<Pago[]>(`/pagos/participante/${participanteId}`)
    return data
  },

  async getByJunta(juntaId: number): Promise<Pago[]> {
    const { data } = await apiClient.get<Pago[]>(`/pagos/junta/${juntaId}`)
    return data
  },

  async getMetodosPago(): Promise<MetodoPago[]> {
    const { data } = await apiClient.get<MetodoPago[]>('/pagos/metodos-pago')
    return data
  },

  async create(pago: {
    id_ronda: number
    id_participante: number
    id_junta: number
    monto_pagado: number
    fecha_pago?: string
    estado?: 'PENDIENTE' | 'PUNTUAL' | 'TARDE' | 'MORA' | 'EXONERADO'
    id_metodo_pago?: number
    comprobante_url?: string
    observaciones?: string
  }): Promise<Pago> {
    const { data } = await apiClient.post<Pago>('/pagos', pago)
    return data
  },

  async uploadComprobante(file: File, pagoId: number): Promise<string> {
    const formData = new FormData()
    formData.append('file', file)
    
    const { data } = await apiClient.post<{ url: string }>(`/pagos/${pagoId}/comprobante`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    
    return data.url
  },
}

