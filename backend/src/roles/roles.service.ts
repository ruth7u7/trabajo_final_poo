import { Injectable } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { AsignarRolDto } from './dto'

@Injectable()
export class RolesService {
  constructor(private supabase: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabase
      .getClient()
      .from('rol')
      .select('*')
      .eq('activo', true)
      .order('nombre_rol', { ascending: true })

    if (error) throw error
    return data
  }

  async getByUsuario(usuarioId: number) {
    const { data, error } = await this.supabase
      .getClient()
      .from('usuarios_rol')
      .select(`
        *,
        rol:rol(*)
      `)
      .eq('id_usuario', usuarioId)
      .eq('activo', true)

    if (error) throw error
    return data
  }

  async asignarRol(asignarRolDto: AsignarRolDto) {
    const { data, error } = await this.supabase
      .getClient()
      .from('usuarios_rol')
      .insert({
        id_usuario: asignarRolDto.id_usuario,
        id_rol: asignarRolDto.id_rol,
        activo: true,
      })
      .select(`
        *,
        rol:rol(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  async removerRol(usuarioRolId: number) {
    const { data, error } = await this.supabase
      .getClient()
      .from('usuarios_rol')
      .update({ activo: false })
      .eq('id_usuario_rol', usuarioRolId)
      .select()
      .single()

    if (error) throw error
    return data
  }
}

