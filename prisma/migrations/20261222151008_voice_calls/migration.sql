-- CreateTable
CREATE TABLE "VoiceCall" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "callId" TEXT,
    "level" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "VoiceCall_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VoiceCall_userId_startedAt_idx" ON "VoiceCall"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "VoiceCall_startedAt_idx" ON "VoiceCall"("startedAt");

-- CreateIndex
CREATE INDEX "VoiceCall_endedAt_endsAt_idx" ON "VoiceCall"("endedAt", "endsAt");

-- AddForeignKey
ALTER TABLE "VoiceCall" ADD CONSTRAINT "VoiceCall_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
