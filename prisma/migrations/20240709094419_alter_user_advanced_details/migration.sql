/*
  Warnings:

  - You are about to drop the column `drinks` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `highest_education_level` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `likes_pets` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `school` on the `user_advanced_details` table. All the data in the column will be lost.
  - You are about to drop the column `smokes` on the `user_advanced_details` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_advanced_details" DROP COLUMN "drinks",
DROP COLUMN "highest_education_level",
DROP COLUMN "likes_pets",
DROP COLUMN "school",
DROP COLUMN "smokes",
ADD COLUMN     "age" INTEGER,
ADD COLUMN     "blood_group" TEXT,
ADD COLUMN     "body_type" TEXT,
ADD COLUMN     "eye_color" TEXT,
ADD COLUMN     "genotype" TEXT,
ADD COLUMN     "hair_color" TEXT,
ADD COLUMN     "height" DOUBLE PRECISION,
ADD COLUMN     "local_gov_area" TEXT,
ADD COLUMN     "marital_status" TEXT,
ADD COLUMN     "nationality" TEXT,
ADD COLUMN     "num_kids" INTEGER,
ADD COLUMN     "personal_charateristics" TEXT[],
ADD COLUMN     "skin_tone" TEXT,
ADD COLUMN     "speaksLanguage" BOOLEAN,
ADD COLUMN     "state_of_origin" TEXT,
ADD COLUMN     "weight" DOUBLE PRECISION;
