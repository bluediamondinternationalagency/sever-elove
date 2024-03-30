-- CreateTable
CREATE TABLE "Crush" (
    "id" VARCHAR NOT NULL,
    "userId" TEXT NOT NULL,
    "crushId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Crush_id_key" ON "Crush"("id");

-- AddForeignKey
ALTER TABLE "Crush" ADD CONSTRAINT "Crush_crushId_fkey" FOREIGN KEY ("crushId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
