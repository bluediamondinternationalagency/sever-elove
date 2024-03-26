/*
  Warnings:

  - The primary key for the `match_requests` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `requestee_id` on the `match_requests` table. All the data in the column will be lost.
  - You are about to drop the column `requester_id` on the `match_requests` table. All the data in the column will be lost.
  - Added the required column `recipient_id` to the `match_requests` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sender_id` to the `match_requests` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_requestee_id_fkey";

-- DropForeignKey
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_requester_id_fkey";

-- AlterTable
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_pkey",
DROP COLUMN "requestee_id",
DROP COLUMN "requester_id",
ADD COLUMN     "recipient_id" VARCHAR NOT NULL,
ADD COLUMN     "sender_id" VARCHAR NOT NULL,
ADD CONSTRAINT "match_requests_pkey" PRIMARY KEY ("recipient_id", "sender_id");

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
