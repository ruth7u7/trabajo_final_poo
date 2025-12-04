import { ApiProperty } from '@nestjs/swagger'
import { IsInt, IsNumber, IsDateString, IsOptional, IsString, IsEnum } from 'class-validator'

export class CreatePagoDto {
  @ApiProperty()
  @IsInt()
  id_ronda: number

  @ApiProperty()
  @IsInt()
  id_participante: number

  @ApiProperty()
  @IsInt()
  id_junta: number

  @ApiProperty()
  @IsNumber()
  monto_pagado: number

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  fecha_pago?: string

  @ApiProperty({ enum: ['PENDIENTE', 'PUNTUAL', 'TARDE', 'MORA', 'EXONERADO'], required: false })
  @IsOptional()
  @IsEnum(['PENDIENTE', 'PUNTUAL', 'TARDE', 'MORA', 'EXONERADO'])
  estado?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  id_metodo_pago?: number

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comprobante_url?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  observaciones?: string
}

