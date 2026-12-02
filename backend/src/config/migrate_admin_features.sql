-- Safe, non-destructive schema additions for admin and maintenance workflows.
-- Run once: psql -U postgres -d shrams_db -f src/config/migrate_admin_features.sql

ALTER TABLE complaints
  ADD COLUMN IF NOT EXISTS repair_evidence_images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE TABLE IF NOT EXISTS system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO system_settings (key, value)
VALUES ('student_registration_enabled', 'true'::jsonb)
ON CONFLICT (key) DO NOTHING;
