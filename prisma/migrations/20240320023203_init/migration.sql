-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "Plan" AS ENUM ('free', 'premium');

-- CreateEnum
CREATE TYPE "GestureType" AS ENUM ('rose', 'wave', 'ruby', 'heart');

-- CreateEnum
CREATE TYPE "Prospect" AS ENUM ('marriage', 'committed_relationship', 'date', 'unsure');

-- CreateEnum
CREATE TYPE "TakeOnReligion" AS ENUM ('very_important', 'dont_mind', 'unsure');

-- CreateEnum
CREATE TYPE "Religion" AS ENUM ('christian', 'catholic', 'muslim', 'atheist', 'others', 'prefer_not_to_say');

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

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_details" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "profession" TEXT,
    "dob" TIMESTAMP(3),
    "location" INTEGER,
    "preferred_age_range" VARCHAR,
    "preferred_location_radius" INTEGER,
    "visible_age_range" VARCHAR,
    "visible_location_radius" INTEGER,
    "uploads" VARCHAR[] DEFAULT ARRAY[]::VARCHAR[],
    "profile_audio" VARCHAR,
    "prospect" "Prospect",
    "religion" "Religion",
    "take_on_religion" "TakeOnReligion",

    CONSTRAINT "user_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_points" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "material_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gestures" (
    "id" VARCHAR NOT NULL,
    "sender_id" VARCHAR,
    "recipient_id" VARCHAR,
    "type" "GestureType" NOT NULL,

    CONSTRAINT "gestures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "user_details_user_id_key" ON "user_details"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "material_points_user_id_key" ON "material_points"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gestures_sender_id_key" ON "gestures"("sender_id");

-- CreateIndex
CREATE UNIQUE INDEX "gestures_recipient_id_key" ON "gestures"("recipient_id");

-- AddForeignKey
ALTER TABLE "user_details" ADD CONSTRAINT "user_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_points" ADD CONSTRAINT "material_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gestures" ADD CONSTRAINT "gestures_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gestures" ADD CONSTRAINT "gestures_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
