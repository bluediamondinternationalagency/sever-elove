-- AlterTable
ALTER TABLE "challenges" ALTER COLUMN "required_action_count" DROP NOT NULL;

-- AlterTable
ALTER TABLE "user_challenges" ADD COLUMN     "updated_at" TIMESTAMP(3),
ADD COLUMN     "votes" INTEGER DEFAULT 0;
