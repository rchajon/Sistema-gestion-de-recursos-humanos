-- ─────────────────────────────────────────────────────────────────────────────
-- Migración: auth_and_fecha_nacimiento
-- 1. Crea la tabla usuarios_admin (autenticación)
-- 2. Reemplaza edad (Int) por fechaNacimiento (DateTime) en colaboradores
-- ─────────────────────────────────────────────────────────────────────────────

-- CreateTable: usuarios_admin
CREATE TABLE `usuarios_admin` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_admin_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddColumn: fechaNacimiento como NULLABLE primero para no romper filas existentes
ALTER TABLE `colaboradores` ADD COLUMN `fechaNacimiento` DATETIME(3) NULL;

-- Rellenar las filas existentes con una fecha estimada basada en el campo edad
-- (se calcula restando los años al día actual como fecha de referencia)
UPDATE `colaboradores`
SET `fechaNacimiento` = DATE_SUB(CURDATE(), INTERVAL `edad` YEAR)
WHERE `fechaNacimiento` IS NULL;

-- Ahora que todas las filas tienen valor, convertir a NOT NULL
ALTER TABLE `colaboradores` MODIFY `fechaNacimiento` DATETIME(3) NOT NULL;

-- DropColumn: eliminar el campo edad (ya no se necesita, se calcula dinámicamente)
ALTER TABLE `colaboradores` DROP COLUMN `edad`;
