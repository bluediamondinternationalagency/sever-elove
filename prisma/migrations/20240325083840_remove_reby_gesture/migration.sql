/*
  Warnings:

  - The values [ruby] on the enum `GestureType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "GestureType_new" AS ENUM ('rose', 'wave', 'heart');
ALTER TABLE "gestures" ALTER COLUMN "type" TYPE "GestureType_new" USING ("type"::text::"GestureType_new");
ALTER TYPE "GestureType" RENAME TO "GestureType_old";
ALTER TYPE "GestureType_new" RENAME TO "GestureType";
DROP TYPE "GestureType_old";
COMMIT;
