/*
  Warnings:

  - Added the required column `teacherName` to the `ChildRecord` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ChildRecord" ADD COLUMN     "teacherName" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "ChildRecord_teacherName_idx" ON "ChildRecord"("teacherName");
