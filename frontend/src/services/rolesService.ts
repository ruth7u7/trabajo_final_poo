import apiClient from '@/api/apiClient'
import type { Rol, UsuarioRol } from '@/types'

export const rolesService = {
  async getAll(): Promise<Rol[]> {
    const { data } = await apiClient.get<Rol[]>('/roles')
    return data
  },

  async getByUsuario(usuarioId: number): Promise<UsuarioRol[]> {
    const { data } = await apiClient.get<UsuarioRol[]>(`/roles/usuario/${usuarioId}`)
    return data
  },

  async asignarRol(usuarioId: number, rolId: number): Promise<UsuarioRol> {
    const { data } = await apiClient.post<UsuarioRol>('/roles/asignar', {
      id_usuario: usuarioId,
      id_rol: rolId,
    })
    return data
  },

  async removerRol(usuarioRolId: number): Promise<void> {
    await apiClient.delete(`/roles/${usuarioRolId}`)
  },
}

