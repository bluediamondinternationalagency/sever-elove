/*
  Warnings:

  - The `prospect` column on the `profiles` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `religion` column on the `profiles` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `take_on_religion` column on the `profiles` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "completion" INTEGER NOT NULL DEFAULT 0,
DROP COLUMN "prospect",
ADD COLUMN     "prospect" TEXT,
DROP COLUMN "religion",
ADD COLUMN     "religion" TEXT,
DROP COLUMN "take_on_religion",
ADD COLUMN     "take_on_religion" TEXT;

ALTER TABLE IF EXISTS "profiles" RENAME TO "user_basic_details";

-- DropEnum
DROP TYPE "Prospect";

-- DropEnum
DROP TYPE "Religion";

-- DropEnum
DROP TYPE "TakeOnReligion";

-- CreateTable
CREATE TABLE "user_advanced_details" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "highest_education_level" TEXT,
    "school" TEXT,
    "drinks" TEXT,
    "smokes" TEXT,
    "likes_pets" TEXT,
    "completion" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_advanced_details_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_advanced_details_user_id_key" ON "user_advanced_details"("user_id");

-- AddForeignKey
ALTER TABLE "user_advanced_details" ADD CONSTRAINT "user_advanced_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
