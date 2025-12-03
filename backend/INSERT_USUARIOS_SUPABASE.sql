-- ============================================================================
-- SCRIPT DE INSERCIÓN DE USUARIOS PARA SUPABASE (PostgreSQL)
-- ============================================================================
-- Este script está optimizado para ejecutarse en Supabase SQL Editor
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PASO 1: Insertar usuarios en la tabla usuarios
-- ----------------------------------------------------------------------------
-- NOTA: El campo 'password' es NOT NULL, por lo que Luis Ramírez necesita una contraseña
-- Se le asigna una contraseña temporal que debe cambiar en el primer login

INSERT INTO usuarios (
    nombre_completo,
    dni,
    telefono,
    email,
    username,
    password,
    activo
) VALUES
    ('Johan Paredes', '72771682', '987654321', 'johan@hotmail.com', 'jparedes', 'johan123@PA', TRUE),
    ('María Torres', '87549302', '912345678', 'maria.torres@hotmail.com', 'mtorres', 'MTorrezFA521', TRUE),
    ('Luis Ramírez', '74452177', '998877665', 'luis.ramirez@hotmail.com', 'lramirez', 'TempPass123!', TRUE),
    ('Ruth Peña', '00000001', NULL, NULL, 'ruthpv', 'ruth123', TRUE),
    ('Domenica Yuyali', '00000002', NULL, NULL, 'domenika123', 'domenica123', TRUE)
ON CONFLICT (dni) 
DO UPDATE SET
    nombre_completo = EXCLUDED.nombre_completo,
    telefono = EXCLUDED.telefono,
    email = EXCLUDED.email,
    username = EXCLUDED.username,
    password = EXCLUDED.password,
    activo = EXCLUDED.activo;

-- ----------------------------------------------------------------------------
-- PASO 2: Asignar roles a los usuarios (tabla usuarios_rol)
-- ----------------------------------------------------------------------------
-- Johan Paredes -> ADMIN
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'jparedes'
  AND r.nombre_rol = 'ADMIN'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- María Torres -> SOCIO
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'mtorres'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- Luis Ramírez -> SOCIO
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'lramirez'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- Ruth Peña -> SOCIO
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'ruthpv'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- Domenica Yuyali -> SOCIO
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT 
    u.id_usuario,
    r.id_rol,
    TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'domenika123'
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- ----------------------------------------------------------------------------
-- PASO 3: Verificación (opcional - descomenta para verificar)
-- ----------------------------------------------------------------------------
-- SELECT 
--     u.id_usuario,
--     u.nombre_completo,
--     u.username,
--     u.email,
--     u.dni,
--     u.activo as usuario_activo,
--     STRING_AGG(r.nombre_rol, ', ' ORDER BY r.nombre_rol) as roles_asignados
-- FROM usuarios u
-- LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
-- LEFT JOIN rol r ON ur.id_rol = r.id_rol AND r.activo = TRUE
-- WHERE u.username IN ('jparedes', 'mtorres', 'lramirez', 'ruthpv', 'domenika123')
-- GROUP BY u.id_usuario, u.nombre_completo, u.username, u.email, u.dni, u.activo
-- ORDER BY u.nombre_completo;

-- ============================================================================
-- NOTAS IMPORTANTES:
-- ============================================================================
-- 1. Este script usa sintaxis PostgreSQL estándar compatible con Supabase
-- 2. ON CONFLICT maneja duplicados basándose en las restricciones UNIQUE
-- 3. Las contraseñas están en texto plano - en producción deben estar hasheadas
-- 4. Luis Ramírez tiene contraseña temporal: 'TempPass123!' (cambiar en primer login)
-- 5. Asegúrate de que los roles 'ADMIN' y 'SOCIO' existan antes de ejecutar
-- ============================================================================

