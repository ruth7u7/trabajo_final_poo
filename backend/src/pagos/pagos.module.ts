import { Module } from '@nestjs/common'
import { PagosController } from './pagos.controller'
import { PagosService } from './pagos.service'
import { MetodosPagoService } from './metodos-pago.service'

@Module({
  controllers: [PagosController],
  providers: [PagosService, MetodosPagoService],
  exports: [PagosService, MetodosPagoService],
})
export class PagosModule {}

