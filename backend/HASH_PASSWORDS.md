# 🔐 Guía: Hasheo de Contraseñas

## 📋 Resumen

Este sistema utiliza **bcrypt** para hashear las contraseñas de los usuarios de forma segura. Las contraseñas nunca se almacenan en texto plano en la base de datos.

## 🛠️ Implementación

### 1. Utilidades de Contraseña

El archivo `backend/src/utils/password.util.ts` contiene funciones para:
- **`hashPassword(plainPassword)`**: Hashea una contraseña usando bcrypt
- **`comparePassword(plainPassword, hashedPassword)`**: Compara una contraseña con un hash
- **`isBcryptHash(password)`**: Verifica si una cadena es un hash bcrypt válido

### 2. Servicio de Autenticación

El `AuthService` utiliza `comparePassword` para validar credenciales durante el login. El sistema es compatible con:
- ✅ Contraseñas hasheadas (producción)
- ✅ Contraseñas en texto plano (solo desarrollo/legacy)

## 🚀 Cómo Hashear Contraseñas Existentes

### Opción 1: Script Automático (Recomendado)

1. **Instalar dependencias** (si no están instaladas):
```bash
cd backend
pnpm install ts-node dotenv
```

2. **Configurar variables de entorno**:
Asegúrate de tener en tu `.env`:
```env
SUPABASE_URL=tu_url_de_supabase
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
```

3. **Ejecutar el script**:
```bash
npx ts-node scripts/hash-passwords.ts
```

El script:
- ✅ Lee todos los usuarios de la base de datos
- ✅ Identifica contraseñas que NO están hasheadas
- ✅ Las hashea automáticamente usando bcrypt
- ✅ Actualiza la base de datos con los hashes
- ✅ Muestra un resumen del proceso

### Opción 2: Manual con Node.js

```javascript
const bcrypt = require('bcrypt');

async function hashPassword() {
  const password = 'tu_contraseña_aqui';
  const hash = await bcrypt.hash(password, 10);
  console.log('Hash:', hash);
}

hashPassword();
```

### Opción 3: SQL Directo (No Recomendado)

⚠️ **ADVERTENCIA**: No es recomendable insertar hashes directamente en SQL sin verificar que sean válidos.

Si necesitas hacerlo, primero genera el hash usando Node.js y luego úsalo en el SQL:

```sql
UPDATE usuarios 
SET password = '$2a$10$hash_generado_aqui' 
WHERE username = 'usuario';
```

## 📝 Crear Nuevos Usuarios con Contraseñas Hasheadas

### Desde el Backend (Recomendado)

Cuando crees un nuevo usuario desde el backend, usa `hashPassword`:

```typescript
import { hashPassword } from '../utils/password.util'

// Al crear un usuario
const hashedPassword = await hashPassword('contraseña_plana')
await supabase.from('usuarios').insert({
  username: 'nuevo_usuario',
  password: hashedPassword,
  // ... otros campos
})
```

### Desde SQL

Si necesitas insertar usuarios directamente en SQL, primero genera el hash:

```bash
# Usando Node.js
node -e "const bcrypt = require('bcrypt'); bcrypt.hash('mi_contraseña', 10).then(h => console.log(h))"
```

Luego usa el hash en tu INSERT:

```sql
INSERT INTO usuarios (username, password, ...)
VALUES ('usuario', '$2a$10$hash_generado', ...);
```

## 🔍 Verificar si una Contraseña Está Hasheada

```typescript
import { isBcryptHash } from '../utils/password.util'

const password = usuario.password
if (isBcryptHash(password)) {
  console.log('✅ La contraseña está hasheada')
} else {
  console.log('⚠️ La contraseña NO está hasheada')
}
```

## 🔒 Seguridad

### Configuración de bcrypt

- **SALT_ROUNDS**: 10 (configurado en `password.util.ts`)
  - Más alto = más seguro pero más lento
  - 10 es un buen balance entre seguridad y rendimiento

### Buenas Prácticas

1. ✅ **Nunca** almacenes contraseñas en texto plano
2. ✅ **Siempre** hashea contraseñas antes de guardarlas
3. ✅ **Nunca** envíes contraseñas por email o logs
4. ✅ **Usa** el script automático para migrar contraseñas existentes
5. ✅ **Verifica** que todas las contraseñas estén hasheadas antes de producción

## 🧪 Probar el Hasheo

### Test Manual

1. Hashea una contraseña:
```typescript
const hash = await hashPassword('test123')
console.log('Hash:', hash)
```

2. Verifica que funciona:
```typescript
const isValid = await comparePassword('test123', hash)
console.log('¿Es válida?', isValid) // true
```

3. Verifica que contraseñas incorrectas fallan:
```typescript
const isValid = await comparePassword('wrong', hash)
console.log('¿Es válida?', isValid) // false
```

## 📚 Referencias

- [bcrypt npm](https://www.npmjs.com/package/bcrypt)
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

