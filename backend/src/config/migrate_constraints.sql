-- Safe constraint migration for existing SHRAMS databases.
-- Run once after the application has been stopped:
-- psql -U postgres -d shrams_db -f src/config/migrate_constraints.sql

ALTER TABLE allocations DROP CONSTRAINT IF EXISTS allocations_bed_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS idx_allocations_active_student
  ON allocations(student_id) WHERE status = 'active';
CREATE UNIQUE INDEX IF NOT EXISTS idx_allocations_active_bed
  ON allocations(bed_id) WHERE status = 'active';
CREATE UNIQUE INDEX IF NOT EXISTS idx_hostel_applications_active_student
  ON hostel_applications(student_id)
  WHERE status IN ('pending', 'approved', 'waitlisted');

CREATE UNIQUE INDEX IF NOT EXISTS idx_hostels_name ON hostels(name);
CREATE UNIQUE INDEX IF NOT EXISTS idx_blocks_hostel_name ON blocks(hostel_id, block_name);
CREATE UNIQUE INDEX IF NOT EXISTS idx_rooms_block_number ON rooms(block_id, room_number);
CREATE UNIQUE INDEX IF NOT EXISTS idx_beds_room_number ON beds(room_id, bed_number);
CREATE UNIQUE INDEX IF NOT EXISTS idx_announcements_hostel_title ON announcements(hostel_id, title);
