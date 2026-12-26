-- AlterTable
ALTER TABLE "Admins" ADD COLUMN     "authEnable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "authEnableAt" TIMESTAMP(3),
ADD COLUMN     "authSecret" TEXT;
