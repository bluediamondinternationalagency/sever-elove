/*
  Warnings:

  - You are about to drop the `Matches` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "Matches";

-- CreateTable
CREATE TABLE "matches" (
    "id" VARCHAR NOT NULL,
    "initiator_id" VARCHAR NOT NULL,
    "match_id" VARCHAR NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_initiator_id_fkey" FOREIGN KEY ("initiator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
