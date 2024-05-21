-- DropForeignKey
ALTER TABLE "crushes" DROP CONSTRAINT "crushes_crushId_fkey";

-- DropForeignKey
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_recipient_id_fkey";

-- DropForeignKey
ALTER TABLE "match_requests" DROP CONSTRAINT "match_requests_sender_id_fkey";

-- DropForeignKey
ALTER TABLE "matches" DROP CONSTRAINT "matches_initiator_id_fkey";

-- DropForeignKey
ALTER TABLE "matches" DROP CONSTRAINT "matches_match_id_fkey";

-- DropForeignKey
ALTER TABLE "user_advanced_details" DROP CONSTRAINT "user_advanced_details_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_basic_details" DROP CONSTRAINT "user_basic_details_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_gestures" DROP CONSTRAINT "user_gestures_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_material_points" DROP CONSTRAINT "user_material_points_user_id_fkey";

-- AddForeignKey
ALTER TABLE "user_basic_details" ADD CONSTRAINT "user_basic_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_advanced_details" ADD CONSTRAINT "user_advanced_details_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_material_points" ADD CONSTRAINT "user_material_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_gestures" ADD CONSTRAINT "user_gestures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crushes" ADD CONSTRAINT "crushes_crushId_fkey" FOREIGN KEY ("crushId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_initiator_id_fkey" FOREIGN KEY ("initiator_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_requests" ADD CONSTRAINT "match_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;
