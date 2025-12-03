import { Injectable, ForbiddenException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { CurrentUserData } from '../auth/decorators/current-user.decorator'

@Injectable()
export class RondasService {
  constructor(private supabase: SupabaseService) {}

  async findByJunta(juntaId: number, user?: CurrentUserData) {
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
        throw new ForbiddenException('No tienes acceso a las rondas de esta junta')
      }
    }

    const { data, error } = await client
      .from('rondas')
      .select(`
        *,
        participante:participantes(*, usuario:usuarios(*)),
        junta:juntas(*)
      `)
      .eq('id_junta', juntaId)
      .order('numero_ronda', { ascending: true })

    if (error) throw error
    return data
  }

  async generateRondas(juntaId: number, user?: CurrentUserData) {
    // Solo ADMIN puede generar rondas
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden generar rondas')
    }

    const client = this.supabase.getClient()

    // Obtener junta
    const { data: junta, error: juntaError } = await client
      .from('juntas')
      .select('*')
      .eq('id_junta', juntaId)
      .single()

    if (juntaError) throw juntaError

    // Obtener participantes
    const { data: participantes, error: participantesError } = await client
      .from('participantes')
      .select('*')
      .eq('id_junta', juntaId)

    if (participantesError) throw participantesError
    if (!participantes || participantes.length === 0) {
      throw new Error('No hay participantes en la junta')
    }

    // Calcular pozo
    const totalNumeros = participantes.reduce((acc, p) => acc + (p.cantidad_numeros || 0), 0)
    const pozoTotal = junta.monto_base * totalNumeros

    // Generar fechas
    const fechas = this.calcularFechas(junta.fecha_inicio, junta.frecuencia, participantes.length)

    // Crear rondas
    const rondas = participantes.map((participante, index) => ({
      id_junta: juntaId,
      numero_ronda: index + 1,
      fecha_ronda: fechas[index],
      id_participante_beneficiario: participante.id_participante,
      estado: 'PENDIENTE',
    }))

    const { data, error } = await client
      .from('rondas')
      .insert(rondas)
      .select(`
        *,
        participante:participantes(*, usuario:usuarios(*))
      `)

    if (error) throw error
    return data
  }

  calcularFechas(fechaInicio: string, frecuencia: string, cantidad: number): string[] {
    const fechas: string[] = []
    const inicio = new Date(fechaInicio)
    let fechaActual = new Date(inicio)

    const incrementos: Record<string, number> = {
      SEMANAL: 7,
      QUINCENAL: 15,
      MENSUAL: 30,
    }

    const incremento = incrementos[frecuencia] || 7

    for (let i = 0; i < cantidad; i++) {
      fechas.push(fechaActual.toISOString().split('T')[0])
      fechaActual = new Date(fechaActual.getTime() + incremento * 24 * 60 * 60 * 1000)
    }

    return fechas
  }

  async updateEstado(id: number, estado: string, user?: CurrentUserData) {
    // Solo ADMIN puede actualizar estado de rondas
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden actualizar el estado de las rondas')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('rondas')
      .update({ estado })
      .eq('id_ronda', id)
      .select(`
        *,
        participante:participantes(*, usuario:usuarios(*)),
        junta:juntas(*)
      `)
      .single()

    if (error) throw error
    return data
  }
}

