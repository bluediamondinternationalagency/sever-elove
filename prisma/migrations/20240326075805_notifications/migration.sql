/*
  Warnings:

  - You are about to drop the `gestures` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('sent_gesture', 'received_gesture', 'match_request_accepted', 'match');

-- DropForeignKey
ALTER TABLE "gestures" DROP CONSTRAINT "gestures_recipient_id_fkey";

-- DropForeignKey
ALTER TABLE "gestures" DROP CONSTRAINT "gestures_sender_id_fkey";

-- AlterTable
ALTER TABLE "user_gestures" ALTER COLUMN "breakdown" DROP DEFAULT;

-- DropTable
DROP TABLE "gestures";

-- CreateTable
CREATE TABLE "notifications" (
    "id" VARCHAR NOT NULL,
    "sender_id" VARCHAR,
    "recipient_id" VARCHAR NOT NULL,
    "message" VARCHAR,
    "type" "NotificationType",

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
