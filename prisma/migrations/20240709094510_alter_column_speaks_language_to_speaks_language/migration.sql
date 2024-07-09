/*
  Warnings:

  - You are about to drop the column `speaksLanguage` on the `user_advanced_details` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_advanced_details" DROP COLUMN "speaksLanguage",
ADD COLUMN     "speaks_language" BOOLEAN;
