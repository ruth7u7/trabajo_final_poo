-- ============================================================================
-- SCRIPT SEGURO DE INSERCIÓN DE USUARIOS PARA SUPABASE (PostgreSQL)
-- ============================================================================
-- Versión con validaciones y manejo de errores usando bloques DO
-- Compatible con PostgreSQL y Supabase
-- ============================================================================

DO $$
DECLARE
    v_admin_rol_id INTEGER;
    v_socio_rol_id INTEGER;
    v_johan_id INTEGER;
    v_maria_id INTEGER;
    v_luis_id INTEGER;
    v_ruth_id INTEGER;
    v_domenica_id INTEGER;
BEGIN
    -- Verificar que los roles existan
    SELECT id_rol INTO v_admin_rol_id 
    FROM rol 
    WHERE nombre_rol = 'ADMIN' AND activo = TRUE 
    LIMIT 1;
    
    SELECT id_rol INTO v_socio_rol_id 
    FROM rol 
    WHERE nombre_rol = 'SOCIO' AND activo = TRUE 
    LIMIT 1;

    IF v_admin_rol_id IS NULL THEN
        RAISE EXCEPTION 'El rol ADMIN no existe en la tabla rol. Ejecuta primero el script DB_juntas.sql';
    END IF;

    IF v_socio_rol_id IS NULL THEN
        RAISE EXCEPTION 'El rol SOCIO no existe en la tabla rol. Ejecuta primero el script DB_juntas.sql';
    END IF;

    -- ------------------------------------------------------------------------
    -- Insertar o actualizar usuarios
    -- ------------------------------------------------------------------------
    
    -- Johan Paredes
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
        activo = EXCLUDED.activo
    RETURNING id_usuario INTO v_johan_id;

    -- Si no se obtuvo el ID (porque ya existía), obtenerlo
    IF v_johan_id IS NULL THEN
        SELECT id_usuario INTO v_johan_id 
        FROM usuarios 
        WHERE username = 'jparedes' 
        LIMIT 1;
    END IF;

    -- María Torres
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
        activo = EXCLUDED.activo
    RETURNING id_usuario INTO v_maria_id;

    IF v_maria_id IS NULL THEN
        SELECT id_usuario INTO v_maria_id 
        FROM usuarios 
        WHERE username = 'mtorres' 
        LIMIT 1;
    END IF;

    -- Luis Ramírez (con contraseña temporal ya que la original estaba vacía)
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
        activo = EXCLUDED.activo
    RETURNING id_usuario INTO v_luis_id;

    IF v_luis_id IS NULL THEN
        SELECT id_usuario INTO v_luis_id 
        FROM usuarios 
        WHERE username = 'lramirez' 
        LIMIT 1;
    END IF;

    -- Ruth Peña
    INSERT INTO usuarios (
        nombre_completo,
        dni,
        telefono,
        email,
        username,
        password,
        activo
    ) VALUES (
        'Ruth Peña',
        '00000001',
        NULL,
        NULL,
        'ruthpv',
        'ruth123',
        TRUE
    )
    ON CONFLICT (dni) DO UPDATE SET
        nombre_completo = EXCLUDED.nombre_completo,
        telefono = EXCLUDED.telefono,
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        activo = EXCLUDED.activo
    RETURNING id_usuario INTO v_ruth_id;

    IF v_ruth_id IS NULL THEN
        SELECT id_usuario INTO v_ruth_id 
        FROM usuarios 
        WHERE username = 'ruthpv' 
        LIMIT 1;
    END IF;

    -- Domenica Yuyali
    INSERT INTO usuarios (
        nombre_completo,
        dni,
        telefono,
        email,
        username,
        password,
        activo
    ) VALUES (
        'Domenica Yuyali',
        '00000002',
        NULL,
        NULL,
        'domenika123',
        'domenica123',
        TRUE
    )
    ON CONFLICT (dni) DO UPDATE SET
        nombre_completo = EXCLUDED.nombre_completo,
        telefono = EXCLUDED.telefono,
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        password = EXCLUDED.password,
        activo = EXCLUDED.activo
    RETURNING id_usuario INTO v_domenica_id;

    IF v_domenica_id IS NULL THEN
        SELECT id_usuario INTO v_domenica_id 
        FROM usuarios 
        WHERE username = 'domenika123' 
        LIMIT 1;
    END IF;

    -- ------------------------------------------------------------------------
    -- Asignar roles
    -- ------------------------------------------------------------------------
    
    -- Johan Paredes -> ADMIN
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (v_johan_id, v_admin_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) 
    DO UPDATE SET activo = TRUE;

    -- María Torres -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (v_maria_id, v_socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) 
    DO UPDATE SET activo = TRUE;

    -- Luis Ramírez -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (v_luis_id, v_socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) 
    DO UPDATE SET activo = TRUE;

    -- Ruth Peña -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (v_ruth_id, v_socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) 
    DO UPDATE SET activo = TRUE;

    -- Domenica Yuyali -> SOCIO
    INSERT INTO usuarios_rol (id_usuario, id_rol, activo)
    VALUES (v_domenica_id, v_socio_rol_id, TRUE)
    ON CONFLICT (id_usuario, id_rol) 
    DO UPDATE SET activo = TRUE;

    -- Mensajes de confirmación
    RAISE NOTICE '✓ Usuarios insertados correctamente';
    RAISE NOTICE '  - Johan Paredes (ID: %, Username: jparedes) → Rol: ADMIN', v_johan_id;
    RAISE NOTICE '  - María Torres (ID: %, Username: mtorres) → Rol: SOCIO', v_maria_id;
    RAISE NOTICE '  - Luis Ramírez (ID: %, Username: lramirez) → Rol: SOCIO', v_luis_id;
    RAISE NOTICE '  - Ruth Peña (ID: %, Username: ruthpv) → Rol: SOCIO', v_ruth_id;
    RAISE NOTICE '  - Domenica Yuyali (ID: %, Username: domenika123) → Rol: SOCIO', v_domenica_id;
    RAISE NOTICE '';
    RAISE NOTICE '⚠️ IMPORTANTE: Las contraseñas están en texto plano';
    RAISE NOTICE '⚠️ Luis Ramírez tiene contraseña temporal: TempPass123!';

END $$;

-- ----------------------------------------------------------------------------
-- Verificación final (ejecutar para confirmar)
-- ----------------------------------------------------------------------------
SELECT 
    u.id_usuario,
    u.nombre_completo,
    u.username,
    u.email,
    u.dni,
    CASE WHEN u.activo THEN 'Activo' ELSE 'Inactivo' END as estado_usuario,
    COALESCE(STRING_AGG(r.nombre_rol, ', ' ORDER BY r.nombre_rol), 'Sin rol') as roles_asignados
FROM usuarios u
LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
LEFT JOIN rol r ON ur.id_rol = r.id_rol AND r.activo = TRUE
WHERE u.username IN ('jparedes', 'mtorres', 'lramirez', 'ruthpv', 'domenika123')
GROUP BY u.id_usuario, u.nombre_completo, u.username, u.email, u.dni, u.activo
ORDER BY u.nombre_completo;

