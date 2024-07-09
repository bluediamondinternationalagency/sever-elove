/*
  Warnings:

  - You are about to drop the column `points` on the `challenges` table. All the data in the column will be lost.
  - Added the required column `materialPoints` to the `challenges` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "challenges" DROP COLUMN "points",
ADD COLUMN     "materialPointId" TEXT,
ADD COLUMN     "materialPoints" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_materialPointId_fkey" FOREIGN KEY ("materialPointId") REFERENCES "material_points"("id") ON DELETE CASCADE ON UPDATE CASCADE;
