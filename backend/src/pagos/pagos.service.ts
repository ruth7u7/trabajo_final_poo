import { Injectable, ForbiddenException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { CreatePagoDto } from './dto'
import { CurrentUserData } from '../auth/decorators/current-user.decorator'

@Injectable()
export class PagosService {
  constructor(private supabase: SupabaseService) {}

  async findByRonda(rondaId: number, user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Si es SOCIO, verificar que participa en la junta de esta ronda
    if (user && !user.isAdmin) {
      // Obtener la ronda para saber a qué junta pertenece
      const { data: ronda, error: rondaError } = await client
        .from('rondas')
        .select('id_junta')
        .eq('id_ronda', rondaId)
        .single()

      if (rondaError || !ronda) {
        throw new ForbiddenException('Ronda no encontrada')
      }

      // Verificar que participa en la junta
      const { data: participante, error: participanteError } = await client
        .from('participantes')
        .select('id_participante')
        .eq('id_junta', ronda.id_junta)
        .eq('id_usuario', user.id_usuario)
        .single()

      if (participanteError || !participante) {
        throw new ForbiddenException('No tienes acceso a los pagos de esta ronda')
      }
    }

    const { data, error } = await client
      .from('pagos')
      .select(`
        *,
        ronda:rondas(*),
        participante:participantes(*),
        junta:juntas(*)
      `)
      .eq('id_ronda', rondaId)
      .order('fecha_pago', { ascending: false })

    if (error) throw error
    return data
  }

  async findByParticipante(participanteId: number, user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Si es SOCIO, verificar que el participante es él mismo
    if (user && !user.isAdmin) {
      const { data: participante, error: participanteError } = await client
        .from('participantes')
        .select('id_usuario')
        .eq('id_participante', participanteId)
        .single()

      if (participanteError || !participante) {
        throw new ForbiddenException('Participante no encontrado')
      }

      if (participante.id_usuario !== user.id_usuario) {
        throw new ForbiddenException('Solo puedes ver tus propios pagos')
      }
    }

    const { data, error } = await client
      .from('pagos')
      .select(`
        *,
        ronda:rondas(*),
        junta:juntas(*),
        metodo_pago:metodo_pago(*)
      `)
      .eq('id_participante', participanteId)
      .order('fecha_pago', { ascending: false })

    if (error) throw error
    return data
  }

  async findAll(user?: CurrentUserData) {
    const client = this.supabase.getClient()

    let query = client
      .from('pagos')
      .select(`
        *,
        ronda:rondas(*),
        participante:participantes(*, usuario:usuarios(*)),
        junta:juntas(*),
        metodo_pago:metodo_pago(*)
      `)

    // Si es SOCIO, solo mostrar pagos de juntas en las que participa
    if (user && !user.isAdmin) {
      const { data: participantes, error: participantesError } = await client
        .from('participantes')
        .select('id_junta')
        .eq('id_usuario', user.id_usuario)

      if (participantesError) {
        throw new ForbiddenException('Error al obtener juntas del usuario')
      }

      const juntasIds = participantes?.map(p => p.id_junta) || []
      if (juntasIds.length === 0) {
        return []
      }

      query = query.in('id_junta', juntasIds)
    }

    const { data, error } = await query.order('fecha_pago', { ascending: false })

    if (error) throw error
    return data
  }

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
        throw new ForbiddenException('No tienes acceso a los pagos de esta junta')
      }
    }

    const { data, error } = await client
      .from('pagos')
      .select(`
        *,
        ronda:rondas(*),
        participante:participantes(*, usuario:usuarios(*)),
        junta:juntas(*),
        metodo_pago:metodo_pago(*)
      `)
      .eq('id_junta', juntaId)
      .order('fecha_pago', { ascending: false })

    if (error) throw error
    return data
  }

  async create(createDto: CreatePagoDto, user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Si es SOCIO, verificar que el pago es para él mismo
    if (user && !user.isAdmin) {
      const { data: participante, error: participanteError } = await client
        .from('participantes')
        .select('id_usuario')
        .eq('id_participante', createDto.id_participante)
        .single()

      if (participanteError || !participante) {
        throw new ForbiddenException('Participante no encontrado')
      }

      if (participante.id_usuario !== user.id_usuario) {
        throw new ForbiddenException('Solo puedes registrar tus propios pagos')
      }
    }

    // Obtener ronda y datos relacionados
    const { data: ronda, error: rondaError } = await client
      .from('rondas')
      .select(`
        *,
        participante:participantes(*, junta:juntas(*))
      `)
      .eq('id_ronda', createDto.id_ronda)
      .single()

    if (rondaError) throw rondaError

    const participante = ronda.participante
    const junta = participante?.junta

    if (!junta || !participante) {
      throw new Error('Datos incompletos')
    }

    // Calcular descuento si aplica
    const esSuTurno = ronda.id_participante_beneficiario === createDto.id_participante
    const montoEsperado = junta.monto_base * (participante.cantidad_numeros || 0)
    const descuentoAplicado = esSuTurno && createDto.monto_pagado < montoEsperado
    const montoDescuento = descuentoAplicado ? montoEsperado - createDto.monto_pagado : 0

    const pagoData = {
      id_ronda: createDto.id_ronda,
      id_participante: createDto.id_participante,
      id_junta: createDto.id_junta,
      monto_esperado: montoEsperado,
      monto_pagado: createDto.monto_pagado,
      fecha_pago: createDto.fecha_pago || new Date().toISOString(),
      es_su_turno_cobro: esSuTurno,
      aporto_al_cobrar: esSuTurno ? createDto.monto_pagado >= montoEsperado : undefined,
      descuento_aplicado: montoDescuento,
      estado: createDto.estado || 'PENDIENTE',
      id_metodo_pago: createDto.id_metodo_pago,
      comprobante_url: createDto.comprobante_url,
      observaciones: createDto.observaciones,
    }

    const { data, error } = await client
      .from('pagos')
      .insert(pagoData)
      .select(`
        *,
        ronda:rondas(*),
        participante:participantes(*),
        junta:juntas(*),
        metodo_pago:metodo_pago(*)
      `)
      .single()

    if (error) throw error

    // Actualizar ronda si es su turno
    if (esSuTurno) {
      const pozoTotal = junta.pozo_total || (junta.monto_base * junta.total_numeros)
      const montoEntregado = pozoTotal - montoDescuento
      
      await client
        .from('rondas')
        .update({
          monto_entregado: montoEntregado,
          estado: 'COMPLETADA',
        })
        .eq('id_ronda', ronda.id_ronda)
    }

    return data
  }

  async uploadComprobante(pagoId: number, file: Express.Multer.File, user?: CurrentUserData) {
    const client = this.supabase.getClient()
    const adminClient = this.supabase.getAdminClient()

    if (!file) {
      throw new Error('No se proporcionó ningún archivo')
    }

    // Si es SOCIO, verificar que el pago es suyo
    if (user && !user.isAdmin) {
      const { data: pago, error: pagoError } = await client
        .from('pagos')
        .select(`
          *,
          participante:participantes(id_usuario)
        `)
        .eq('id_pago', pagoId)
        .single()

      if (pagoError || !pago) {
        throw new ForbiddenException('Pago no encontrado')
      }

      const participante = pago.participante as any
      if (participante?.id_usuario !== user.id_usuario) {
        throw new ForbiddenException('Solo puedes subir comprobantes de tus propios pagos')
      }
    }

    // Generar nombre único para el archivo
    const fileExt = file.originalname.split('.').pop()
    const fileName = `${pagoId}-${Date.now()}.${fileExt}`
    const filePath = `comprobantes/${fileName}`

    // Subir archivo a Supabase Storage usando admin client (bypasea RLS)
    const { data: uploadData, error: uploadError } = await adminClient.storage
      .from('comprobantes')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      })

    if (uploadError) {
      throw new Error(`Error al subir archivo: ${uploadError.message}`)
    }

    // Obtener URL pública del archivo
    const { data: urlData } = adminClient.storage
      .from('comprobantes')
      .getPublicUrl(filePath)

    const publicUrl = urlData.publicUrl

    // Actualizar el pago con la URL del comprobante
    const { data: updatedPago, error: updateError } = await client
      .from('pagos')
      .update({ comprobante_url: publicUrl })
      .eq('id_pago', pagoId)
      .select(`
        *,
        ronda:rondas(*),
        participante:participantes(*),
        junta:juntas(*),
        metodo_pago:metodo_pago(*)
      `)
      .single()

    if (updateError) {
      throw new Error(`Error al actualizar pago: ${updateError.message}`)
    }

    return { url: publicUrl, pago: updatedPago }
  }
}

