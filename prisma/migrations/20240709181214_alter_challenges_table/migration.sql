/*
  Warnings:

  - You are about to drop the column `materialPoints` on the `challenges` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "challenges" DROP COLUMN "materialPoints",
ADD COLUMN     "reward" TEXT,
ALTER COLUMN "action" DROP NOT NULL;
