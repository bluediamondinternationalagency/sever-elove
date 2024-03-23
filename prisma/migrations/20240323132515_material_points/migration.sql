/*
  Warnings:

  - You are about to drop the column `total` on the `material_points` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `material_points` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `material_points` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `material_points` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "material_points" DROP CONSTRAINT "material_points_user_id_fkey";

-- DropIndex
DROP INDEX "material_points_user_id_key";

-- AlterTable
ALTER TABLE "material_points" DROP COLUMN "total",
DROP COLUMN "user_id",
ADD COLUMN     "description" VARCHAR,
ADD COLUMN     "name" VARCHAR NOT NULL;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "materialPointId" VARCHAR;

-- CreateTable
CREATE TABLE "user_material_points" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "user_material_points_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_material_points_user_id_key" ON "user_material_points"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "material_points_name_key" ON "material_points"("name");

-- AddForeignKey
ALTER TABLE "user_material_points" ADD CONSTRAINT "user_material_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
