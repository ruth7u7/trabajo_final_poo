import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger'
import { ParticipantesService } from './participantes.service'
import { CreateParticipanteDto, UpdateParticipanteDto } from './dto'
import { AuthGuard } from '../auth/guards/auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator'

@ApiTags('participantes')
@ApiBearerAuth()
@Controller('participantes')
@UseGuards(AuthGuard)
export class ParticipantesController {
  constructor(private readonly participantesService: ParticipantesService) {}

  @Get('junta/:juntaId')
  @ApiOperation({ summary: 'Obtener participantes de una junta' })
  async getByJunta(
    @Param('juntaId', ParseIntPipe) juntaId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.participantesService.findByJunta(juntaId, user)
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Crear un nuevo participante' })
  async create(
    @Body() createDto: CreateParticipanteDto,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.participantesService.create(createDto, user)
  }

  @Patch(':id/cantidad-numeros')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar cantidad de números de un participante' })
  async updateCantidadNumeros(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { cantidad_numeros: number },
    @CurrentUser() user: CurrentUserData
  ) {
    return this.participantesService.updateCantidadNumeros(id, body.cantidad_numeros, user)
  }

  @Patch(':id/fecha-cobro')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar fecha de cobro de un participante' })
  async updateFechaCobro(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { fecha_cobro: string },
    @CurrentUser() user: CurrentUserData
  ) {
    return this.participantesService.updateFechaCobro(id, body.fecha_cobro, user)
  }
}

