import { ApiProperty } from '@nestjs/swagger'
import { IsInt } from 'class-validator'

export class AsignarRolDto {
  @ApiProperty()
  @IsInt()
  id_usuario: number

  @ApiProperty()
  @IsInt()
  id_rol: number
}

