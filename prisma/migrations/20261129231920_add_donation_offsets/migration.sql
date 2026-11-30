-- AlterTable
ALTER TABLE `donation_seasons` ADD COLUMN `donatedOffset` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `receivedOffset` INTEGER NOT NULL DEFAULT 0;
