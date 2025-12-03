-- ============================================================================
-- SCRIPT SIMPLE DE INSERCIÓN DE USUARIOS PARA SUPABASE (PostgreSQL)
-- ============================================================================
-- Versión simplificada para ejecución rápida en Supabase SQL Editor
-- ============================================================================

-- PASO 1: Insertar usuarios
INSERT INTO usuarios (nombre_completo, dni, telefono, email, username, password, activo)
VALUES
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

-- PASO 2: Asignar rol ADMIN a Johan Paredes
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT u.id_usuario, r.id_rol, TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'jparedes' 
  AND r.nombre_rol = 'ADMIN'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- PASO 3: Asignar rol SOCIO a María Torres
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT u.id_usuario, r.id_rol, TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'mtorres' 
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- PASO 4: Asignar rol SOCIO a Luis Ramírez
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT u.id_usuario, r.id_rol, TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'lramirez' 
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- PASO 5: Asignar rol SOCIO a Ruth Peña
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT u.id_usuario, r.id_rol, TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'ruthpv' 
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

-- PASO 6: Asignar rol SOCIO a Domenica Yuyali
INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
SELECT u.id_usuario, r.id_rol, TRUE
FROM usuarios u
CROSS JOIN rol r
WHERE u.username = 'domenika123' 
  AND r.nombre_rol = 'SOCIO'
ON CONFLICT (id_usuario, id_rol) 
DO UPDATE SET activo = TRUE;

