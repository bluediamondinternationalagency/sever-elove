/*
  Warnings:

  - You are about to drop the column `name` on the `material_point_categories` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[title]` on the table `material_point_categories` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `title` to the `material_point_categories` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "material_point_categories_name_key";

-- AlterTable
ALTER TABLE "material_point_categories" DROP COLUMN "name",
ADD COLUMN     "title" VARCHAR NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "material_point_categories_title_key" ON "material_point_categories"("title");
