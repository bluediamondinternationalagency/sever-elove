/*
  Warnings:

  - You are about to drop the `Crush` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Crush" DROP CONSTRAINT "Crush_crushId_fkey";

-- DropTable
DROP TABLE "Crush";

-- CreateTable
CREATE TABLE "crushes" (
    "id" VARCHAR NOT NULL,
    "userId" TEXT NOT NULL,
    "crushId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crushes_pkey" PRIMARY KEY ("userId","crushId")
);

-- CreateIndex
CREATE UNIQUE INDEX "crushes_id_key" ON "crushes"("id");

-- AddForeignKey
ALTER TABLE "crushes" ADD CONSTRAINT "crushes_crushId_fkey" FOREIGN KEY ("crushId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
