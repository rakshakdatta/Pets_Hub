-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `breeds` (
    `id` VARCHAR(191) NOT NULL,
    `species` ENUM('DOG', 'CAT', 'BIRD', 'FISH', 'HAMSTER', 'RABBIT') NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `source` VARCHAR(255) NOT NULL,
    `external_id` VARCHAR(100) NULL,
    `traits` JSON NOT NULL,

    INDEX `breeds_species_idx`(`species`),
    UNIQUE INDEX `breeds_species_name_key`(`species`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pets` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `species` ENUM('DOG', 'CAT', 'BIRD', 'FISH', 'HAMSTER', 'RABBIT') NOT NULL,
    `breed_id` VARCHAR(191) NULL,
    `name` VARCHAR(80) NOT NULL,
    `birth_date` DATE NULL,
    `notes` VARCHAR(1000) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `pets_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `care_tasks` (
    `id` VARCHAR(191) NOT NULL,
    `pet_id` VARCHAR(191) NOT NULL,
    `type` ENUM('CARE', 'VACCINE') NOT NULL DEFAULT 'CARE',
    `title` VARCHAR(160) NOT NULL,
    `due_date` DATE NULL,
    `repeat_every_days` INTEGER NULL,
    `is_core` BOOLEAN NOT NULL DEFAULT false,
    `completed_at` DATETIME(3) NULL,
    `source` VARCHAR(500) NULL,
    `vet_confirmed` BOOLEAN NOT NULL DEFAULT false,
    `notes` VARCHAR(1000) NULL,
    `previous_task_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `care_tasks_previous_task_id_key`(`previous_task_id`),
    INDEX `care_tasks_pet_id_completed_at_due_date_idx`(`pet_id`, `completed_at`, `due_date`),
    INDEX `care_tasks_completed_at_due_date_idx`(`completed_at`, `due_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reminder_log` (
    `id` VARCHAR(191) NOT NULL,
    `care_task_id` VARCHAR(191) NOT NULL,
    `queued_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `delivered_at` DATETIME(3) NULL,
    `read_at` DATETIME(3) NULL,
    `status` ENUM('QUEUED', 'DELIVERED') NOT NULL DEFAULT 'QUEUED',

    UNIQUE INDEX `reminder_log_care_task_id_key`(`care_task_id`),
    INDEX `reminder_log_status_queued_at_idx`(`status`, `queued_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `api_cache` (
    `key` VARCHAR(191) NOT NULL,
    `data` JSON NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `fetched_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rate_buckets` (
    `key` VARCHAR(191) NOT NULL,
    `next_allowed_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `pets` ADD CONSTRAINT `pets_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pets` ADD CONSTRAINT `pets_breed_id_fkey` FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `care_tasks` ADD CONSTRAINT `care_tasks_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reminder_log` ADD CONSTRAINT `reminder_log_care_task_id_fkey` FOREIGN KEY (`care_task_id`) REFERENCES `care_tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

