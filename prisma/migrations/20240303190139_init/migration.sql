-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE');

-- CreateTable
CREATE TABLE "users" (
    "id" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "phone_num" VARCHAR NOT NULL,
    "pin" VARCHAR,
    "dob" TIMESTAMP(3),
    "preferred_age_range" VARCHAR,
    "gender" "Gender",
    "password" VARCHAR,
    "uploads" VARCHAR[],

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_points" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "material_points_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_num_key" ON "users"("phone_num");

-- CreateIndex
CREATE UNIQUE INDEX "material_points_user_id_key" ON "material_points"("user_id");

-- AddForeignKey
ALTER TABLE "material_points" ADD CONSTRAINT "material_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
