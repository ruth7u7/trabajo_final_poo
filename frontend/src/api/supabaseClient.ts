import { createClient } from '@supabase/supabase-js'

// Usar VITE_ prefijo porque este proyecto usa Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Faltan las variables de entorno de Supabase')
  console.warn('Por favor, crea un archivo .env con:')
  console.warn('VITE_SUPABASE_URL=https://yqkljfqcsywpofsghchm.supabase.co')
  console.warn('VITE_SUPABASE_ANON_KEY=tu_clave_anon')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

