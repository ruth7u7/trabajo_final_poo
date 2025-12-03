import { ApiProperty } from '@nestjs/swagger'
import { IsInt, IsNumber, IsOptional, IsDateString, IsString } from 'class-validator'

export class CreateParticipanteDto {
  @ApiProperty()
  @IsInt()
  id_junta: number

  @ApiProperty()
  @IsInt()
  id_usuario: number

  @ApiProperty({ example: 1, default: 1 })
  @IsNumber()
  cantidad_numeros: number = 1

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  fecha_cobro?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  observaciones?: string
}

