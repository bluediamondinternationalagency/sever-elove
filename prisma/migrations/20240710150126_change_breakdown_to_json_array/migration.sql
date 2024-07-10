/*
  Warnings:

  - The `breakdown` column on the `user_material_points` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "user_material_points" DROP COLUMN "breakdown",
ADD COLUMN     "breakdown" JSONB[] DEFAULT ARRAY[]::JSONB[];
