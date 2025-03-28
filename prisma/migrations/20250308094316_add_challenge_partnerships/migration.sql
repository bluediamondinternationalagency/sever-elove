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

-- CreateIndex
CREATE UNIQUE INDEX "challenge_partnership_requests_sender_id_recipient_id_chall_key" ON "challenge_partnership_requests"("sender_id", "recipient_id", "challenge_id");

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_partnership_requests" ADD CONSTRAINT "challenge_partnership_requests_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;
