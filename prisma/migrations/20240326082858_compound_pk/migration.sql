/*
  Warnings:

  - The primary key for the `match_requests` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `matches` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[id]` on the table `match_requests` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id]` on the table `matches` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_pkey",
ADD CONSTRAINT "match_requests_pkey" PRIMARY KEY ("requestee_id", "requester_id");

-- AlterTable
ALTER TABLE "matches" DROP CONSTRAINT "matches_pkey",
ADD CONSTRAINT "matches_pkey" PRIMARY KEY ("initiator_id", "match_id");

-- DropEnum
DROP TYPE "GestureType";

-- CreateIndex
CREATE UNIQUE INDEX "match_requests_id_key" ON "match_requests"("id");

-- CreateIndex
CREATE UNIQUE INDEX "matches_id_key" ON "matches"("id");
