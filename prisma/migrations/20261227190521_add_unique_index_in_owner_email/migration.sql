/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `Owners` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Owners_email_key" ON "Owners"("email");
