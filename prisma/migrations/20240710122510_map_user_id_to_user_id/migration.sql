/*
  Warnings:

  - You are about to drop the column `userId` on the `feed_posts` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "feed_posts" DROP CONSTRAINT "feed_posts_userId_fkey";

-- AlterTable
ALTER TABLE "feed_posts" DROP COLUMN "userId",
ADD COLUMN     "user_id" VARCHAR;

-- AddForeignKey
ALTER TABLE "feed_posts" ADD CONSTRAINT "feed_posts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
