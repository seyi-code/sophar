-- Run in Neon SQL Editor
ALTER TABLE chats ADD COLUMN IF NOT EXISTS vertical TEXT NOT NULL DEFAULT 'enterprise';
CREATE INDEX IF NOT EXISTS chats_vertical_idx ON chats(organization_id, vertical);
