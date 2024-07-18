-- AlterTable
ALTER TABLE "challenges" ALTER COLUMN "required_action_count" DROP DEFAULT;

-- AlterTable
ALTER TABLE "user_challenges" ALTER COLUMN "action_count" DROP NOT NULL,
ALTER COLUMN "completed" DROP NOT NULL,
ALTER COLUMN "claimed" DROP NOT NULL;
