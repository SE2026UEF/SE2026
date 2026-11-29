-- CreateTable
CREATE TABLE `donation_seasons` (
    `playerTag` VARCHAR(15) NOT NULL,
    `season` VARCHAR(7) NOT NULL,
    `seasonStart` DATETIME(3) NOT NULL,
    `seasonEnd` DATETIME(3) NOT NULL,
    `donated` INTEGER NOT NULL,
    `received` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`playerTag`, `season`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `donation_seasons` ADD CONSTRAINT `donation_seasons_playerTag_fkey` FOREIGN KEY (`playerTag`) REFERENCES `players`(`tag`) ON DELETE CASCADE ON UPDATE CASCADE;
