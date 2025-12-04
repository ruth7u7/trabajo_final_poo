import { Injectable } from '@nestjs/common'
import { SupabaseService } from '../core/supabase/supabase.service'

@Injectable()
export class MetodosPagoService {
  constructor(private supabase: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabase
      .getClient()
      .from('metodo_pago')
      .select('*')
      .eq('activo', true)
      .order('nombre', { ascending: true })

    if (error) throw error
    return data
  }
}

