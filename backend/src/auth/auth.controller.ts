import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { LoginDto } from './dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiResponse({
    status: 200,
    description: 'Login exitoso',
    schema: {
      example: {
        usuario: {
          id_usuario: 1,
          nombre_completo: 'Johan Paredes',
          username: 'jparedes',
          email: 'johan@hotmail.com',
          roles: [
            {
              id_rol: 1,
              nombre_rol: 'ADMIN',
              descripcion: 'Administrador del sistema con acceso completo',
            },
          ],
        },
        message: 'Login exitoso',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto)
  }
}

