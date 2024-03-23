/*
  Warnings:

  - Added the required column `breakdown` to the `user_material_points` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "user_material_points" ADD COLUMN     "breakdown" JSONB NOT NULL;
