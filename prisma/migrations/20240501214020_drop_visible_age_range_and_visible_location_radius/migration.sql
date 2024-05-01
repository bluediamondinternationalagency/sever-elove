/*
  Warnings:

  - You are about to drop the column `visible_age_range` on the `user_basic_details` table. All the data in the column will be lost.
  - You are about to drop the column `visible_location_radius` on the `user_basic_details` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_basic_details" DROP COLUMN "visible_age_range",
DROP COLUMN "visible_location_radius";
