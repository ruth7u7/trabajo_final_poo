import { IsString, IsNotEmpty } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class LoginDto {
  @ApiProperty({ example: 'jparedes', description: 'Nombre de usuario' })
  @IsString()
  @IsNotEmpty()
  username: string

  @ApiProperty({ example: 'johan123@PA', description: 'Contraseña del usuario' })
  @IsString()
  @IsNotEmpty()
  password: string
}

