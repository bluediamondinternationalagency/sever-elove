/*
  Warnings:

  - You are about to drop the column `location` on the `profiles` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "location",
ADD COLUMN     "country" VARCHAR DEFAULT 'Nigeria',
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "state" VARCHAR,
ALTER COLUMN "profession" SET DATA TYPE VARCHAR;
