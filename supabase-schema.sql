-- Vacay V0 Database Schema
-- Run this in your Supabase SQL Editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now()
);

-- Vacation packages
CREATE TABLE IF NOT EXISTS vacation_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_path text NOT NULL,
  total_price numeric NOT NULL,
  flights jsonb NOT NULL DEFAULT '[]',
  hotels jsonb NOT NULL DEFAULT '[]',
  activities jsonb NOT NULL DEFAULT '[]',
  batch_id text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- User actions
CREATE TABLE IF NOT EXISTS user_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  package_id uuid NOT NULL REFERENCES vacation_packages(id),
  type text NOT NULL CHECK (type IN ('interested', 'not_interested', 'viewed_details', 'feedback')),
  feedback text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_actions_user_type ON user_actions(user_id, type);
CREATE INDEX IF NOT EXISTS idx_user_actions_package ON user_actions(package_id);
CREATE INDEX IF NOT EXISTS idx_user_actions_created ON user_actions(created_at);

-- Chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_user ON chat_messages(user_id, created_at);

-- Enable Row Level Security (allow all for anon key in V0)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vacation_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Permissive policies for V0 (using anon key)
CREATE POLICY "Allow all on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on vacation_packages" ON vacation_packages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on user_actions" ON user_actions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on chat_messages" ON chat_messages FOR ALL USING (true) WITH CHECK (true);
