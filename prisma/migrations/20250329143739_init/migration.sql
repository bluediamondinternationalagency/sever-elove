-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "Plan" AS ENUM ('free', 'premium');

-- CreateEnum
CREATE TYPE "MatchInitiationMode" AS ENUM ('rose', 'heart');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('user', 'admin', 'moderator', 'superadmin');

-- CreateEnum
CREATE TYPE "QuestionState" AS ENUM ('submitted', 'in_review', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "ChallengeType" AS ENUM ('daily_challenge', 'weekly_challenge', 'leaderboard_challenge', 'special_challenge');

-- CreateTable
CREATE TABLE "admins" (
    "id" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "password" VARCHAR NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'admin',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "phone_number" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "gender" "Gender" NOT NULL,
    "pin" TEXT,
    "profile_visibility" INTEGER NOT NULL DEFAULT 10,
    "plan" "Plan" NOT NULL DEFAULT 'free',
    "password" VARCHAR,
    "phone_number_verified" BOOLEAN NOT NULL DEFAULT false,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_recommendation_filters" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "age_range" VARCHAR,
    "height_range" VARCHAR,
    "weight_range" VARCHAR,
    "marital_status" VARCHAR,
    "num_children" INTEGER,
    "state_of_origin" VARCHAR,
    "personality_traits" VARCHAR[],
    "hair_color" VARCHAR,
    "eye_color" VARCHAR,
    "genotype" VARCHAR,
    "body_type" VARCHAR,
    "skin_tone" VARCHAR,
    "must_speak" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_recommendation_filters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_basic_details" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "completion" INTEGER NOT NULL DEFAULT 0,
    "profession" VARCHAR,
    "dob" TIMESTAMP(3),
    "state" VARCHAR,
    "country" VARCHAR DEFAULT 'Nigeria',
    "longitude" DOUBLE PRECISION,
    "latitude" DOUBLE PRECISION,
    "preferred_age_range" VARCHAR,
    "preferred_location_radius" INTEGER,
    "uploads" VARCHAR[] DEFAULT ARRAY[]::VARCHAR[],
    "profile_image" VARCHAR,
    "profile_audio" VARCHAR,
    "prospect" TEXT,
    "religion" TEXT,
    "take_on_religion" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_basic_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_advanced_details" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "completion" INTEGER NOT NULL DEFAULT 0,
    "personal_charateristics" TEXT[],
    "height" DOUBLE PRECISION,
    "weight" DOUBLE PRECISION,
    "hair_color" TEXT,
    "eye_color" TEXT,
    "body_type" TEXT,
    "genotype" TEXT,
    "blood_group" TEXT,
    "skin_tone" TEXT,
    "country_of_origin" TEXT,
    "state_of_origin" TEXT,
    "local_gov_area" TEXT,
    "languages_spoken" TEXT[],
    "marital_status" TEXT,
    "num_children" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_advanced_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_point_categories" (
    "id" VARCHAR NOT NULL,
    "title" VARCHAR NOT NULL,
    "description" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "material_point_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_material_points" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "breakdown" JSONB[] DEFAULT ARRAY[]::JSONB[],
    "total" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_material_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_gestures" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "breakdown" JSONB NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "last_replenish_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_gestures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crushes" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "crush_id" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "crushes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" VARCHAR NOT NULL,
    "initiator_id" VARCHAR,
    "match_id" VARCHAR,
    "mode_of_initiation" "MatchInitiationMode" NOT NULL DEFAULT 'heart',
    "dissolved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3)
);

-- CreateTable
CREATE TABLE "match_requests" (
    "id" VARCHAR NOT NULL,
    "recipient_id" VARCHAR,
    "sender_id" VARCHAR,
    "rejected" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "match_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" VARCHAR NOT NULL,
    "recipient_id" VARCHAR NOT NULL,
    "title" VARCHAR NOT NULL,
    "body" TEXT,
    "data" JSONB,
    "viewed" BOOLEAN NOT NULL DEFAULT false,
    "type" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gesture_purchases" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR,
    "gesture" VARCHAR NOT NULL,
    "amount" INTEGER NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "gesture_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" VARCHAR NOT NULL,
    "content" TEXT NOT NULL,
    "state" "QuestionState" NOT NULL DEFAULT 'submitted',
    "postedByAdmin" BOOLEAN NOT NULL DEFAULT false,
    "reviewer_id" TEXT,
    "author_id" VARCHAR NOT NULL,
    "user_id" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "answers" (
    "id" VARCHAR NOT NULL,
    "content" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenges" (
    "id" VARCHAR NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "action" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "type" "ChallengeType" NOT NULL,
    "ends_by" TIMESTAMP(3) NOT NULL,
    "image" TEXT,
    "is_duo_challenge" BOOLEAN NOT NULL DEFAULT false,
    "min_material_points" INTEGER,
    "required_action_count" INTEGER,
    "frequency" TEXT,
    "material_point_category_id" TEXT,
    "reward" TEXT,
    "reward_material_points" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_challenges" (
    "id" VARCHAR NOT NULL,
    "user_id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "action_count" INTEGER DEFAULT 0,
    "completed" BOOLEAN DEFAULT false,
    "claimed" BOOLEAN DEFAULT false,
    "pair" BOOLEAN DEFAULT false,
    "votes" INTEGER DEFAULT 0,
    "partnerId" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenge_partnership_requests" (
    "id" VARCHAR NOT NULL,
    "sender_id" VARCHAR NOT NULL,
    "recipient_id" VARCHAR NOT NULL,
    "challenge_id" VARCHAR NOT NULL,
    "rejected" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "challenge_partnership_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_blockedUsers" (
    "A" VARCHAR NOT NULL,
    "B" VARCHAR NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "admins_email_key" ON "admins"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "user_recommendation_filters_user_id_key" ON "user_recommendation_filters"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_basic_details_user_id_key" ON "user_basic_details"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_advanced_details_user_id_key" ON "user_advanced_details"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "material_point_categories_title_key" ON "material_point_categories"("title");

-- CreateIndex
CREATE UNIQUE INDEX "user_material_points_user_id_key" ON "user_material_points"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_gestures_user_id_key" ON "user_gestures"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "crushes_user_id_crush_id_key" ON "crushes"("user_id", "crush_id");

-- CreateIndex
CREATE UNIQUE INDEX "matches_id_key" ON "matches"("id");

-- CreateIndex
CREATE UNIQUE INDEX "matches_initiator_id_match_id_key" ON "matches"("initiator_id", "match_id");

-- CreateIndex
CREATE UNIQUE INDEX "match_requests_recipient_id_sender_id_key" ON "match_requests"("recipient_id", "sender_id");

-- CreateIndex
CREATE UNIQUE INDEX "challenges_action_key" ON "challenges"("action");

-- CreateIndex
CREATE UNIQUE INDEX "user_challenges_user_id_challenge_id_key" ON "user_challenges"("user_id", "challenge_id");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_partnership_requests_sender_id_recipient_id_chall_key" ON "challenge_partnership_requests"("sender_id", "recipient_id", "challenge_id");

-- CreateIndex
CREATE UNIQUE INDEX "_blockedUsers_AB_unique" ON "_blockedUsers"("A", "B");

-- CreateIndex
CREATE INDEX "_blockedUsers_B_index" ON "_blockedUsers"("B");

-- AddForeignKey
ALTER TABLE "user_recommendation_filters" ADD CONSTRAINT "user_recommendation_filters_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_basic_details" ADD CONSTRAINT "user_basic_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_advanced_details" ADD CONSTRAINT "user_advanced_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_material_points" ADD CONSTRAINT "user_material_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_gestures" ADD CONSTRAINT "user_gestures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crushes" ADD CONSTRAINT "crushes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crushes" ADD CONSTRAINT "crushes_crush_id_fkey" FOREIGN KEY ("crush_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_initiator_id_fkey" FOREIGN KEY ("initiator_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gesture_purchases" ADD CONSTRAINT "gesture_purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_material_point_category_id_fkey" FOREIGN KEY ("material_point_category_id") REFERENCES "material_point_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_blockedUsers" ADD CONSTRAINT "_blockedUsers_A_fkey" FOREIGN KEY ("A") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_blockedUsers" ADD CONSTRAINT "_blockedUsers_B_fkey" FOREIGN KEY ("B") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
