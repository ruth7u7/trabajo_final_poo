import { Controller, Get, Post, Delete, Param, Body, ParseIntPipe } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { RolesService } from './roles.service'
import { AsignarRolDto } from './dto'

@ApiTags('roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los roles' })
  async findAll() {
    return this.rolesService.findAll()
  }

  @Get('usuario/:usuarioId')
  @ApiOperation({ summary: 'Obtener roles de un usuario' })
  async getByUsuario(@Param('usuarioId', ParseIntPipe) usuarioId: number) {
    return this.rolesService.getByUsuario(usuarioId)
  }

  @Post('asignar')
  @ApiOperation({ summary: 'Asignar un rol a un usuario' })
  async asignarRol(@Body() asignarRolDto: AsignarRolDto) {
    return this.rolesService.asignarRol(asignarRolDto)
  }

  @Delete(':usuarioRolId')
  @ApiOperation({ summary: 'Remover un rol de un usuario' })
  async removerRol(@Param('usuarioRolId', ParseIntPipe) usuarioRolId: number) {
    return this.rolesService.removerRol(usuarioRolId)
  }
}

