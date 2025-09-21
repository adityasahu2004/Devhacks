-- SQLite migration to add new columns to SyllabusItem
-- Run with: sqlite3 ./prisma/dev.db < migrations/add_syllabus_fields.sql

PRAGMA foreign_keys=off;
BEGIN TRANSACTION;

-- Add columns if not exists (SQLite doesn't support ALTER TABLE ADD COLUMN IF NOT EXISTS in older versions)
-- We'll attempt to add columns; if they already exist, these statements may fail silently depending on sqlite version.
ALTER TABLE SyllabusItem ADD COLUMN dueDateISO DATETIME;
ALTER TABLE SyllabusItem ADD COLUMN itemType TEXT;
ALTER TABLE SyllabusItem ADD COLUMN course TEXT;
ALTER TABLE SyllabusItem ADD COLUMN professor TEXT;

COMMIT;
PRAGMA foreign_keys=on;
