import { Injectable, ForbiddenException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { CurrentUserData } from '../auth/decorators/current-user.decorator'

@Injectable()
export class ReportesService {
  constructor(private supabase: SupabaseService) {}

  async getEstadisticasJunta(juntaId: number, user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Si es SOCIO, verificar que participa en esta junta
    if (user && !user.isAdmin) {
      const { data: participante, error: participanteError } = await client
        .from('participantes')
        .select('id_participante')
        .eq('id_junta', juntaId)
        .eq('id_usuario', user.id_usuario)
        .single()

      if (participanteError || !participante) {
        throw new ForbiddenException('No tienes acceso a los reportes de esta junta')
      }
    }

    // Participantes
    const { data: participantes } = await client
      .from('participantes')
      .select('cantidad_numeros')
      .eq('id_junta', juntaId)

    const totalParticipantes = participantes?.length || 0
    const totalNumeros = participantes?.reduce((acc, p) => acc + (p.cantidad_numeros || 0), 0) || 0

    // Junta
    const { data: junta } = await client
      .from('juntas')
      .select('monto_base, pozo_total, total_numeros')
      .eq('id_junta', juntaId)
      .single()

    const pozoTotal = junta?.pozo_total || (junta?.monto_base || 0) * totalNumeros

    // Rondas
    const { data: rondas } = await client
      .from('rondas')
      .select('estado, id_ronda')
      .eq('id_junta', juntaId)

    const rondasCompletadas = rondas?.filter(r => r.estado === 'COMPLETADA').length || 0
    const rondasPendientes = rondas?.filter(r => r.estado === 'PENDIENTE').length || 0

    // Pagos
    const rondaIds = rondas?.map(r => r.id_ronda) || []
    const { data: pagos } = rondaIds.length > 0
      ? await client
          .from('pagos')
          .select('monto_pagado')
          .in('id_ronda', rondaIds)
      : { data: [] }

    const montoTotalAportado = (pagos || []).reduce((acc: number, p: any) => acc + (p.monto_pagado || 0), 0)

    return {
      total_participantes: totalParticipantes,
      total_numeros: totalNumeros,
      pozo_total: pozoTotal,
      rondas_completadas: rondasCompletadas,
      rondas_pendientes: rondasPendientes,
      monto_total_aportado: montoTotalAportado,
    }
  }
}

