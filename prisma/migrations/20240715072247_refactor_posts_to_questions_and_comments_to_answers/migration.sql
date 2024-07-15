/*
  Warnings:

  - You are about to drop the `feed_comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `feed_posts` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "QuestionState" AS ENUM ('submitted', 'in_review', 'approved', 'rejected');

-- DropForeignKey
ALTER TABLE "feed_comments" DROP CONSTRAINT "feed_comments_author_id_fkey";

-- DropForeignKey
ALTER TABLE "feed_comments" DROP CONSTRAINT "feed_comments_post_id_fkey";

-- DropForeignKey
ALTER TABLE "feed_posts" DROP CONSTRAINT "feed_posts_reviewer_id_fkey";

-- DropForeignKey
ALTER TABLE "feed_posts" DROP CONSTRAINT "feed_posts_user_id_fkey";

-- DropTable
DROP TABLE "feed_comments";

-- DropTable
DROP TABLE "feed_posts";

-- DropEnum
DROP TYPE "FeedPostState";

-- CreateTable
CREATE TABLE "questions" (
    "id" VARCHAR NOT NULL,
    "content" TEXT NOT NULL,
    "state" "QuestionState" NOT NULL DEFAULT 'submitted',
    "postedByAdmin" BOOLEAN NOT NULL DEFAULT false,
    "reviewer_id" TEXT,
    "author_id" VARCHAR NOT NULL,
    "user_id" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "answers" (
    "id" VARCHAR NOT NULL,
    "content" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "answers_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
