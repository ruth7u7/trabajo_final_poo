import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler()
    )

    if (!requiredRoles) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const user = request.user

    if (!user) {
      throw new ForbiddenException('Usuario no autenticado')
    }

    const hasRole = requiredRoles.some((role) =>
      user.roles?.some((r: any) => r.nombre_rol === role)
    )

    if (!hasRole) {
      throw new ForbiddenException('No tienes permisos para realizar esta acción')
    }

    return true
  }
}

