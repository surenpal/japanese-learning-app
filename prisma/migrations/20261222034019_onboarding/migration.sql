-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dailyMinutes" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "goal" TEXT,
ADD COLUMN     "onboardedAt" TIMESTAMP(3),
ADD COLUMN     "startLevel" "JLPTLevel";
