import { PartialType } from '@nestjs/swagger'
import { CreateJuntaDto } from './create-junta.dto'

export class UpdateJuntaDto extends PartialType(CreateJuntaDto) {}

