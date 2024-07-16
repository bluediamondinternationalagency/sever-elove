-- AlterTable
ALTER TABLE "challenges" RENAME COLUMN "materialPointCategoryId" TO "material_point_category_id";

-- AlterTable
ALTER TABLE "challenges" RENAME COLUMN "endsBy" TO "ends_by";

-- AlterTable
ALTER TABLE "challenges" RENAME COLUMN "requiredActionCount" TO "required_action_count";

-- AlterTable
ALTER TABLE "user_challenges" RENAME COLUMN "challengeId" TO "challenge_id";

-- AlterTable
ALTER TABLE "user_challenges" RENAME COLUMN "userId" TO "user_id";

-- AlterTable
ALTER TABLE "user_challenges" RENAME COLUMN "actionCount" TO "action_count";

-- AlterTable
ALTER TABLE "user_challenges" RENAME COLUMN "createdAt" TO "created_at";

-- AlterTable
ALTER TABLE "challenges" RENAME CONSTRAINT "challenges_materialPointCategoryId_fkey" TO "challenges_material_point_category_id_fkey";

-- AlterTable
ALTER TABLE "user_challenges" RENAME CONSTRAINT "user_challenges_challengeId_fkey" TO "user_challenges_challenge_id_fkey";

-- AlterTable
ALTER TABLE "user_challenges" RENAME CONSTRAINT "user_challenges_userId_fkey" TO "user_challenges_user_id_fkey";

-- AlterIndex
ALTER INDEX "user_challenges_userId_challengeId_key" RENAME TO "user_challenges_user_id_challenge_id_key";
