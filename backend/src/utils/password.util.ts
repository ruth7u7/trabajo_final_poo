import * as bcrypt from 'bcrypt'

/**
 * Utilidades para el manejo seguro de contraseñas
 */

const SALT_ROUNDS = 10 // Número de rondas de hashing (más alto = más seguro pero más lento)

/**
 * Hashea una contraseña usando bcrypt
 * @param plainPassword Contraseña en texto plano
 * @returns Hash de la contraseña
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  return await bcrypt.hash(plainPassword, SALT_ROUNDS)
}

/**
 * Compara una contraseña en texto plano con un hash
 * @param plainPassword Contraseña en texto plano
 * @param hashedPassword Hash almacenado
 * @returns true si coinciden, false en caso contrario
 */
export async function comparePassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  // Si el hash parece ser un hash bcrypt válido, usar bcrypt.compare
  if (hashedPassword.match(/^\$2[ayb]\$.{56}$/)) {
    return await bcrypt.compare(plainPassword, hashedPassword)
  }
  
  // Si no es un hash (desarrollo/legacy), comparar directamente
  // ⚠️ ADVERTENCIA: Solo para desarrollo. En producción todas las contraseñas deben estar hasheadas
  return plainPassword === hashedPassword
}

/**
 * Verifica si una cadena es un hash bcrypt válido
 * @param password Cadena a verificar
 * @returns true si es un hash bcrypt, false en caso contrario
 */
export function isBcryptHash(password: string): boolean {
  return /^\$2[ayb]\$.{56}$/.test(password)
}

