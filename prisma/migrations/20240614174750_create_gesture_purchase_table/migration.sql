/*
  Warnings:

  - You are about to drop the column `materialPointId` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "notifications" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "materialPointId";

-- CreateTable
CREATE TABLE "gesture_purchases" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "gesture" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gesture_purchases_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "gesture_purchases" ADD CONSTRAINT "gesture_purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
