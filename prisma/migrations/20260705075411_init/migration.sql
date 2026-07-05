-- CreateTable
CREATE TABLE "ChildRecord" (
    "id" TEXT NOT NULL,
    "childName" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "recordDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "inputPhysicalHealth" TEXT NOT NULL,
    "inputCommunication" TEXT NOT NULL,
    "inputSocialRelations" TEXT NOT NULL,
    "inputNatureExploration" TEXT NOT NULL,
    "inputArtisticExperience" TEXT NOT NULL,
    "textPhysicalHealth" TEXT NOT NULL,
    "textCommunication" TEXT NOT NULL,
    "textSocialRelations" TEXT NOT NULL,
    "textNatureExploration" TEXT NOT NULL,
    "textArtisticExperience" TEXT NOT NULL,
    "textSummary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChildRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ChildRecord_childName_idx" ON "ChildRecord"("childName");

-- CreateIndex
CREATE INDEX "ChildRecord_age_idx" ON "ChildRecord"("age");
