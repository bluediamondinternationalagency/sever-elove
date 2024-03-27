/*
  Warnings:

  - The values [christian,catholic,muslim] on the enum `Religion` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Religion_new" AS ENUM ('christianity', 'islam', 'atheist', 'agnostic', 'others', 'prefer_not_to_say');
ALTER TABLE "profiles" ALTER COLUMN "religion" TYPE "Religion_new" USING ("religion"::text::"Religion_new");
ALTER TYPE "Religion" RENAME TO "Religion_old";
ALTER TYPE "Religion_new" RENAME TO "Religion";
DROP TYPE "Religion_old";
COMMIT;
