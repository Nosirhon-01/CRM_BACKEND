/*
  Warnings:

  - You are about to drop the column `status` on the `Room` table. All the data in the column will be lost.
  - Changed the type of `week_day` on the `Group` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('male', 'female');

-- AlterEnum
ALTER TYPE "GroupStatus" ADD VALUE 'unactivated';

-- DropIndex
DROP INDEX "StudentGroup_student_id_group_id_key";

-- AlterTable
ALTER TABLE "Group" DROP COLUMN "week_day",
ADD COLUMN     "week_day" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "lesson_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Room" DROP COLUMN "status";

-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "coin" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "gender" "Gender" DEFAULT 'male';

-- CreateTable
CREATE TABLE "Video" (
    "id" SERIAL NOT NULL,
    "lesson_id" INTEGER NOT NULL,
    "group_id" INTEGER NOT NULL,
    "videoName" TEXT NOT NULL,
    "lessonName" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Tayyor',
    "size" BIGINT,
    "videoUrl" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Video_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
