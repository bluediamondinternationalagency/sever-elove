/*
  Warnings:

  - You are about to drop the column `age` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `num_kids` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `speaks_language` on the `user_advanced_details` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_advanced_details" DROP COLUMN "age",
DROP COLUMN "nationality",
DROP COLUMN "num_kids",
DROP COLUMN "speaks_language",
ADD COLUMN     "country_of_origin" TEXT,
ADD COLUMN     "languages_spoken" TEXT[],
ADD COLUMN     "num_children" INTEGER;
