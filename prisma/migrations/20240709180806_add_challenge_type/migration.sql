/*
  Warnings:

  - Added the required column `type` to the `challenges` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ChallengeType" AS ENUM ('daily_challenge', 'leaderboard_challenge');

-- AlterTable
ALTER TABLE "challenges" ADD COLUMN     "type" "ChallengeType" NOT NULL;
