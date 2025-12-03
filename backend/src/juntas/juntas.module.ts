import { Module } from '@nestjs/common'
import { JuntasController } from './juntas.controller'
import { JuntasService } from './juntas.service'

@Module({
  controllers: [JuntasController],
  providers: [JuntasService],
  exports: [JuntasService],
})
export class JuntasModule {}

