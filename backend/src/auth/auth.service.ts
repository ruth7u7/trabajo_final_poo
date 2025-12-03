import { Injectable, UnauthorizedException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { LoginDto } from './dto'
import { comparePassword } from '../utils/password.util'

@Injectable()
export class AuthService {
  constructor(private supabase: SupabaseService) {}

  async login(loginDto: LoginDto) {
    const client = this.supabase.getClient()

    // Buscar usuario por username
    const { data: usuario, error: usuarioError } = await client
      .from('usuarios')
      .select('*')
      .eq('username', loginDto.username)
      .eq('activo', true)
      .single()

    if (usuarioError || !usuario) {
      throw new UnauthorizedException('Credenciales inválidas')
    }

    // Verificar contraseña
    const isPasswordValid = await comparePassword(
      loginDto.password,
      usuario.password
    )

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas')
    }

    // Obtener roles del usuario
    const { data: roles, error: rolesError } = await client
      .from('usuarios_rol')
      .select(`
        *,
        rol:rol(*)
      `)
      .eq('id_usuario', usuario.id_usuario)
      .eq('activo', true)

    if (rolesError) {
      throw new UnauthorizedException('Error al obtener roles del usuario')
    }

    // Formatear respuesta
    const rolesFormateados = (roles || []).map((ur: any) => ({
      id_rol: ur.rol?.id_rol,
      nombre_rol: ur.rol?.nombre_rol,
      descripcion: ur.rol?.descripcion,
    }))

    // Remover password de la respuesta
    const { password, ...usuarioSinPassword } = usuario

    return {
      usuario: {
        ...usuarioSinPassword,
        roles: rolesFormateados,
      },
      message: 'Login exitoso',
    }
  }


  async validateUser(userId: number) {
    const client = this.supabase.getClient()

    const { data: usuario, error } = await client
      .from('usuarios')
      .select('*')
      .eq('id_usuario', userId)
      .eq('activo', true)
      .single()

    if (error || !usuario) {
      return null
    }

    // Obtener roles
    const { data: roles } = await client
      .from('usuarios_rol')
      .select(`
        *,
        rol:rol(*)
      `)
      .eq('id_usuario', usuario.id_usuario)
      .eq('activo', true)

    const rolesFormateados = (roles || []).map((ur: any) => ({
      id_rol: ur.rol?.id_rol,
      nombre_rol: ur.rol?.nombre_rol,
    }))

    return {
      ...usuario,
      roles: rolesFormateados,
    }
  }
}

