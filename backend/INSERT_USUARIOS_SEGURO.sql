-- ============================================================================
-- SCRIPT DE INSERCIÓN DE USUARIOS (VERSIÓN SEGURA)
-- ============================================================================
-- Esta versión incluye validaciones y manejo de errores
-- ============================================================================

-- Verificar que los roles existan antes de insertar
DO $$
DECLARE
    admin_rol_id INT;
    socio_rol_id INT;
    johan_id INT;
    maria_id INT;
    luis_id INT;
BEGIN
    -- Obtener IDs de roles
    SELECT id_rol INTO admin_rol_id FROM rol WHERE nombre_rol = 'ADMIN' LIMIT 1;
    SELECT id_rol INTO socio_rol_id FROM rol WHERE nombre_rol = 'SOCIO' LIMIT 1;

    IF admin_rol_id IS NULL OR socio_rol_id IS NULL THEN
        RAISE EXCEPTION 'Los roles ADMIN y SOCIO deben existir en la tabla rol';
    END IF;

    -- ------------------------------------------------------------------------
    -- INSERTAR USUARIOS
    -- ------------------------------------------------------------------------
    
    -- Usuario 1: Johan Paredes
    INSERT INTO usuarios (
        nombre_completo,
        dni,
        telefono,
        email,
        username,
        password,
        activo
    ) VALUES (
        'Johan Paredes',
        '72771682',
        '987654321',
        'johan@hotmail.com',
        'jparedes',
        'johan123@PA',
        TRUE
    )
    ON CONFLICT (dni) DO UPDATE SET
        nombre_completo = EXCLUDED.nombre_completo,
        telefono = EXCLUDED.telefono,
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        activo = TRUE
    RETURNING id_usuario INTO johan_id;

    -- Usuario 2: María Torres
    INSERT INTO usuarios (
        nombre_completo,
        dni,
        telefono,
        email,
        username,
        password,
        activo
    ) VALUES (
        'María Torres',
        '87549302',
        '912345678',
        'maria.torres@hotmail.com',
        'mtorres',
        'MTorrezFA521',
        TRUE
    )
    ON CONFLICT (dni) DO UPDATE SET
        nombre_completo = EXCLUDED.nombre_completo,
        telefono = EXCLUDED.telefono,
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        activo = TRUE
    RETURNING id_usuario INTO maria_id;

    -- Usuario 3: Luis Ramírez
    INSERT INTO usuarios (
        nombre_completo,
        dni,
        telefono,
        email,
        username,
        password,
        activo
    ) VALUES (
        'Luis Ramírez',
        '74452177',
        '998877665',
        'luis.ramirez@hotmail.com',
        'lramirez',
        'TempPass123!',  -- Contraseña temporal (la original estaba vacía)
        TRUE
    )
    ON CONFLICT (dni) DO UPDATE SET
        nombre_completo = EXCLUDED.nombre_completo,
        telefono = EXCLUDED.telefono,
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        activo = TRUE
    RETURNING id_usuario INTO luis_id;

    -- Si no se obtuvieron los IDs (porque ya existían), obtenerlos
    IF johan_id IS NULL THEN
        SELECT id_usuario INTO johan_id FROM usuarios WHERE username = 'jparedes';
    END IF;
    IF maria_id IS NULL THEN
        SELECT id_usuario INTO maria_id FROM usuarios WHERE username = 'mtorres';
    END IF;
    IF luis_id IS NULL THEN
        SELECT id_usuario INTO luis_id FROM usuarios WHERE username = 'lramirez';
    END IF;

    -- ------------------------------------------------------------------------
    -- ASIGNAR ROLES
    -- ------------------------------------------------------------------------
    
    -- Johan Paredes -> ADMIN
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (johan_id, admin_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

    -- María Torres -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (maria_id, socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

    -- Luis Ramírez -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (luis_id, socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) DO UPDATE SET activo = TRUE;

    RAISE NOTICE 'Usuarios insertados correctamente';
    RAISE NOTICE 'Johan Paredes (ID: %) - Rol: ADMIN', johan_id;
    RAISE NOTICE 'María Torres (ID: %) - Rol: SOCIO', maria_id;
    RAISE NOTICE 'Luis Ramírez (ID: %) - Rol: SOCIO', luis_id;

END $$;

-- Verificación final
SELECT 
    u.id_usuario,
    u.nombre_completo,
    u.username,
    u.email,
    u.dni,
    u.activo as usuario_activo,
    STRING_AGG(r.nombre_rol, ', ' ORDER BY r.nombre_rol) as roles_asignados
FROM usuarios u
LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
LEFT JOIN rol r ON ur.id_rol = r.id_rol AND r.activo = TRUE
WHERE u.username IN ('jparedes', 'mtorres', 'lramirez')
GROUP BY u.id_usuario, u.nombre_completo, u.username, u.email, u.dni, u.activo
ORDER BY u.nombre_completo;

