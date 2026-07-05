-- DropIndex
DROP INDEX "ChildRecord_teacherName_idx";

-- AlterTable
ALTER TABLE "ChildRecord" DROP COLUMN "teacherName",
ADD COLUMN     "teacherId" TEXT NOT NULL;

-- DropTable
DROP TABLE "AppSettings";

-- CreateTable
CREATE TABLE "Teacher" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Teacher_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Teacher_username_key" ON "Teacher"("username");

-- CreateIndex
CREATE INDEX "ChildRecord_teacherId_idx" ON "ChildRecord"("teacherId");

-- AddForeignKey
ALTER TABLE "ChildRecord" ADD CONSTRAINT "ChildRecord_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE CASCADE ON UPDATE CASCADE;

