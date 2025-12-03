import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger'
import { JuntasService } from './juntas.service'
import { CreateJuntaDto, UpdateJuntaDto } from './dto'
import { AuthGuard } from '../auth/guards/auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'
import { CurrentUser, CurrentUserData } from '../auth/decorators/current-user.decorator'

@ApiTags('juntas')
@ApiBearerAuth()
@Controller('juntas')
@UseGuards(AuthGuard)
export class JuntasController {
  constructor(private readonly juntasService: JuntasService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las juntas' })
  @ApiResponse({ status: 200, description: 'Lista de juntas' })
  async findAll(@CurrentUser() user: CurrentUserData) {
    return this.juntasService.findAll(user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una junta por ID' })
  @ApiResponse({ status: 200, description: 'Junta encontrada' })
  @ApiResponse({ status: 404, description: 'Junta no encontrada' })
  @ApiResponse({ status: 403, description: 'No tienes acceso a esta junta' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.juntasService.findOne(id, user)
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Crear una nueva junta' })
  @ApiResponse({ status: 201, description: 'Junta creada exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo administradores pueden crear juntas' })
  async create(
    @Body() createJuntaDto: CreateJuntaDto,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.juntasService.create(createJuntaDto, user)
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar una junta' })
  @ApiResponse({ status: 200, description: 'Junta actualizada' })
  @ApiResponse({ status: 403, description: 'Solo administradores pueden actualizar juntas' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateJuntaDto: UpdateJuntaDto,
    @CurrentUser() user: CurrentUserData
  ) {
    return this.juntasService.update(id, updateJuntaDto, user)
  }
}

