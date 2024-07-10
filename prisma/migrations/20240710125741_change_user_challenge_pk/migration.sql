/*
  Warnings:

  - The primary key for the `user_challenges` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "user_challenges" DROP CONSTRAINT "user_challenges_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE VARCHAR,
ADD CONSTRAINT "user_challenges_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "user_challenges_id_seq";
