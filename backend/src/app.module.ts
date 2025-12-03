import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { JuntasModule } from './juntas/juntas.module'
import { ParticipantesModule } from './participantes/participantes.module'
import { RondasModule } from './rondas/rondas.module'
import { PagosModule } from './pagos/pagos.module'
import { ReportesModule } from './reportes/reportes.module'
import { RolesModule } from './roles/roles.module'
import { SupabaseModule } from './core/supabase/supabase.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SupabaseModule,
    AuthModule,
    JuntasModule,
    ParticipantesModule,
    RondasModule,
    PagosModule,
    ReportesModule,
    RolesModule,
  ],
})
export class AppModule {}
