/*
  Warnings:

  - You are about to drop the column `approved_by` on the `feed_posts` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "feed_posts" DROP CONSTRAINT "feed_posts_approved_by_fkey";

-- AlterTable
ALTER TABLE "feed_posts" DROP COLUMN "approved_by",
ADD COLUMN     "reviewer_id" TEXT;

-- AddForeignKey
ALTER TABLE "feed_posts" ADD CONSTRAINT "feed_posts_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;
