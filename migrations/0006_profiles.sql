-- MaguSpace 0006: personal profile appearance
ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN profile_accent TEXT NOT NULL DEFAULT '#8b9cff';
