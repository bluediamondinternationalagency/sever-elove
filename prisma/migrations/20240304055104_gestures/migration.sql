-- CreateEnum
CREATE TYPE "GestureType" AS ENUM ('ROSE', 'RUBY', 'HEART');

-- CreateTable
CREATE TABLE "gestures" (
    "id" VARCHAR NOT NULL,
    "sender_id" VARCHAR,
    "recipient_id" VARCHAR,
    "type" "GestureType" NOT NULL,

    CONSTRAINT "gestures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "gestures_sender_id_key" ON "gestures"("sender_id");

-- CreateIndex
CREATE UNIQUE INDEX "gestures_recipient_id_key" ON "gestures"("recipient_id");

-- AddForeignKey
ALTER TABLE "gestures" ADD CONSTRAINT "gestures_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gestures" ADD CONSTRAINT "gestures_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
