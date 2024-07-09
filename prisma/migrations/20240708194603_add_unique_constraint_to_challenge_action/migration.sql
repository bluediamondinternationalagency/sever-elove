/*
  Warnings:

  - A unique constraint covering the columns `[action]` on the table `challenges` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "challenges_action_key" ON "challenges"("action");
