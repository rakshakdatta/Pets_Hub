-- AlterTable
ALTER TABLE `pets` ADD COLUMN `allergies` VARCHAR(2000) NULL,
    ADD COLUMN `emergency_name` VARCHAR(160) NULL,
    ADD COLUMN `emergency_phone` VARCHAR(40) NULL,
    ADD COLUMN `life_stage` VARCHAR(20) NULL,
    ADD COLUMN `measurements` VARCHAR(500) NULL,
    ADD COLUMN `photo_id` VARCHAR(191) NULL,
    ADD COLUMN `size_label` VARCHAR(20) NULL,
    ADD COLUMN `usual_vet` VARCHAR(160) NULL,
    ADD COLUMN `vet_phone` VARCHAR(40) NULL;

-- AlterTable
ALTER TABLE `care_tasks` ADD COLUMN `skipped_at` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `activity_log` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `task_id` VARCHAR(191) NULL,
    `stock_id` VARCHAR(191) NULL,
    `kind` ENUM('FOOD', 'WATER', 'CARE', 'WEIGHT', 'WALK', 'NOTE') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `status` VARCHAR(10) NOT NULL DEFAULT 'DONE',
    `quantity` DECIMAL(12, 2) NULL,
    `unit` VARCHAR(10) NULL,
    `happened_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `notes` VARCHAR(2000) NULL,

    UNIQUE INDEX `activity_log_task_id_key`(`task_id`),
    INDEX `activity_log_pet_id_happened_at_idx`(`pet_id`, `happened_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `food_stock` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `remaining_grams` DECIMAL(12, 2) NOT NULL,
    `daily_grams` DECIMAL(12, 2) NULL,
    `low_days` INTEGER NOT NULL DEFAULT 3,
    `expires_on` DATE NULL,
    `notes` VARCHAR(1000) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `food_stock_pet_id_idx`(`pet_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `health_records` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `record_date` DATE NOT NULL,
    `vet_name` VARCHAR(160) NULL,
    `notes` VARCHAR(2000) NULL,
    `source` VARCHAR(500) NULL,

    INDEX `health_records_pet_id_record_date_idx`(`pet_id`, `record_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pet_assets` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `record_id` VARCHAR(191) NULL,
    `kind` VARCHAR(10) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `mime` VARCHAR(80) NOT NULL,
    `bytes` LONGBLOB NOT NULL,
    `size` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `pet_assets_pet_id_idx`(`pet_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `favourite_products` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `category` VARCHAR(80) NOT NULL,
    `url` VARCHAR(2000) NOT NULL,
    `notes` VARCHAR(1000) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `favourite_products_pet_id_idx`(`pet_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `activity_log` ADD CONSTRAINT `activity_log_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `activity_log` ADD CONSTRAINT `activity_log_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `care_tasks`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `activity_log` ADD CONSTRAINT `activity_log_stock_id_fkey` FOREIGN KEY (`stock_id`) REFERENCES `food_stock`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `food_stock` ADD CONSTRAINT `food_stock_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `health_records` ADD CONSTRAINT `health_records_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pet_assets` ADD CONSTRAINT `pet_assets_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pet_assets` ADD CONSTRAINT `pet_assets_record_id_fkey` FOREIGN KEY (`record_id`) REFERENCES `health_records`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favourite_products` ADD CONSTRAINT `favourite_products_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

