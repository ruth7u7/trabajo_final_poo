import { Controller, Get, Post, Param, Body, ParseIntPipe, UseInterceptors, UploadedFile, UseGuards } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger'
import { PagosService } from './pagos.service'
import { CreatePagoDto } from './dto'
import { AuthGuard } from '../auth/guards/auth.guard'
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator'

@ApiTags('pagos')
@ApiBearerAuth()
@Controller('pagos')
@UseGuards(AuthGuard)
export class PagosController {
  constructor(private readonly pagosService: PagosService) {}

  @Get('ronda/:rondaId')
  @ApiOperation({ summary: 'Obtener pagos de una ronda' })
  async getByRonda(
    @Param('rondaId', ParseIntPipe) rondaId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.pagosService.findByRonda(rondaId, user)
  }

  @Get('participante/:participanteId')
  @ApiOperation({ summary: 'Obtener pagos de un participante' })
  async getByParticipante(
    @Param('participanteId', ParseIntPipe) participanteId: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.pagosService.findByParticipante(participanteId, user)
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo pago' })
  async create(
    @Body() createDto: CreatePagoDto,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.pagosService.create(createDto, user)
  }

  @Post(':id/comprobante')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Subir comprobante de pago' })
  @ApiConsumes('multipart/form-data')
  async uploadComprobante(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.pagosService.uploadComprobante(id, file, user)
  }
}

