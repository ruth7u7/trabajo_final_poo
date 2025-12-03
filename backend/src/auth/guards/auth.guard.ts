import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common'
import { SupabaseService } from '../../core/supabase/supabase.service'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()
    
    // Obtener usuario del header (enviado por el frontend)
    const userId = request.headers['x-user-id']
    const username = request.headers['x-username']

    if (!userId && !username) {
      throw new UnauthorizedException('Usuario no autenticado')
    }

    try {
      const client = this.supabase.getClient()
      
      // Buscar usuario por ID o username
      let query = client.from('usuarios').select('*').eq('activo', true)
      
      if (userId) {
        query = query.eq('id_usuario', parseInt(userId))
      } else if (username) {
        query = query.eq('username', username)
      }

      const { data: usuario, error } = await query.single()

      if (error || !usuario) {
        throw new UnauthorizedException('Usuario no encontrado')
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
        throw new UnauthorizedException('Error al obtener roles')
      }

      const rolesFormateados = (roles || []).map((ur: any) => ({
        id_rol: ur.rol?.id_rol,
        nombre_rol: ur.rol?.nombre_rol,
      }))

      const isAdmin = rolesFormateados.some((r) => r.nombre_rol === 'ADMIN')

      // Adjuntar usuario a la request
      request.user = {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        username: usuario.username,
        email: usuario.email,
        roles: rolesFormateados,
        isAdmin,
      }

      return true
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error
      }
      throw new UnauthorizedException('Error de autenticación')
    }
  }
}

