-- AlterTable
ALTER TABLE "KanaItem" ADD COLUMN     "details" JSONB;

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "guide" JSONB;

-- AlterTable
ALTER TABLE "VocabularyItem" ADD COLUMN     "note" TEXT;
