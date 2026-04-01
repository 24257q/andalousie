-- AlterTable
ALTER TABLE `perfume` ADD COLUMN `descriptionAr` TEXT NULL,
    ADD COLUMN `descriptionFr` TEXT NULL;

-- CreateTable
CREATE TABLE `SiteSettings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `rentMonthly` INTEGER NOT NULL DEFAULT 75000,
    `electricityMonthly` INTEGER NOT NULL DEFAULT 7500,
    `whatsappPhone` VARCHAR(191) NULL DEFAULT '+22200000000',
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
