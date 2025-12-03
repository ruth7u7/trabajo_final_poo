/**
 * Script para hashear todas las contraseñas en texto plano de la base de datos
 * 
 * USO:
 * 1. Asegúrate de tener las variables de entorno configuradas (.env)
 * 2. Ejecuta: npx ts-node scripts/hash-passwords.ts
 * 
 * Este script:
 * - Lee todos los usuarios de la base de datos
 * - Identifica contraseñas que NO están hasheadas
 * - Las hashea usando bcrypt
 * - Actualiza la base de datos con los hashes
 */

import { createClient } from '@supabase/supabase-js'
import * as bcrypt from 'bcrypt'
import * as dotenv from 'dotenv'
import * as path from 'path'
import * as fs from 'fs'

// Cargar variables de entorno
const envPath = path.join(__dirname, '../.env')
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath })
} else {
  // Si no existe .env, intentar cargar desde el directorio raíz
  dotenv.config()
}

const SALT_ROUNDS = 10

async function hashPasswords() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('❌ Error: Faltan variables de entorno')
    console.error('   Asegúrate de tener SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en tu .env')
    process.exit(1)
  }

  // Usar service_role para bypasear RLS y poder actualizar contraseñas
  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  console.log('🔐 Iniciando proceso de hashing de contraseñas...\n')

  try {
    // Obtener todos los usuarios
    const { data: usuarios, error: fetchError } = await supabase
      .from('usuarios')
      .select('id_usuario, username, password, nombre_completo')

    if (fetchError) {
      throw fetchError
    }

    if (!usuarios || usuarios.length === 0) {
      console.log('ℹ️  No se encontraron usuarios en la base de datos')
      return
    }

    console.log(`📋 Encontrados ${usuarios.length} usuario(s)\n`)

    let hasheados = 0
    let yaHasheados = 0
    let errores = 0

    // Verificar si cada contraseña está hasheada
    const isBcryptHash = (password: string): boolean => {
      return /^\$2[ayb]\$.{56}$/.test(password)
    }

    for (const usuario of usuarios) {
      const { id_usuario, username, password, nombre_completo } = usuario

      // Verificar si ya está hasheada
      if (isBcryptHash(password)) {
        console.log(`✓ ${nombre_completo} (${username}): Ya tiene contraseña hasheada`)
        yaHasheados++
        continue
      }

      // Hashear la contraseña
      try {
        console.log(`🔄 Hasheando contraseña de ${nombre_completo} (${username})...`)
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

        // Actualizar en la base de datos
        const { error: updateError } = await supabase
          .from('usuarios')
          .update({ password: hashedPassword })
          .eq('id_usuario', id_usuario)

        if (updateError) {
          throw updateError
        }

        console.log(`✅ ${nombre_completo} (${username}): Contraseña hasheada correctamente`)
        hasheados++
      } catch (error: any) {
        console.error(`❌ Error al hashear contraseña de ${nombre_completo} (${username}):`, error.message)
        errores++
      }
    }

    // Resumen
    console.log('\n' + '='.repeat(50))
    console.log('📊 RESUMEN')
    console.log('='.repeat(50))
    console.log(`✅ Contraseñas hasheadas: ${hasheados}`)
    console.log(`✓ Ya estaban hasheadas: ${yaHasheados}`)
    console.log(`❌ Errores: ${errores}`)
    console.log(`📝 Total procesados: ${usuarios.length}`)
    console.log('='.repeat(50))

    if (hasheados > 0) {
      console.log('\n✨ ¡Proceso completado! Las contraseñas ahora están seguras.')
    } else if (yaHasheados === usuarios.length) {
      console.log('\n✨ ¡Todas las contraseñas ya estaban hasheadas!')
    }
  } catch (error: any) {
    console.error('\n❌ Error fatal:', error.message)
    process.exit(1)
  }
}

// Ejecutar el script
hashPasswords()
  .then(() => {
    console.log('\n✅ Script finalizado')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Error inesperado:', error)
    process.exit(1)
  })

