import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger'
import { RondasService } from './rondas.service'
import { AuthGuard } from '../auth/guards/auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator'

@ApiTags('rondas')
@ApiBearerAuth()
@Controller('rondas')
@UseGuards(AuthGuard)
export class RondasController {
  constructor(private readonly rondasService: RondasService) {}

  @Get('junta/:juntaId')
  @ApiOperation({ summary: 'Obtener rondas de una junta' })
  async getByJunta(
    @Param('juntaId', ParseIntPipe) juntaId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.rondasService.findByJunta(juntaId, user)
  }

  @Post('junta/:juntaId/generar')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Generar rondas para una junta' })
  async generate(
    @Param('juntaId', ParseIntPipe) juntaId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.rondasService.generateRondas(juntaId, user)
  }

  @Patch(':id/estado')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar estado de una ronda' })
  async updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { estado: string },
    @CurrentUser() user: CurrentUserData
  ) {
    return this.rondasService.updateEstado(id, body.estado, user)
  }
}

