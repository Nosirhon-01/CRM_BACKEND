-- Add archive flag for soft-deleted groups.
ALTER TABLE "Group" ADD COLUMN IF NOT EXISTS "is_archived" BOOLEAN NOT NULL DEFAULT false;
