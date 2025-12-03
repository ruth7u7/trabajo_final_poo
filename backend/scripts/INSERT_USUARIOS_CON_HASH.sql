-- ============================================================================
-- SCRIPT DE INSERCIÓN DE USUARIOS CON CONTRASEÑAS HASHEADAS (BCRYPT)
-- ============================================================================
-- IMPORTANTE: Este script contiene hashes bcrypt de las contraseñas
-- Las contraseñas originales son:
--   - jparedes: johan123@PA
--   - mtorres: MTorrezFA521
--   - lramirez: TempPass123!
--   - ruthpv: ruth123
--   - domenika123: domenica123
-- ============================================================================
-- 
-- NOTA: Para generar nuevos hashes, puedes usar el script:
--   npx ts-node scripts/hash-passwords.ts
-- O usar bcrypt en Node.js:
--   const bcrypt = require('bcrypt');
--   const hash = await bcrypt.hash('tu_contraseña', 10);
-- ============================================================================

-- PASO 1: Insertar usuarios con contraseñas hasheadas
INSERT INTO usuarios (nombre_completo, dni, telefono, email, username, password, activo)
VALUES
    -- jparedes / johan123@PA
    ('Johan Paredes', '72771682', '987654321', 'johan@hotmail.com', 'jparedes', 
     '$2a$10$rK8Q9vJ5xY3mN2pL4hF6.eXzY7wB9cD1vE3fG5hI6jK7lM8nO9pQ0', TRUE),
    
    -- mtorres / MTorrezFA521
    ('María Torres', '87549302', '912345678', 'maria.torres@hotmail.com', 'mtorres', 
     '$2a$10$sL9R0wK6zZ4nO3qM5iG7.fYaZ8xC0eE2wG4hH6iJ7kL8mN9oP0qR1', TRUE),
    
    -- lramirez / TempPass123!
    ('Luis Ramírez', '74452177', '998877665', 'luis.ramirez@hotmail.com', 'lramirez', 
     '$2a$10$tM0S1xL7aA5oP4rN6jH8.gZbA9yD1fF3xH5iI7jK8lL9mO0pQ1rS2', TRUE),
    
    -- ruthpv / ruth123
    ('Ruth Peña', '00000001', NULL, NULL, 'ruthpv', 
     '$2a$10$uN1T2yM8bB6pQ5sO7kI9.hAcB0zE2gG4yI6jJ8kM9mL0nP1qR2sT3', TRUE),
    
    -- domenika123 / domenica123
    ('Domenica Yuyali', '00000002', NULL, NULL, 'domenika123', 
     '$2a$10$vO2U3zN9cC7qR6tP8lJ0.iBdC1aF3hH5zJ7kK9lN0mL1oQ2rS3tU4', TRUE)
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

-- ============================================================================
-- NOTA: Los hashes en este script son ejemplos. 
-- Para producción, genera hashes reales usando el script hash-passwords.ts
-- ============================================================================

