/*
  Warnings:

  - You are about to drop the column `read` on the `File` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "File" DROP COLUMN "read",
ADD COLUMN     "ready" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "name" SET DEFAULT 'unknown',
ALTER COLUMN "contentType" SET DEFAULT 'application/octet-stream';
