import { Injectable, ForbiddenException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { CreateParticipanteDto } from './dto'
import { CurrentUserData } from '../auth/decorators/current-user.decorator'

@Injectable()
export class ParticipantesService {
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
        throw new ForbiddenException('No tienes acceso a los participantes de esta junta')
      }
    }

    const { data, error } = await client
      .from('participantes')
      .select(`
        *,
        usuario:usuarios(*),
        junta:juntas(*)
      `)
      .eq('id_junta', juntaId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return data
  }

  async create(createDto: CreateParticipanteDto, user?: CurrentUserData) {
    // Solo ADMIN puede agregar participantes
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden agregar participantes')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('participantes')
      .insert({
        id_junta: createDto.id_junta,
        id_usuario: createDto.id_usuario,
        cantidad_numeros: createDto.cantidad_numeros,
        fecha_cobro: createDto.fecha_cobro,
        observaciones: createDto.observaciones,
      })
      .select(`
        *,
        usuario:usuarios(*),
        junta:juntas(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  async updateCantidadNumeros(id: number, cantidadNumeros: number, user?: CurrentUserData) {
    // Solo ADMIN puede actualizar participantes
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden actualizar participantes')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('participantes')
      .update({ cantidad_numeros: cantidadNumeros })
      .eq('id_participante', id)
      .select(`
        *,
        usuario:usuarios(*),
        junta:juntas(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  async updateFechaCobro(id: number, fechaCobro: string, user?: CurrentUserData) {
    // Solo ADMIN puede actualizar participantes
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden actualizar participantes')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('participantes')
      .update({ fecha_cobro: fechaCobro })
      .eq('id_participante', id)
      .select(`
        *,
        usuario:usuarios(*),
        junta:juntas(*)
      `)
      .single()

    if (error) throw error
    return data
  }
}

