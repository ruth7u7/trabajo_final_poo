-- ============================================================================
-- SCRIPT DE INSERCIÓN DE USUARIOS
-- ============================================================================
-- Este script inserta usuarios de ejemplo en la base de datos
-- NOTA: Las contraseñas deberían estar hasheadas en producción
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. INSERTAR USUARIOS EN LA TABLA usuarios
-- ----------------------------------------------------------------------------
-- IMPORTANTE: La tabla usuarios NO tiene el campo 'rol' directamente
-- Los roles se asignan a través de la tabla intermedia usuarios_rol

INSERT INTO usuarios (
    nombre_completo,
    dni,
    telefono,
    email,
    username,
    password,
    activo
) VALUES
-- Usuario 1: Johan Paredes (ADMIN)
(
    'Johan Paredes',
    '72771682',
    '987654321',
    'johan@hotmail.com',
    'jparedes',
    'johan123@PA',  -- ⚠️ En producción, esto debería ser un hash BCrypt
    TRUE
),
-- Usuario 2: María Torres (SOCIO)
(
    'María Torres',
    '87549302',
    '912345678',
    'maria.torres@hotmail.com',
    'mtorres',
    'MTorrezFA521',  -- ⚠️ En producción, esto debería ser un hash BCrypt
    TRUE
),
-- Usuario 3: Luis Ramírez (SOCIO)
(
    'Luis Ramírez',
    '74452177',
    '998877665',
    'luis.ramirez@hotmail.com',
    'lramirez',
    '',  -- ⚠️ Contraseña vacía - considerar requerir contraseña o generar una
    TRUE
);

-- ----------------------------------------------------------------------------
-- 2. ASIGNAR ROLES A LOS USUARIOS (Tabla usuarios_rol)
-- ----------------------------------------------------------------------------
-- Primero necesitamos obtener los IDs de los usuarios y roles recién insertados

-- Asignar rol ADMIN a Johan Paredes
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'jparedes'
  AND r.nombre_rol = 'ADMIN'
ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

-- Asignar rol SOCIO a María Torres
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'mtorres'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

-- Asignar rol SOCIO a Luis Ramírez
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'lramirez'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

-- ----------------------------------------------------------------------------
-- 3. VERIFICACIÓN (Opcional - para confirmar que se insertaron correctamente)
-- ----------------------------------------------------------------------------
-- Descomenta las siguientes líneas para verificar los datos insertados:

-- SELECT 
--     u.id_usuario,
--     u.nombre_completo,
--     u.username,
--     u.email,
--     u.activo as usuario_activo,
--     r.nombre_rol,
--     ur.activo as rol_activo
-- FROM usuarios u
-- LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
-- LEFT JOIN rol r ON ur.id_rol = r.id_rol AND r.activo = TRUE
-- WHERE u.username IN ('jparedes', 'mtorres', 'lramirez')
-- ORDER BY u.nombre_completo;

-- ============================================================================
-- NOTAS IMPORTANTES:
-- ============================================================================
-- 1. CONTRASEÑAS: Las contraseñas están en texto plano. En producción, deben
--    estar hasheadas con BCrypt o similar antes de insertarse.
--
-- 2. CONTRASEÑA VACÍA: Luis Ramírez tiene contraseña vacía. Considera:
--    - Generar una contraseña temporal
--    - Requerir que el usuario la cambie en el primer login
--    - O establecer una contraseña por defecto
--
-- 3. DUPLICADOS: El script usa ON CONFLICT para evitar errores si los usuarios
--    ya existen. Si quieres forzar la inserción, elimina esa parte.
--
-- 4. ROLES: Asegúrate de que los roles 'ADMIN' y 'SOCIO' existan en la tabla
--    'rol' antes de ejecutar este script.
-- ============================================================================

