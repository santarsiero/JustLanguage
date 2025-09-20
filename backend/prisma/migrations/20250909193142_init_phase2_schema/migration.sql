-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "name" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Level" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Ball" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "levelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Ball_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Word" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ballId" TEXT NOT NULL,
    "lang" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "lemma" TEXT,
    "pos" TEXT,
    "metaJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Word_ballId_fkey" FOREIGN KEY ("ballId") REFERENCES "Ball" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserBallStat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "ballId" TEXT NOT NULL,
    "percent" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserBallStat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserBallStat_ballId_fkey" FOREIGN KEY ("ballId") REFERENCES "Ball" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserLevelStat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "avgPoints" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserLevelStat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserLevelStat_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserWordStat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "fcContrib" INTEGER NOT NULL DEFAULT 0,
    "timesSeen" INTEGER NOT NULL DEFAULT 0,
    "timesCorrect" INTEGER NOT NULL DEFAULT 0,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "lastSeenAt" DATETIME,
    "lastResult" TEXT,
    "misspellOverrideCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserWordStat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserWordStat_wordId_fkey" FOREIGN KEY ("wordId") REFERENCES "Word" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MasteredReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "scheduledAt" DATETIME,
    "dueAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MasteredReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MasteredReview_wordId_fkey" FOREIGN KEY ("wordId") REFERENCES "Word" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AnswerEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "misspellOverride" BOOLEAN NOT NULL DEFAULT false,
    "clientAnswerId" TEXT,
    "delta" INTEGER NOT NULL,
    "pointsBefore" INTEGER NOT NULL,
    "pointsAfter" INTEGER NOT NULL,
    "ballPercentBefore" INTEGER NOT NULL,
    "ballPercentAfter" INTEGER NOT NULL,
    "levelAvgBefore" INTEGER NOT NULL,
    "levelAvgAfter" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AnswerEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AnswerEvent_wordId_fkey" FOREIGN KEY ("wordId") REFERENCES "Word" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Level_displayOrder_idx" ON "Level"("displayOrder");

-- CreateIndex
CREATE INDEX "Ball_levelId_idx" ON "Ball"("levelId");

-- CreateIndex
CREATE INDEX "Ball_displayOrder_idx" ON "Ball"("displayOrder");

-- CreateIndex
CREATE INDEX "Word_ballId_idx" ON "Word"("ballId");

-- CreateIndex
CREATE INDEX "Word_lang_idx" ON "Word"("lang");

-- CreateIndex
CREATE INDEX "Word_text_idx" ON "Word"("text");

-- CreateIndex
CREATE INDEX "UserBallStat_userId_idx" ON "UserBallStat"("userId");

-- CreateIndex
CREATE INDEX "UserBallStat_ballId_idx" ON "UserBallStat"("ballId");

-- CreateIndex
CREATE UNIQUE INDEX "UserBallStat_userId_ballId_key" ON "UserBallStat"("userId", "ballId");

-- CreateIndex
CREATE INDEX "UserLevelStat_userId_idx" ON "UserLevelStat"("userId");

-- CreateIndex
CREATE INDEX "UserLevelStat_levelId_idx" ON "UserLevelStat"("levelId");

-- CreateIndex
CREATE UNIQUE INDEX "UserLevelStat_userId_levelId_key" ON "UserLevelStat"("userId", "levelId");

-- CreateIndex
CREATE INDEX "UserWordStat_userId_idx" ON "UserWordStat"("userId");

-- CreateIndex
CREATE INDEX "UserWordStat_wordId_idx" ON "UserWordStat"("wordId");

-- CreateIndex
CREATE UNIQUE INDEX "UserWordStat_userId_wordId_key" ON "UserWordStat"("userId", "wordId");

-- CreateIndex
CREATE INDEX "MasteredReview_userId_status_idx" ON "MasteredReview"("userId", "status");

-- CreateIndex
CREATE INDEX "MasteredReview_dueAt_idx" ON "MasteredReview"("dueAt");

-- CreateIndex
CREATE INDEX "AnswerEvent_userId_createdAt_idx" ON "AnswerEvent"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AnswerEvent_wordId_createdAt_idx" ON "AnswerEvent"("wordId", "createdAt");

-- CreateIndex
CREATE INDEX "AnswerEvent_clientAnswerId_idx" ON "AnswerEvent"("clientAnswerId");
