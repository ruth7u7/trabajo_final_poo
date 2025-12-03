import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'
import { CreateJuntaDto, UpdateJuntaDto } from './dto'
import { CurrentUserData } from '../auth/decorators/current-user.decorator'

@Injectable()
export class JuntasService {
  constructor(private supabase: SupabaseService) {}

  async findAll(user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Si es SOCIO, solo mostrar juntas donde participa
    if (user && !user.isAdmin) {
      const { data: participantes, error: participantesError } = await client
        .from('participantes')
        .select('id_junta')
        .eq('id_usuario', user.id_usuario)

      if (participantesError) throw participantesError

      const juntaIds = participantes?.map((p: any) => p.id_junta) || []

      if (juntaIds.length === 0) {
        return []
      }

      const { data, error } = await client
        .from('juntas')
        .select('*')
        .in('id_junta', juntaIds)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    }

    // ADMIN ve todas las juntas
    const { data, error } = await client
      .from('juntas')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async findOne(id: number, user?: CurrentUserData) {
    const client = this.supabase.getClient()

    // Verificar que la junta existe
    const { data: junta, error } = await client
      .from('juntas')
      .select('*')
      .eq('id_junta', id)
      .single()

    if (error) throw error
    if (!junta) throw new NotFoundException(`Junta con ID ${id} no encontrada`)

    // Si es SOCIO, verificar que participa en esta junta
    if (user && !user.isAdmin) {
      const { data: participante, error: participanteError } = await client
        .from('participantes')
        .select('id_participante')
        .eq('id_junta', id)
        .eq('id_usuario', user.id_usuario)
        .single()

      if (participanteError || !participante) {
        throw new ForbiddenException('No tienes acceso a esta junta')
      }
    }

    return junta
  }

  async create(createJuntaDto: CreateJuntaDto, user?: CurrentUserData) {
    // Solo ADMIN puede crear juntas
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden crear juntas')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('juntas')
      .insert(createJuntaDto)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: number, updateJuntaDto: UpdateJuntaDto, user?: CurrentUserData) {
    // Solo ADMIN puede actualizar juntas
    if (user && !user.isAdmin) {
      throw new ForbiddenException('Solo los administradores pueden actualizar juntas')
    }

    const { data, error } = await this.supabase
      .getClient()
      .from('juntas')
      .update({ ...updateJuntaDto, updated_at: new Date().toISOString() })
      .eq('id_junta', id)
      .select()
      .single()

    if (error) throw error
    if (!data) throw new NotFoundException(`Junta con ID ${id} no encontrada`)
    return data
  }
}

