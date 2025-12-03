import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger'
import { ReportesService } from './reportes.service'
import { AuthGuard } from '../auth/guards/auth.guard'
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator'

@ApiTags('reportes')
@ApiBearerAuth()
@Controller('reportes')
@UseGuards(AuthGuard)
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('junta/:juntaId/estadisticas')
  @ApiOperation({ summary: 'Obtener estadísticas de una junta' })
  async getEstadisticas(
    @Param('juntaId', ParseIntPipe) juntaId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.reportesService.getEstadisticasJunta(juntaId, user)
  }
}

