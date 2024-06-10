-- CreateEnum
CREATE TYPE "MatchInitiationMode" AS ENUM ('rose', 'heart');

-- AlterTable
ALTER TABLE "matches" ADD COLUMN     "mode_of_initiation" "MatchInitiationMode" NOT NULL DEFAULT 'heart';
