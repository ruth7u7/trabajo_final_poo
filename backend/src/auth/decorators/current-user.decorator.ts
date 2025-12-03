import { createParamDecorator, ExecutionContext } from '@nestjs/common'

export interface CurrentUserData {
  id_usuario: number
  nombre_completo: string
  username: string
  email?: string
  roles: Array<{ id_rol: number; nombre_rol: string }>
  isAdmin: boolean
}

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): CurrentUserData => {
    const request = ctx.switchToHttp().getRequest()
    return request.user
  }
)

