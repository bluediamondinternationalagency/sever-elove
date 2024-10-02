-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ChallengeType" ADD VALUE 'weekly_challenge';
ALTER TYPE "ChallengeType" ADD VALUE 'special_challenge';

-- AlterTable
ALTER TABLE "challenges" ADD COLUMN     "description" TEXT,
ADD COLUMN     "frequency" TEXT,
ADD COLUMN     "is_duo_challenge" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "min_material_points" INTEGER,
ADD COLUMN     "reward_material_points" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "user_challenges" ADD COLUMN     "pair" BOOLEAN DEFAULT false,
ADD COLUMN     "partnerId" TEXT;

-- CreateTable
CREATE TABLE "_blockedUsers" (
    "A" VARCHAR NOT NULL,
    "B" VARCHAR NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_blockedUsers_AB_unique" ON "_blockedUsers"("A", "B");

-- CreateIndex
CREATE INDEX "_blockedUsers_B_index" ON "_blockedUsers"("B");

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_blockedUsers" ADD CONSTRAINT "_blockedUsers_A_fkey" FOREIGN KEY ("A") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_blockedUsers" ADD CONSTRAINT "_blockedUsers_B_fkey" FOREIGN KEY ("B") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
