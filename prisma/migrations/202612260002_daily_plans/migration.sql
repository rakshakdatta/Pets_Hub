-- AlterTable
ALTER TABLE `pets` ADD COLUMN `custom_breed` VARCHAR(160) NULL,
    ADD COLUMN `diet_plan` JSON NULL;

-- AlterTable
ALTER TABLE `care_tasks` ADD COLUMN `due_time` VARCHAR(5) NULL,
    ADD COLUMN `plan_key` VARCHAR(100) NULL;

-- CreateIndex
CREATE INDEX `care_tasks_pet_id_plan_key_completed_at_idx` ON `care_tasks`(`pet_id`, `plan_key`, `completed_at`);

