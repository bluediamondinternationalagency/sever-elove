-- CreateEnum
CREATE TYPE "ReportEntityType" AS ENUM ('chat', 'question', 'answer', 'profile');

-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('harassment', 'inappropriate_content', 'spam', 'fake_profile', 'scam', 'other');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');

-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reporterId" TEXT NOT NULL,
    "reportedId" TEXT NOT NULL,
    "entityType" "ReportEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "reason" "ReportReason" NOT NULL,
    "description" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'pending',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "resolvedById" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reports_reporterId_idx" ON "reports"("reporterId");

-- CreateIndex
CREATE INDEX "reports_reportedId_idx" ON "reports"("reportedId");

-- CreateIndex
CREATE INDEX "reports_entityType_entityId_idx" ON "reports"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "reports_status_idx" ON "reports"("status");

-- CreateIndex
CREATE INDEX "reports_createdAt_idx" ON "reports"("createdAt");

-- CreateIndex
CREATE INDEX "reports_resolvedAt_idx" ON "reports"("resolvedAt");

-- CreateIndex
CREATE INDEX "reports_resolvedById_idx" ON "reports"("resolvedById");

-- CreateIndex
CREATE INDEX "challenges_active_idx" ON "challenges"("active");

-- CreateIndex
CREATE INDEX "challenges_type_idx" ON "challenges"("type");

-- CreateIndex
CREATE INDEX "challenges_ends_by_idx" ON "challenges"("ends_by");

-- CreateIndex
CREATE INDEX "questions_state_idx" ON "questions"("state");

-- CreateIndex
CREATE INDEX "questions_author_id_idx" ON "questions"("author_id");

-- CreateIndex
CREATE INDEX "user_advanced_details_state_of_origin_idx" ON "user_advanced_details"("state_of_origin");

-- CreateIndex
CREATE INDEX "user_advanced_details_marital_status_idx" ON "user_advanced_details"("marital_status");

-- CreateIndex
CREATE INDEX "user_basic_details_profession_idx" ON "user_basic_details"("profession");

-- CreateIndex
CREATE INDEX "user_basic_details_state_idx" ON "user_basic_details"("state");

-- CreateIndex
CREATE INDEX "user_basic_details_country_idx" ON "user_basic_details"("country");

-- CreateIndex
CREATE INDEX "user_challenges_completed_idx" ON "user_challenges"("completed");

-- CreateIndex
CREATE INDEX "user_challenges_claimed_idx" ON "user_challenges"("claimed");

-- CreateIndex
CREATE INDEX "user_challenges_votes_idx" ON "user_challenges"("votes");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_phone_number_idx" ON "users"("phone_number");

-- CreateIndex
CREATE INDEX "users_deleted_idx" ON "users"("deleted");

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reportedId_fkey" FOREIGN KEY ("reportedId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;
