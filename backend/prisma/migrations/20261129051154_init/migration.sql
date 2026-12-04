-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `senha_hash` VARCHAR(255) NOT NULL,
    `perfil` ENUM('MORADOR', 'CATADOR') NOT NULL,
    `criado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `coletas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `morador_id` INTEGER NOT NULL,
    `catador_id` INTEGER NULL,
    `logradouro` VARCHAR(150) NOT NULL,
    `numero` VARCHAR(10) NOT NULL,
    `complemento` VARCHAR(100) NULL,
    `bairro` VARCHAR(80) NOT NULL,
    `data_hora_preferida` DATETIME(3) NOT NULL,
    `observacoes` TEXT NULL,
    `status` ENUM('PENDENTE', 'ACEITA', 'CONCLUIDA', 'CANCELADA') NOT NULL DEFAULT 'PENDENTE',
    `pontos` INTEGER NOT NULL DEFAULT 0,
    `criada_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `aceita_em` DATETIME(3) NULL,
    `concluida_em` DATETIME(3) NULL,
    `cancelada_em` DATETIME(3) NULL,

    INDEX `idx_coletas_bairro`(`bairro`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `materiais` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `codigo` VARCHAR(20) NOT NULL,
    `nome` VARCHAR(50) NOT NULL,
    `icone` VARCHAR(50) NOT NULL,
    `descricao` TEXT NOT NULL,
    `como_separar` TEXT NOT NULL,
    `nao_aceito` TEXT NOT NULL,
    `fator_co2` DECIMAL(6, 3) NOT NULL,

    UNIQUE INDEX `materiais_codigo_key`(`codigo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `coleta_materiais` (
    `coleta_id` INTEGER NOT NULL,
    `material_id` INTEGER NOT NULL,
    `peso_kg` DECIMAL(8, 2) NULL,

    PRIMARY KEY (`coleta_id`, `material_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pontos_coleta` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(120) NOT NULL,
    `tipo` ENUM('COOPERATIVA', 'PONTO_DE_COLETA') NOT NULL,
    `endereco` VARCHAR(200) NOT NULL,
    `bairro` VARCHAR(80) NOT NULL,
    `telefone` VARCHAR(20) NULL,
    `horario` VARCHAR(100) NULL,
    `materiais_aceitos` TEXT NULL,
    `site` VARCHAR(200) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `coletas` ADD CONSTRAINT `coletas_morador_id_fkey` FOREIGN KEY (`morador_id`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `coletas` ADD CONSTRAINT `coletas_catador_id_fkey` FOREIGN KEY (`catador_id`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `coleta_materiais` ADD CONSTRAINT `coleta_materiais_coleta_id_fkey` FOREIGN KEY (`coleta_id`) REFERENCES `coletas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `coleta_materiais` ADD CONSTRAINT `coleta_materiais_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materiais`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `coletas` ADD CONSTRAINT `chk_coletas_catador_status` CHECK (
  (`status` IN ('PENDENTE','CANCELADA') AND `catador_id` IS NULL)
  OR (`status` IN ('ACEITA','CONCLUIDA') AND `catador_id` IS NOT NULL)
);

ALTER TABLE `coleta_materiais` ADD CONSTRAINT `chk_peso_positivo` CHECK (
  `peso_kg` IS NULL OR `peso_kg` > 0
);