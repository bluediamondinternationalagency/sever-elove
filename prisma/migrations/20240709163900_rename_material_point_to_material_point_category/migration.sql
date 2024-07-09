/*
  Warnings:

  - You are about to drop the `material_points` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "challenges" DROP CONSTRAINT "challenges_materialPointId_fkey";

-- DropTable
DROP TABLE "material_points";

-- CreateTable
CREATE TABLE "material_point_categories" (
    "id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "description" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "material_point_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "material_point_categories_name_key" ON "material_point_categories"("name");

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_materialPointId_fkey" FOREIGN KEY ("materialPointId") REFERENCES "material_point_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
