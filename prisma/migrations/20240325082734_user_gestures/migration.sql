/*
  Warnings:

  - Added the required column `updated_at` to the `user_material_points` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "user_material_points" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "user_gestures" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "breakdown" JSONB NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_gestures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_gestures_user_id_key" ON "user_gestures"("user_id");

-- AddForeignKey
ALTER TABLE "user_gestures" ADD CONSTRAINT "user_gestures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
