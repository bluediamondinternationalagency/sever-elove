/*
  Warnings:

  - You are about to drop the column `sender_id` on the `notifications` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "sender_id",
ADD COLUMN     "data" JSONB;
