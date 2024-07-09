/*
  Warnings:

  - You are about to drop the column `materialPointId` on the `challenges` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "challenges" DROP CONSTRAINT "challenges_materialPointId_fkey";

-- AlterTable
ALTER TABLE "challenges" DROP COLUMN "materialPointId",
ADD COLUMN     "materialPointCategoryId" TEXT;

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_materialPointCategoryId_fkey" FOREIGN KEY ("materialPointCategoryId") REFERENCES "material_point_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
