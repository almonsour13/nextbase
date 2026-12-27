-- AlterTable
ALTER TABLE "Permission" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'General';

-- Backfill: group existing permissions by the first part of their key
-- (for example "reports.export" goes under "Reports").
UPDATE "Permission"
SET "category" = initcap(split_part("key", '.', 1))
WHERE position('.' in "key") > 0;
