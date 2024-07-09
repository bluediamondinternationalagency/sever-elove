/*
  Warnings:

  - Added the required column `endsBy` to the `challenges` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "challenges" ADD COLUMN     "endsBy" TIMESTAMP(3) NOT NULL;
