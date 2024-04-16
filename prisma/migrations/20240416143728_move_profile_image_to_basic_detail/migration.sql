/*
  Warnings:

  - You are about to drop the column `profile_image` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_basic_details" ADD COLUMN     "profile_image" VARCHAR;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "profile_image";
