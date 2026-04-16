-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ATHLETE', 'ADMIN');

-- CreateEnum
CREATE TYPE "ScheduleSource" AS ENUM ('AI', 'MANUAL');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ATHLETE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AthleteProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sport" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "heightCm" INTEGER NOT NULL,
    "weightKg" INTEGER NOT NULL,
    "goal" TEXT NOT NULL,
    "struggles" TEXT[],
    "schoolStart" TEXT NOT NULL,
    "schoolEnd" TEXT NOT NULL,
    "trainingDays" TEXT[],
    "trainingTime" TEXT,
    "goesToGym" BOOLEAN NOT NULL,
    "workoutDays" TEXT[],
    "hasCompetitions" BOOLEAN NOT NULL,
    "sleepHours" DOUBLE PRECISION NOT NULL,
    "nutritionRating" INTEGER NOT NULL,
    "waterLiters" DOUBLE PRECISION NOT NULL,
    "motivationLevel" INTEGER NOT NULL,
    "improveFirst" TEXT NOT NULL,
    "schoolStress" INTEGER NOT NULL,
    "freeTimeHours" DOUBLE PRECISION NOT NULL,
    "helpAreas" TEXT[],
    "injuryHistory" TEXT,
    "recoveryHabits" TEXT[],
    "confidenceLevel" INTEGER NOT NULL,
    "consistencyLevel" INTEGER NOT NULL,
    "timeManagementStruggles" TEXT[],
    "equipmentAccess" TEXT NOT NULL,
    "sleepQuality" INTEGER NOT NULL,
    "matchFrequency" TEXT NOT NULL,
    "currentRoutineQuality" INTEGER NOT NULL,
    "shortTermGoal" TEXT NOT NULL,
    "longTermGoal" TEXT NOT NULL,
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AthleteProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Goal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "targetValue" DOUBLE PRECISION,
    "currentValue" DOUBLE PRECISION,
    "unit" TEXT,
    "dueDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Goal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyTrackingLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "trainingSummary" TEXT NOT NULL,
    "trainingType" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "intensity" INTEGER NOT NULL,
    "mood" INTEGER NOT NULL,
    "energyLevel" INTEGER NOT NULL,
    "motivationLevel" INTEGER NOT NULL,
    "sleepHours" DOUBLE PRECISION NOT NULL,
    "sleepQuality" INTEGER NOT NULL,
    "waterLiters" DOUBLE PRECISION NOT NULL,
    "mealsSummary" TEXT NOT NULL,
    "recoveryWork" TEXT NOT NULL,
    "notes" TEXT,
    "sorenessLevel" INTEGER NOT NULL,
    "discomfortNotes" TEXT,
    "schoolStress" INTEGER NOT NULL,
    "gamePerformance" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyTrackingLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduleItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "dayOfWeek" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "description" TEXT,
    "source" "ScheduleSource" NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduleItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIRecommendation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "weeklySchedule" JSONB NOT NULL,
    "trainingRecommendations" JSONB NOT NULL,
    "recoverySuggestions" JSONB NOT NULL,
    "nutritionGuidance" JSONB NOT NULL,
    "habitAdvice" JSONB NOT NULL,
    "motivationSupport" JSONB NOT NULL,
    "dailyFocusTasks" JSONB NOT NULL,
    "performanceInsights" JSONB NOT NULL,
    "improvementAreas" JSONB NOT NULL,
    "promptVersion" TEXT NOT NULL DEFAULT 'v1',
    "rawResponse" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AIRecommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgressSummary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weekStart" TIMESTAMP(3) NOT NULL,
    "consistencyScore" INTEGER NOT NULL,
    "avgSleep" DOUBLE PRECISION NOT NULL,
    "avgMood" DOUBLE PRECISION NOT NULL,
    "avgMotivation" DOUBLE PRECISION NOT NULL,
    "avgRecovery" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgressSummary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminContent" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "imageUrl" TEXT,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OnboardingQuestion" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "step" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "options" JSONB,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnboardingQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AthleteProfile_userId_key" ON "AthleteProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DailyTrackingLog_userId_date_key" ON "DailyTrackingLog"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "ProgressSummary_userId_weekStart_key" ON "ProgressSummary"("userId", "weekStart");

-- CreateIndex
CREATE UNIQUE INDEX "AdminContent_key_key" ON "AdminContent"("key");

-- CreateIndex
CREATE UNIQUE INDEX "OnboardingQuestion_slug_key" ON "OnboardingQuestion"("slug");

-- AddForeignKey
ALTER TABLE "AthleteProfile" ADD CONSTRAINT "AthleteProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyTrackingLog" ADD CONSTRAINT "DailyTrackingLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleItem" ADD CONSTRAINT "ScheduleItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIRecommendation" ADD CONSTRAINT "AIRecommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgressSummary" ADD CONSTRAINT "ProgressSummary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
