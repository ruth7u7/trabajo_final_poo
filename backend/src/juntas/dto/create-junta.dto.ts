import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsNumber, IsEnum, IsDateString, IsOptional } from 'class-validator'

export class CreateJuntaDto {
  @ApiProperty({ example: 'Junta de Ahorro Enero 2024' })
  @IsString()
  nombre: string

  @ApiProperty({ example: 100 })
  @IsNumber()
  monto_base: number

  @ApiProperty({ enum: ['PEN', 'USD'], example: 'PEN' })
  @IsEnum(['PEN', 'USD'])
  moneda: 'PEN' | 'USD'

  @ApiProperty({ enum: ['SEMANAL', 'QUINCENAL', 'MENSUAL'], example: 'MENSUAL' })
  @IsEnum(['SEMANAL', 'QUINCENAL', 'MENSUAL'])
  frecuencia: 'SEMANAL' | 'QUINCENAL' | 'MENSUAL'

  @ApiProperty({ example: '2024-01-01' })
  @IsDateString()
  fecha_inicio: string

  @ApiProperty({ enum: ['ACTIVA', 'FINALIZADA', 'CANCELADA'], example: 'ACTIVA', default: 'ACTIVA' })
  @IsEnum(['ACTIVA', 'FINALIZADA', 'CANCELADA'])
  estado: 'ACTIVA' | 'FINALIZADA' | 'CANCELADA' = 'ACTIVA'

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  descripcion?: string
}

