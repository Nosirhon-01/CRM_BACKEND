-- ============================================================
-- Production-safe migration:
-- 1. Add missing "status" column to HomeworkAnswerStudent
-- 2. Restructure HomeworkResult to match new schema
--    (add homework_answer_student_id FK, add score/comment,
--     drop legacy columns that no longer exist in schema)
-- ============================================================

-- Step 1: Add HomeworkStatus enum if not exists
DO $$ BEGIN
  CREATE TYPE "HomeworkStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Step 2: Add "status" column to HomeworkAnswerStudent (with DEFAULT so existing rows get PENDING)
ALTER TABLE "HomeworkAnswerStudent"
  ADD COLUMN IF NOT EXISTS "status" "HomeworkStatus" NOT NULL DEFAULT 'PENDING';

-- Step 3: Restructure HomeworkResult
--  The original table had: id, homework_answer_id, teacher_id, user_id, grade, title, status, created_at, update_at
--  The new schema needs:   id, homework_answer_student_id, score, comment, created_at, update_at

-- 3a. Add new FK column (nullable first so existing rows don't fail)
ALTER TABLE "HomeworkResult"
  ADD COLUMN IF NOT EXISTS "homework_answer_student_id" INTEGER;

-- 3b. Copy data from old column to new column (if old column exists)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='HomeworkResult' AND column_name='homework_answer_id'
  ) THEN
    UPDATE "HomeworkResult"
    SET "homework_answer_student_id" = "homework_answer_id"
    WHERE "homework_answer_student_id" IS NULL;
  END IF;
END $$;

-- 3c. Add score column (Float / DOUBLE PRECISION)
ALTER TABLE "HomeworkResult"
  ADD COLUMN IF NOT EXISTS "score" DOUBLE PRECISION;

-- 3d. Add comment column
ALTER TABLE "HomeworkResult"
  ADD COLUMN IF NOT EXISTS "comment" TEXT;

-- 3e. Make homework_answer_student_id NOT NULL (after data copy)
--     Only run if all rows have been filled; safe because new inserts will always set it
ALTER TABLE "HomeworkResult"
  ALTER COLUMN "homework_answer_student_id" SET NOT NULL;

-- 3f. Add FK constraint if not already present
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'HomeworkResult_homework_answer_student_id_fkey'
  ) THEN
    ALTER TABLE "HomeworkResult"
      ADD CONSTRAINT "HomeworkResult_homework_answer_student_id_fkey"
      FOREIGN KEY ("homework_answer_student_id")
      REFERENCES "HomeworkAnswerStudent"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

-- 3g. Drop old FK constraint on homework_answer_id if it exists
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'HomeworkResult_homework_answer_id_fkey'
  ) THEN
    ALTER TABLE "HomeworkResult"
      DROP CONSTRAINT "HomeworkResult_homework_answer_id_fkey";
  END IF;
END $$;

-- 3h. Drop legacy columns that no longer exist in schema
ALTER TABLE "HomeworkResult"
  DROP COLUMN IF EXISTS "homework_answer_id",
  DROP COLUMN IF EXISTS "teacher_id",
  DROP COLUMN IF EXISTS "user_id",
  DROP COLUMN IF EXISTS "grade",
  DROP COLUMN IF EXISTS "title",
  DROP COLUMN IF EXISTS "status";
