-- AlterTable
ALTER TABLE "user_basic_details" RENAME CONSTRAINT "profiles_pkey" TO "user_basic_details_pkey";

-- RenameForeignKey
ALTER TABLE "user_basic_details" RENAME CONSTRAINT "profiles_user_id_fkey" TO "user_basic_details_user_id_fkey";

-- RenameIndex
ALTER INDEX "profiles_user_id_key" RENAME TO "user_basic_details_user_id_key";
