-- =============================================================================
-- SCRIPT DE BASE DE DATOS - SISTEMA DE GESTIÓN DE JUNTAS (ROSCA MANAGER)
-- =============================================================================
-- Versión: 2.0 Optimizada
-- Descripción: Script completo con tablas, índices, triggers, vistas y políticas RLS
-- Compatible con: PostgreSQL / Supabase
-- =============================================================================

-- =============================================================================
-- 1. TABLA DE ROLES (Catálogo de Roles del Sistema)
-- =============================================================================
CREATE TABLE IF NOT EXISTS rol (
    id_rol SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar roles iniciales (solo si no existen)
INSERT INTO rol (nombre_rol, descripcion) 
VALUES
    ('ADMIN', 'Administrador del sistema con acceso completo'),
    ('SOCIO', 'Socio o participante regular de las juntas')
ON CONFLICT (nombre_rol) DO NOTHING;

-- Índices para la tabla rol
CREATE INDEX IF NOT EXISTS idx_rol_nombre ON rol(nombre_rol);
CREATE INDEX IF NOT EXISTS idx_rol_activo ON rol(activo);

-- =============================================================================
-- 2. TABLA DE USUARIOS (Autenticación y Perfil)
-- =============================================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Tamaño aumentado para hashes BCrypt
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE
);

-- Índices para optimizar búsquedas frecuentes
CREATE INDEX IF NOT EXISTS idx_usuarios_dni ON usuarios(dni);
CREATE INDEX IF NOT EXISTS idx_usuarios_username ON usuarios(username);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_activo ON usuarios(activo);

-- =============================================================================
-- 3. TABLA INTERMEDIA USUARIOS_ROL (Relación Muchos a Muchos)
-- =============================================================================
CREATE TABLE IF NOT EXISTS usuarios_rol (
    id_usuario_rol SERIAL PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_rol INT NOT NULL,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    
    CONSTRAINT fk_usuarios_rol_usuario FOREIGN KEY (id_usuario) 
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_usuarios_rol_rol FOREIGN KEY (id_rol) 
        REFERENCES rol(id_rol) ON DELETE CASCADE,
    -- Regla: Un usuario no puede tener el mismo rol asignado dos veces
    UNIQUE(id_usuario, id_rol)
);

-- Índices para optimizar consultas de roles
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_usuario ON usuarios_rol(id_usuario);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_rol ON usuarios_rol(id_rol);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_activo ON usuarios_rol(activo);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_combinado ON usuarios_rol(id_usuario, id_rol) WHERE activo = TRUE;

-- =============================================================================
-- 4. TABLA DE JUNTAS (Configuración del Grupo/AACR)
-- =============================================================================
CREATE TABLE IF NOT EXISTS juntas (
    id_junta SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    monto_base DECIMAL(10,2) NOT NULL CHECK (monto_base > 0),
    moneda VARCHAR(3) CHECK (moneda IN ('PEN', 'USD')) DEFAULT 'PEN',
    frecuencia VARCHAR(20) CHECK (frecuencia IN ('SEMANAL', 'QUINCENAL', 'MENSUAL')) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE, -- Se calcula automáticamente según cantidad de participaciones
    estado VARCHAR(20) CHECK (estado IN ('ACTIVA', 'FINALIZADA', 'CANCELADA')) DEFAULT 'ACTIVA',
    total_numeros INT DEFAULT 0, -- Total de números/participaciones en la junta
    pozo_total DECIMAL(10,2) GENERATED ALWAYS AS (monto_base * total_numeros) STORED,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para búsquedas por estado y fechas
CREATE INDEX IF NOT EXISTS idx_juntas_estado ON juntas(estado);
CREATE INDEX IF NOT EXISTS idx_juntas_fecha_inicio ON juntas(fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_juntas_estado_fecha ON juntas(estado, fecha_inicio);

-- =============================================================================
-- 5. TABLA PARTICIPANTES (Usuarios en cada Junta)
-- =============================================================================
CREATE TABLE IF NOT EXISTS participantes (
    id_participante SERIAL PRIMARY KEY,
    id_junta INT NOT NULL,
    id_usuario INT NOT NULL,
    cantidad_numeros INT NOT NULL DEFAULT 1 CHECK (cantidad_numeros > 0),
    fecha_cobro DATE, -- Fecha elegida para recibir el pozo
    ha_cobrado BOOLEAN DEFAULT FALSE,
    fecha_real_cobro TIMESTAMP, -- Timestamp de cuando efectivamente cobró
    monto_cobrado DECIMAL(10,2), -- Monto real recibido (puede ser menor si no aportó)
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_participante_junta FOREIGN KEY (id_junta) 
        REFERENCES juntas(id_junta) ON DELETE CASCADE,
    CONSTRAINT fk_participante_usuario FOREIGN KEY (id_usuario) 
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    -- Regla: Un usuario puede tener una sola participación por junta (pero múltiples números)
    UNIQUE(id_junta, id_usuario)
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_participantes_junta ON participantes(id_junta);
CREATE INDEX IF NOT EXISTS idx_participantes_usuario ON participantes(id_usuario);
CREATE INDEX IF NOT EXISTS idx_participantes_fecha_cobro ON participantes(fecha_cobro);
CREATE INDEX IF NOT EXISTS idx_participantes_ha_cobrado ON participantes(ha_cobrado);
CREATE INDEX IF NOT EXISTS idx_participantes_junta_usuario ON participantes(id_junta, id_usuario);

-- =============================================================================
-- 6. TABLA NÚMEROS (Granularidad individual de cada número/turno)
-- =============================================================================
-- NOTA: Esta tabla está definida pero actualmente no se utiliza en el sistema.
-- Se mantiene por si se necesita en el futuro para un control más granular.
-- Si no se va a usar, se puede eliminar o comentar esta sección.
CREATE TABLE IF NOT EXISTS numeros (
    id_numero SERIAL PRIMARY KEY,
    id_participante INT NOT NULL,
    id_junta INT NOT NULL,
    numero_turno INT NOT NULL, -- El número que representa (1, 2, 3, etc.)
    fecha_cobro DATE, -- Fecha asignada para este número específico
    ha_cobrado BOOLEAN DEFAULT FALSE,
    
    CONSTRAINT fk_numero_participante FOREIGN KEY (id_participante) 
        REFERENCES participantes(id_participante) ON DELETE CASCADE,
    CONSTRAINT fk_numero_junta FOREIGN KEY (id_junta) 
        REFERENCES juntas(id_junta) ON DELETE CASCADE,
    -- Regla: No pueden haber dos números de turno iguales en la misma junta
    UNIQUE(id_junta, numero_turno)
);

CREATE INDEX IF NOT EXISTS idx_numeros_junta ON numeros(id_junta);
CREATE INDEX IF NOT EXISTS idx_numeros_participante ON numeros(id_participante);
CREATE INDEX IF NOT EXISTS idx_numeros_turno ON numeros(id_junta, numero_turno);

-- =============================================================================
-- 7. TABLA RONDAS (Fechas de Aportación)
-- =============================================================================
-- Representa cada fecha de aportación en el ciclo de la junta
CREATE TABLE IF NOT EXISTS rondas (
    id_ronda SERIAL PRIMARY KEY,
    id_junta INT NOT NULL,
    numero_ronda INT NOT NULL, -- 1, 2, 3... hasta total_numeros
    fecha_ronda DATE NOT NULL,
    fecha_limite DATE, -- Fecha límite para considerarse puntual
    estado VARCHAR(20) CHECK (estado IN ('PENDIENTE', 'EN_PROCESO', 'COMPLETADA')) DEFAULT 'PENDIENTE',
    id_participante_beneficiario INT, -- Quién cobra en esta ronda
    monto_entregado DECIMAL(10,2), -- Monto efectivamente entregado
    notas TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_ronda_junta FOREIGN KEY (id_junta) 
        REFERENCES juntas(id_junta) ON DELETE CASCADE,
    CONSTRAINT fk_ronda_beneficiario FOREIGN KEY (id_participante_beneficiario) 
        REFERENCES participantes(id_participante),
    UNIQUE(id_junta, numero_ronda)
);

CREATE INDEX IF NOT EXISTS idx_rondas_junta ON rondas(id_junta);
CREATE INDEX IF NOT EXISTS idx_rondas_fecha ON rondas(fecha_ronda);
CREATE INDEX IF NOT EXISTS idx_rondas_beneficiario ON rondas(id_participante_beneficiario);
CREATE INDEX IF NOT EXISTS idx_rondas_estado ON rondas(estado);
CREATE INDEX IF NOT EXISTS idx_rondas_junta_numero ON rondas(id_junta, numero_ronda);

-- =============================================================================
-- 8. TABLA METODO_PAGO (Catálogo de Métodos de Pago)
-- =============================================================================
CREATE TABLE IF NOT EXISTS metodo_pago (
    id_metodo_pago SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar métodos de pago iniciales
INSERT INTO metodo_pago (nombre, descripcion) 
VALUES
    ('EFECTIVO', 'Pago en efectivo'),
    ('TRANSFERENCIA', 'Transferencia bancaria'),
    ('YAPE', 'Yape - Billetera digital'),
    ('PLIN', 'Plin - Billetera digital'),
    ('TUNKI', 'Tunki - Billetera digital'),
    ('AGENTE', 'Pago a través de agente'),
    ('DEPOSITO', 'Depósito bancario'),
    ('OTRO', 'Otro método de pago')
ON CONFLICT (nombre) DO NOTHING;

-- Índices para la tabla metodo_pago
CREATE INDEX IF NOT EXISTS idx_metodo_pago_nombre ON metodo_pago(nombre);
CREATE INDEX IF NOT EXISTS idx_metodo_pago_activo ON metodo_pago(activo);

-- =============================================================================
-- 9. TABLA PAGOS (Control de Aportes por Participante)
-- =============================================================================
CREATE TABLE IF NOT EXISTS pagos (
    id_pago SERIAL PRIMARY KEY,
    id_ronda INT NOT NULL,
    id_participante INT NOT NULL,
    id_junta INT NOT NULL,
    monto_esperado DECIMAL(10,2) NOT NULL,
    monto_pagado DECIMAL(10,2) NOT NULL DEFAULT 0,
    fecha_pago TIMESTAMP,
    es_su_turno_cobro BOOLEAN DEFAULT FALSE, -- TRUE si este pago corresponde a su fecha de cobro
    aporto_al_cobrar BOOLEAN, -- TRUE si aportó cuando le tocó cobrar, FALSE si no
    descuento_aplicado DECIMAL(10,2) DEFAULT 0, -- Descuento si no aportó al cobrar
    estado VARCHAR(20) CHECK (estado IN ('PENDIENTE', 'PUNTUAL', 'TARDE', 'MORA', 'EXONERADO')) DEFAULT 'PENDIENTE',
    id_metodo_pago INT, -- FK a metodo_pago
    comprobante_url TEXT, -- URL del comprobante si existe
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_pago_ronda FOREIGN KEY (id_ronda) 
        REFERENCES rondas(id_ronda) ON DELETE CASCADE,
    CONSTRAINT fk_pago_participante FOREIGN KEY (id_participante) 
        REFERENCES participantes(id_participante) ON DELETE CASCADE,
    CONSTRAINT fk_pago_junta FOREIGN KEY (id_junta) 
        REFERENCES juntas(id_junta) ON DELETE CASCADE,
    CONSTRAINT fk_pago_metodo FOREIGN KEY (id_metodo_pago) 
        REFERENCES metodo_pago(id_metodo_pago),
    UNIQUE(id_ronda, id_participante) -- Un participante paga una vez por ronda
);

CREATE INDEX IF NOT EXISTS idx_pagos_ronda ON pagos(id_ronda);
CREATE INDEX IF NOT EXISTS idx_pagos_participante ON pagos(id_participante);
CREATE INDEX IF NOT EXISTS idx_pagos_junta ON pagos(id_junta);
CREATE INDEX IF NOT EXISTS idx_pagos_estado ON pagos(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos(fecha_pago);
CREATE INDEX IF NOT EXISTS idx_pagos_ronda_participante ON pagos(id_ronda, id_participante);
CREATE INDEX IF NOT EXISTS idx_pagos_metodo ON pagos(id_metodo_pago);

-- =============================================================================
-- 10. TABLA HISTORIAL (Auditoría de cambios importantes)
-- =============================================================================
CREATE TABLE IF NOT EXISTS historial_cambios (
    id_historial SERIAL PRIMARY KEY,
    tabla_afectada VARCHAR(50) NOT NULL,
    id_registro INT NOT NULL,
    accion VARCHAR(20) CHECK (accion IN ('INSERT', 'UPDATE', 'DELETE')) NOT NULL,
    id_usuario_responsable INT,
    datos_anteriores JSONB,
    datos_nuevos JSONB,
    timestamp_cambio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario_responsable) 
        REFERENCES usuarios(id_usuario)
);

CREATE INDEX IF NOT EXISTS idx_historial_tabla ON historial_cambios(tabla_afectada);
CREATE INDEX IF NOT EXISTS idx_historial_registro ON historial_cambios(id_registro);
CREATE INDEX IF NOT EXISTS idx_historial_usuario ON historial_cambios(id_usuario_responsable);
CREATE INDEX IF NOT EXISTS idx_historial_timestamp ON historial_cambios(timestamp_cambio);
CREATE INDEX IF NOT EXISTS idx_historial_tabla_registro ON historial_cambios(tabla_afectada, id_registro);

-- =============================================================================
-- FUNCIONES Y TRIGGERS AUTOMÁTICOS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Trigger: Actualizar updated_at en juntas
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION actualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_juntas_updated_at ON juntas;
CREATE TRIGGER trigger_juntas_updated_at
    BEFORE UPDATE ON juntas
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_updated_at();

-- -----------------------------------------------------------------------------
-- Trigger: Actualizar total_numeros en juntas cuando se agregan participantes
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION actualizar_total_numeros()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE juntas 
        SET total_numeros = total_numeros + NEW.cantidad_numeros
        WHERE id_junta = NEW.id_junta;
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE juntas 
        SET total_numeros = total_numeros - OLD.cantidad_numeros + NEW.cantidad_numeros
        WHERE id_junta = NEW.id_junta;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE juntas 
        SET total_numeros = total_numeros - OLD.cantidad_numeros
        WHERE id_junta = OLD.id_junta;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_actualizar_total_numeros ON participantes;
CREATE TRIGGER trigger_actualizar_total_numeros
    AFTER INSERT OR UPDATE OR DELETE ON participantes
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_total_numeros();

-- -----------------------------------------------------------------------------
-- Función: Validar que fechas de cobro no se repitan en una junta
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validar_fecha_cobro_unica()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.fecha_cobro IS NOT NULL THEN
        IF EXISTS (
            SELECT 1 FROM participantes 
            WHERE id_junta = NEW.id_junta 
            AND fecha_cobro = NEW.fecha_cobro 
            AND id_participante != COALESCE(NEW.id_participante, -1)
        ) THEN
            RAISE EXCEPTION 'La fecha de cobro % ya está asignada a otro participante en esta junta', NEW.fecha_cobro;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_validar_fecha_cobro ON participantes;
CREATE TRIGGER trigger_validar_fecha_cobro
    BEFORE INSERT OR UPDATE ON participantes
    FOR EACH ROW
    EXECUTE FUNCTION validar_fecha_cobro_unica();

-- =============================================================================
-- VISTAS ÚTILES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Vista: Resumen de Juntas con totales
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vista_resumen_juntas AS
SELECT 
    j.id_junta,
    j.nombre,
    j.monto_base,
    j.moneda,
    j.frecuencia,
    j.fecha_inicio,
    j.estado,
    j.total_numeros,
    j.pozo_total,
    COUNT(DISTINCT p.id_participante) as total_participantes,
    COUNT(DISTINCT CASE WHEN p.ha_cobrado THEN p.id_participante END) as participantes_cobrados,
    COALESCE(SUM(pg.monto_pagado), 0) as total_recaudado
FROM juntas j
LEFT JOIN participantes p ON j.id_junta = p.id_junta
LEFT JOIN pagos pg ON j.id_junta = pg.id_junta AND pg.estado IN ('PUNTUAL', 'TARDE')
GROUP BY j.id_junta, j.nombre, j.monto_base, j.moneda, j.frecuencia, 
         j.fecha_inicio, j.estado, j.total_numeros, j.pozo_total;

-- -----------------------------------------------------------------------------
-- Vista: Estado de pagos por participante
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vista_estado_pagos_participante AS
SELECT 
    p.id_participante,
    u.nombre_completo,
    j.nombre as nombre_junta,
    p.cantidad_numeros,
    (p.cantidad_numeros * j.monto_base) as aporte_por_fecha,
    p.fecha_cobro,
    p.ha_cobrado,
    COUNT(pg.id_pago) as total_pagos_realizados,
    COUNT(CASE WHEN pg.estado = 'PENDIENTE' THEN 1 END) as pagos_pendientes,
    COUNT(CASE WHEN pg.estado = 'PUNTUAL' THEN 1 END) as pagos_puntuales,
    COUNT(CASE WHEN pg.estado = 'TARDE' THEN 1 END) as pagos_tardes,
    COALESCE(SUM(pg.monto_pagado), 0) as total_aportado
FROM participantes p
JOIN usuarios u ON p.id_usuario = u.id_usuario
JOIN juntas j ON p.id_junta = j.id_junta
LEFT JOIN pagos pg ON p.id_participante = pg.id_participante
GROUP BY p.id_participante, u.nombre_completo, j.nombre, p.cantidad_numeros, 
         j.monto_base, p.fecha_cobro, p.ha_cobrado;

-- -----------------------------------------------------------------------------
-- Vista: Calendario de cobros pendientes
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vista_calendario_cobros AS
SELECT 
    j.id_junta,
    j.nombre as nombre_junta,
    p.id_participante,
    u.nombre_completo,
    p.fecha_cobro,
    p.cantidad_numeros,
    j.monto_base * j.total_numeros as monto_a_recibir,
    p.ha_cobrado,
    p.fecha_real_cobro
FROM participantes p
JOIN usuarios u ON p.id_usuario = u.id_usuario
JOIN juntas j ON p.id_junta = j.id_junta
WHERE p.fecha_cobro IS NOT NULL
ORDER BY p.fecha_cobro ASC;

-- -----------------------------------------------------------------------------
-- Vista: Usuarios con sus roles asignados
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vista_usuarios_roles AS
SELECT 
    u.id_usuario,
    u.nombre_completo,
    u.username,
    u.email,
    u.dni,
    u.activo as usuario_activo,
    r.id_rol,
    r.nombre_rol,
    r.descripcion as descripcion_rol,
    ur.fecha_asignacion,
    ur.activo as rol_activo
FROM usuarios u
LEFT JOIN usuarios_rol ur ON u.id_usuario = ur.id_usuario AND ur.activo = TRUE
LEFT JOIN rol r ON ur.id_rol = r.id_rol AND r.activo = TRUE
ORDER BY u.nombre_completo, r.nombre_rol;

-- =============================================================================
-- POLÍTICAS RLS (ROW LEVEL SECURITY) PARA SUPABASE
-- =============================================================================
-- NOTA: Estas políticas deben ejecutarse en Supabase después de crear las tablas
-- IMPORTANTE: Este sistema usa autenticación personalizada (no Supabase Auth)
-- El backend usa SERVICE_ROLE_KEY para bypasear RLS cuando es necesario
-- Las políticas aquí son una capa adicional de seguridad

-- Habilitar RLS en todas las tablas
ALTER TABLE rol ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios_rol ENABLE ROW LEVEL SECURITY;
ALTER TABLE juntas ENABLE ROW LEVEL SECURITY;
ALTER TABLE participantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rondas ENABLE ROW LEVEL SECURITY;
ALTER TABLE metodo_pago ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_cambios ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Políticas para la tabla ROL
-- -----------------------------------------------------------------------------
-- Permitir lectura de roles activos (el backend filtra según permisos)
DROP POLICY IF EXISTS "Roles activos son visibles" ON rol;
CREATE POLICY "Roles activos son visibles"
    ON rol FOR SELECT
    USING (activo = TRUE);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar roles" ON rol;
CREATE POLICY "Solo service_role puede modificar roles"
    ON rol FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla USUARIOS
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend valida permisos)
DROP POLICY IF EXISTS "Lectura de usuarios permitida" ON usuarios;
CREATE POLICY "Lectura de usuarios permitida"
    ON usuarios FOR SELECT
    USING (true);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar usuarios" ON usuarios;
CREATE POLICY "Solo service_role puede modificar usuarios"
    ON usuarios FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla USUARIOS_ROL
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend valida permisos)
DROP POLICY IF EXISTS "Lectura de usuarios_rol permitida" ON usuarios_rol;
CREATE POLICY "Lectura de usuarios_rol permitida"
    ON usuarios_rol FOR SELECT
    USING (true);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar usuarios_rol" ON usuarios_rol;
CREATE POLICY "Solo service_role puede modificar usuarios_rol"
    ON usuarios_rol FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla JUNTAS
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend filtra por participación)
DROP POLICY IF EXISTS "Lectura de juntas permitida" ON juntas;
CREATE POLICY "Lectura de juntas permitida"
    ON juntas FOR SELECT
    USING (true);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar juntas" ON juntas;
CREATE POLICY "Solo service_role puede modificar juntas"
    ON juntas FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla PARTICIPANTES
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend valida acceso)
DROP POLICY IF EXISTS "Lectura de participantes permitida" ON participantes;
CREATE POLICY "Lectura de participantes permitida"
    ON participantes FOR SELECT
    USING (true);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar participantes" ON participantes;
CREATE POLICY "Solo service_role puede modificar participantes"
    ON participantes FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla RONDAS
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend valida acceso)
DROP POLICY IF EXISTS "Lectura de rondas permitida" ON rondas;
CREATE POLICY "Lectura de rondas permitida"
    ON rondas FOR SELECT
    USING (true);

-- Bloquear todas las operaciones de escritura (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede modificar rondas" ON rondas;
CREATE POLICY "Solo service_role puede modificar rondas"
    ON rondas FOR ALL
    USING (false)
    WITH CHECK (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla METODO_PAGO
-- -----------------------------------------------------------------------------
-- Permitir lectura de métodos de pago activos
DROP POLICY IF EXISTS "Métodos de pago activos son visibles" ON metodo_pago;
CREATE POLICY "Métodos de pago activos son visibles"
    ON metodo_pago FOR SELECT
    USING (activo = TRUE);

-- Bloquear INSERT (solo service_role puede insertar)
DROP POLICY IF EXISTS "Solo service_role puede insertar metodo_pago" ON metodo_pago;
CREATE POLICY "Solo service_role puede insertar metodo_pago"
    ON metodo_pago FOR INSERT
    USING (false)
    WITH CHECK (false);

-- Bloquear UPDATE (solo service_role puede actualizar)
DROP POLICY IF EXISTS "Solo service_role puede actualizar metodo_pago" ON metodo_pago;
CREATE POLICY "Solo service_role puede actualizar metodo_pago"
    ON metodo_pago FOR UPDATE
    USING (false)
    WITH CHECK (false);

-- Bloquear DELETE (solo service_role puede eliminar)
DROP POLICY IF EXISTS "Solo service_role puede eliminar metodo_pago" ON metodo_pago;
CREATE POLICY "Solo service_role puede eliminar metodo_pago"
    ON metodo_pago FOR DELETE
    USING (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla PAGOS
-- -----------------------------------------------------------------------------
-- Permitir lectura (el backend valida acceso)
DROP POLICY IF EXISTS "Lectura de pagos permitida" ON pagos;
CREATE POLICY "Lectura de pagos permitida"
    ON pagos FOR SELECT
    USING (true);

-- Permitir inserción (el backend valida permisos)
DROP POLICY IF EXISTS "Inserción de pagos permitida" ON pagos;
CREATE POLICY "Inserción de pagos permitida"
    ON pagos FOR INSERT
    WITH CHECK (true);

-- Bloquear actualización y eliminación (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede actualizar pagos" ON pagos;
CREATE POLICY "Solo service_role puede actualizar pagos"
    ON pagos FOR UPDATE
    USING (false)
    WITH CHECK (false);

DROP POLICY IF EXISTS "Solo service_role puede eliminar pagos" ON pagos;
CREATE POLICY "Solo service_role puede eliminar pagos"
    ON pagos FOR DELETE
    USING (false);

-- -----------------------------------------------------------------------------
-- Políticas para la tabla HISTORIAL_CAMBIOS
-- -----------------------------------------------------------------------------
-- Bloquear todo el acceso (solo service_role puede)
DROP POLICY IF EXISTS "Solo service_role puede acceder al historial" ON historial_cambios;
CREATE POLICY "Solo service_role puede acceder al historial"
    ON historial_cambios FOR ALL
    USING (false)
    WITH CHECK (false);

-- =============================================================================
-- NOTAS IMPORTANTES
-- =============================================================================
-- 
-- 1. AUTENTICACIÓN:
--    - El sistema utiliza autenticación personalizada con bcrypt
--    - Las políticas RLS usan auth.uid() pero el sistema real usa id_usuario
--    - El backend usa SERVICE_ROLE_KEY para bypasear RLS cuando es necesario
--
-- 2. SEGURIDAD:
--    - Todas las tablas tienen RLS habilitado
--    - Las políticas permiten lectura amplia pero escritura restringida
--    - El backend valida permisos adicionales basados en roles (ADMIN/SOCIO)
--
-- 3. OPTIMIZACIÓN:
--    - Se han agregado índices compuestos para consultas frecuentes
--    - Los índices parciales mejoran el rendimiento de consultas filtradas
--    - Las vistas materializadas pueden ser útiles para reportes pesados
--
-- 4. TABLA NÚMEROS:
--    - La tabla 'numeros' está definida pero no se usa actualmente
--    - Se mantiene por si se necesita en el futuro
--    - Puede eliminarse si no se va a utilizar
--
-- 5. STORAGE:
--    - Para comprobantes, crear un bucket 'comprobantes' en Supabase Storage
--    - Configurar políticas de acceso según sea necesario
--
-- =============================================================================
-- FIN DEL SCRIPT
-- =============================================================================
