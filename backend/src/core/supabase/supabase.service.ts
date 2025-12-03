import { Injectable } from '@nestjs/common'
import { createClient, SupabaseClient } from '@supabase/supabase-js'

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient
  private supabaseAdmin: SupabaseClient | null = null

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Faltan las variables de entorno de Supabase')
    }

    // Cliente con anon key (por defecto, respeta RLS)
    this.supabase = createClient(supabaseUrl, supabaseKey)

    // Cliente con service_role key (solo para operaciones administrativas)
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (serviceRoleKey) {
      this.supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    }
  }

  /**
   * Obtiene el cliente de Supabase con permisos anónimos (respeta RLS)
   * Usa este para operaciones normales
   */
  getClient(): SupabaseClient {
    return this.supabase
  }

  /**
   * Obtiene el cliente de Supabase con permisos de servicio (bypasea RLS)
   * ⚠️ USAR CON PRECAUCIÓN - Solo para operaciones administrativas
   */
  getAdminClient(): SupabaseClient {
    if (!this.supabaseAdmin) {
      throw new Error('SUPABASE_SERVICE_ROLE_KEY no está configurada')
    }
    return this.supabaseAdmin
  }
}

