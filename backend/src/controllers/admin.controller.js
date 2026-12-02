const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../config/db');
const {
  getPagination, paginatedResponse, sendSuccess, sendError, isValidUUID,
} = require('../utils/helpers');

const isPositiveInt = (value, max = 100) => Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= max;
const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

exports.getDashboard = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='student') AS students,
        (SELECT COUNT(*) FROM users WHERE role='warden') AS wardens,
        (SELECT COUNT(*) FROM users WHERE role='maintenance') AS maintenance_staff,
        (SELECT COUNT(*) FROM hostels WHERE is_active=true) AS active_hostels,
        (SELECT COUNT(*) FROM hostel_applications WHERE status='pending') AS pending_applications,
        (SELECT COUNT(*) FROM complaints WHERE status NOT IN ('resolved','closed')) AS open_complaints,
        (SELECT COUNT(*) FROM beds WHERE status='available') AS available_beds,
        (SELECT COUNT(*) FROM allocations WHERE status='active') AS active_allocations
    `);
    sendSuccess(res, result.rows[0], 'Admin dashboard fetched');
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const role = req.query.role;
    if (role && !['student', 'warden', 'maintenance', 'staff'].includes(role)) {
      return sendError(res, 'Role must be student, warden, maintenance, or staff.', 400);
    }
    const search = `%${String(req.query.search || '').trim()}%`;
    const values = [search];
    let where = `u.role IN ('student','warden','maintenance')
      AND (u.full_name ILIKE $1 OR u.email ILIKE $1 OR COALESCE(sp.usn,'') ILIKE $1)`;
    if (role === 'staff') {
      where += ` AND u.role IN ('warden','maintenance')`;
    } else if (role) {
      values.push(role);
      where += ` AND u.role = $${values.length}`;
    }
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id=u.id WHERE ${where}`,
      values
    );
    const result = await pool.query(
      `SELECT u.id,u.full_name,u.email,u.phone,u.role,u.is_active,u.created_at,
              sp.usn,sp.department,sp.semester,
              wp.hostel_id,h.name AS hostel_name,
              msp.employee_id,msp.category,b.block_name AS assigned_block
       FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id=u.id
       LEFT JOIN warden_profiles wp ON wp.user_id=u.id
       LEFT JOIN hostels h ON h.id=wp.hostel_id
       LEFT JOIN maintenance_staff_profiles msp ON msp.user_id=u.id
       LEFT JOIN blocks b ON b.id=msp.assigned_block_id
       WHERE ${where}
       ORDER BY u.created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );
    sendSuccess(res, paginatedResponse(result.rows, countResult.rows[0].count, page, limit, 'users'), 'Users fetched');
  } catch (error) {
    next(error);
  }
};

exports.getStaff = (req, res, next) => {
  if (req.query.role && !['warden', 'maintenance'].includes(req.query.role)) {
    return sendError(res, 'Role must be warden or maintenance.', 400);
  }
  req.query.role = req.query.role || 'staff';
  return exports.getUsers(req, res, next);
};

exports.createStaff = async (req, res, next) => {
  const { full_name, email, password, phone, role, employee_id, department, hostel_id, category, assigned_block_id } = req.body;
  if (!full_name?.trim() || !email?.trim() || !password || !['warden', 'maintenance'].includes(role)) {
    return sendError(res, 'Full name, email, password, and a warden or maintenance role are required.', 400);
  }
  if (!isValidEmail(email.trim())) return sendError(res, 'A valid email is required.', 400);
  if (password.length < 8) return sendError(res, 'Password must be at least 8 characters.', 400);
  if (role === 'warden' && (!hostel_id || !isValidUUID(hostel_id))) {
    return sendError(res, 'A valid hostel_id is required for a warden.', 400);
  }
  if (role === 'maintenance' && assigned_block_id && !isValidUUID(assigned_block_id)) {
    return sendError(res, 'Invalid assigned_block_id.', 400);
  }

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    if (role === 'warden') {
      const hostel = await client.query('SELECT id FROM hostels WHERE id=$1 AND is_active=true FOR UPDATE', [hostel_id]);
      if (!hostel.rows.length) {
        await client.query('ROLLBACK');
        return sendError(res, 'Hostel not found or inactive.', 404);
      }
    }
    if (role === 'maintenance' && assigned_block_id) {
      const block = await client.query('SELECT id FROM blocks WHERE id=$1 AND is_active=true', [assigned_block_id]);
      if (!block.rows.length) {
        await client.query('ROLLBACK');
        return sendError(res, 'Assigned block not found or inactive.', 404);
      }
    }
    const hash = await bcrypt.hash(password, 12);
    const user = await client.query(
      `INSERT INTO users (full_name,email,password_hash,phone,role)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id,full_name,email,phone,role,is_active,created_at`,
      [full_name.trim(), email.trim().toLowerCase(), hash, phone?.trim() || null, role]
    );
    if (role === 'warden') {
      await client.query(
        `INSERT INTO warden_profiles (user_id,employee_id,department,hostel_id)
         VALUES ($1,$2,$3,$4)`,
        [user.rows[0].id, employee_id?.trim() || `WR-${crypto.randomUUID().slice(0, 8)}`, department?.trim() || null, hostel_id]
      );
      await client.query('UPDATE hostels SET warden_id=$1 WHERE id=$2', [user.rows[0].id, hostel_id]);
    } else {
      await client.query(
        `INSERT INTO maintenance_staff_profiles (user_id,employee_id,category,assigned_block_id)
         VALUES ($1,$2,$3,$4)`,
        [user.rows[0].id, employee_id?.trim() || `MS-${crypto.randomUUID().slice(0, 8)}`, category?.trim() || 'General Maintenance', assigned_block_id || null]
      );
    }
    await client.query('COMMIT');
    sendSuccess(res, user.rows[0], `${role} account created`, 201);
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    next(error);
  } finally {
    client?.release();
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { full_name, phone, is_active } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid user ID.', 400);
    if (is_active !== undefined && typeof is_active !== 'boolean') return sendError(res, 'is_active must be a boolean.', 400);
    if (full_name !== undefined && !String(full_name).trim()) return sendError(res, 'Full name cannot be empty.', 400);
    const result = await pool.query(
      `UPDATE users SET
         full_name=COALESCE($1,full_name),
         phone=COALESCE($2,phone),
         is_active=COALESCE($3,is_active),
         updated_at=NOW()
       WHERE id=$4 AND role IN ('student','warden','maintenance')
       RETURNING id,full_name,email,phone,role,is_active,created_at`,
      [full_name === undefined ? null : String(full_name).trim(), phone === undefined ? null : String(phone).trim(), is_active ?? null, id]
    );
    if (!result.rows.length) return sendError(res, 'Managed user not found.', 404);
    sendSuccess(res, result.rows[0], 'User updated');
  } catch (error) {
    next(error);
  }
};

exports.getHostels = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT h.*,u.full_name AS warden_name,
        (SELECT COUNT(*) FROM blocks b WHERE b.hostel_id=h.id) AS total_blocks,
        (SELECT COUNT(*) FROM rooms r JOIN blocks b ON b.id=r.block_id WHERE b.hostel_id=h.id) AS total_rooms,
        (SELECT COUNT(*) FROM beds bd JOIN rooms r ON r.id=bd.room_id JOIN blocks b ON b.id=r.block_id WHERE b.hostel_id=h.id) AS total_beds,
        (SELECT COUNT(*) FROM beds bd JOIN rooms r ON r.id=bd.room_id JOIN blocks b ON b.id=r.block_id WHERE b.hostel_id=h.id AND bd.status='occupied') AS occupied_beds
      FROM hostels h LEFT JOIN users u ON u.id=h.warden_id ORDER BY h.name
    `);
    sendSuccess(res, result.rows, 'Hostels fetched');
  } catch (error) {
    next(error);
  }
};

exports.createHostel = async (req, res, next) => {
  try {
    const { name, type, address, facilities, rules, total_capacity } = req.body;
    if (!name?.trim() || !['boys', 'girls'].includes(type)) return sendError(res, 'Name and a valid hostel type are required.', 400);
    if (total_capacity !== undefined && total_capacity !== '' && (!Number.isInteger(Number(total_capacity)) || Number(total_capacity) < 0 || Number(total_capacity) > 100000)) {
      return sendError(res, 'Capacity must be a non-negative whole number.', 400);
    }
    if (facilities !== undefined && (!Array.isArray(facilities) || facilities.some(item => typeof item !== 'string'))) {
      return sendError(res, 'Facilities must be an array of strings.', 400);
    }
    const result = await pool.query(
      `INSERT INTO hostels (name,type,address,facilities,rules,total_capacity)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [name.trim(), type, address?.trim() || null, facilities || [], rules?.trim() || null, total_capacity === undefined || total_capacity === '' ? 0 : Number(total_capacity)]
    );
    sendSuccess(res, result.rows[0], 'Hostel created', 201);
  } catch (error) {
    next(error);
  }
};

exports.updateHostel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, address, facilities, rules, total_capacity, is_active } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid hostel ID.', 400);
    if (type !== undefined && !['boys', 'girls'].includes(type)) return sendError(res, 'Invalid hostel type.', 400);
    if (is_active !== undefined && typeof is_active !== 'boolean') return sendError(res, 'is_active must be a boolean.', 400);
    if (name !== undefined && !String(name).trim()) return sendError(res, 'Hostel name cannot be empty.', 400);
    if (total_capacity !== undefined && total_capacity !== '' && (!Number.isInteger(Number(total_capacity)) || Number(total_capacity) < 0 || Number(total_capacity) > 100000)) {
      return sendError(res, 'Capacity must be a non-negative whole number.', 400);
    }
    if (facilities !== undefined && (!Array.isArray(facilities) || facilities.some(item => typeof item !== 'string'))) return sendError(res, 'Facilities must be an array of strings.', 400);
    const result = await pool.query(
      `UPDATE hostels SET
         name=COALESCE($1,name), type=COALESCE($2,type), address=COALESCE($3,address),
         facilities=COALESCE($4,facilities), rules=COALESCE($5,rules),
         total_capacity=COALESCE($6,total_capacity), is_active=COALESCE($7,is_active)
       WHERE id=$8 RETURNING *`,
      [name === undefined ? null : String(name).trim(), type ?? null, address === undefined ? null : address, facilities ?? null,
        rules === undefined ? null : rules, total_capacity === undefined || total_capacity === '' ? null : Number(total_capacity), is_active ?? null, id]
    );
    if (!result.rows.length) return sendError(res, 'Hostel not found.', 404);
    sendSuccess(res, result.rows[0], 'Hostel updated');
  } catch (error) {
    next(error);
  }
};

exports.getBlocks = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.hostelId)) return sendError(res, 'Invalid hostel ID.', 400);
    const result = await pool.query(
      `SELECT b.*, COUNT(r.id)::int AS total_rooms
       FROM blocks b LEFT JOIN rooms r ON r.block_id=b.id
       WHERE b.hostel_id=$1 GROUP BY b.id ORDER BY b.block_name`,
      [req.params.hostelId]
    );
    sendSuccess(res, result.rows, 'Blocks fetched');
  } catch (error) {
    next(error);
  }
};

exports.createBlock = async (req, res, next) => {
  try {
    const { hostel_id, block_name, total_floors = 1 } = req.body;
    if (!isValidUUID(hostel_id) || !block_name?.trim() || !isPositiveInt(total_floors, 100)) return sendError(res, 'Valid hostel, block name, and floor count are required.', 400);
    const result = await pool.query(
      `INSERT INTO blocks (hostel_id,block_name,total_floors)
       SELECT id,$2,$3 FROM hostels WHERE id=$1 AND is_active=true
       RETURNING *`,
      [hostel_id, block_name.trim(), Number(total_floors)]
    );
    if (!result.rows.length) return sendError(res, 'Hostel not found or inactive.', 404);
    sendSuccess(res, result.rows[0], 'Block created', 201);
  } catch (error) {
    next(error);
  }
};

exports.updateBlock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { block_name, total_floors, is_active } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid block ID.', 400);
    if (is_active !== undefined && typeof is_active !== 'boolean') return sendError(res, 'is_active must be a boolean.', 400);
    if (total_floors !== undefined && !isPositiveInt(total_floors, 100)) return sendError(res, 'Invalid floor count.', 400);
    const result = await pool.query(
      `UPDATE blocks SET block_name=COALESCE($1,block_name),total_floors=COALESCE($2,total_floors),is_active=COALESCE($3,is_active)
       WHERE id=$4 RETURNING *`,
      [block_name === undefined ? null : String(block_name).trim(), total_floors === undefined ? null : Number(total_floors), is_active ?? null, id]
    );
    if (!result.rows.length) return sendError(res, 'Block not found.', 404);
    sendSuccess(res, result.rows[0], 'Block updated');
  } catch (error) {
    next(error);
  }
};

exports.getRooms = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const hostelId = req.query.hostel_id;
    if (hostelId && !isValidUUID(hostelId)) return sendError(res, 'Invalid hostel_id.', 400);
    const values = [];
    const where = hostelId ? (values.push(hostelId), 'WHERE h.id=$1') : '';
    const rows = await pool.query(`
      SELECT r.*,b.block_name,b.hostel_id,h.name AS hostel_name,
        COUNT(bd.id)::int AS bed_count,
        COUNT(bd.id) FILTER (WHERE bd.status='occupied')::int AS occupied_beds,
        COALESCE(json_agg(json_build_object('id',bd.id,'bed_number',bd.bed_number,'status',bd.status) ORDER BY bd.bed_number)
          FILTER (WHERE bd.id IS NOT NULL),'[]'::json) AS beds
      FROM rooms r JOIN blocks b ON b.id=r.block_id JOIN hostels h ON h.id=b.hostel_id
      LEFT JOIN beds bd ON bd.room_id=r.id ${where}
      GROUP BY r.id,b.id,h.id ORDER BY h.name,b.block_name,r.room_number LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );
    const count = await pool.query(
      `SELECT COUNT(*) FROM rooms r JOIN blocks b ON b.id=r.block_id ${hostelId ? 'WHERE b.hostel_id=$1' : ''}`,
      hostelId ? [hostelId] : []
    );
    sendSuccess(res, paginatedResponse(rows.rows, count.rows[0].count, page, limit, 'rooms'), 'Rooms fetched');
  } catch (error) {
    next(error);
  }
};

exports.createRoom = async (req, res, next) => {
  const { block_id, room_number, floor, room_type, capacity, amenities = [] } = req.body;
  const typeCapacity = { single: 1, double: 2, triple: 3 }[room_type];
  if (!isValidUUID(block_id) || !room_number?.trim() || !isPositiveInt(floor, 100) || !typeCapacity || Number(capacity || typeCapacity) !== typeCapacity) {
    return sendError(res, 'Valid block, room number, floor, room type, and matching capacity are required.', 400);
  }
  if (!Array.isArray(amenities) || amenities.some(item => typeof item !== 'string')) return sendError(res, 'Amenities must be an array of strings.', 400);
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const block = await client.query('SELECT id FROM blocks WHERE id=$1 AND is_active=true', [block_id]);
    if (!block.rows.length) {
      await client.query('ROLLBACK');
      return sendError(res, 'Block not found or inactive.', 404);
    }
    const room = await client.query(
      `INSERT INTO rooms (block_id,room_number,floor,room_type,capacity,amenities)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [block_id, room_number.trim(), Number(floor), room_type, typeCapacity, amenities]
    );
    for (let bed = 1; bed <= typeCapacity; bed++) {
      await client.query('INSERT INTO beds (room_id,bed_number) VALUES ($1,$2)', [room.rows[0].id, `Bed-${bed}`]);
    }
    await client.query('COMMIT');
    sendSuccess(res, room.rows[0], 'Room and beds created', 201);
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    next(error);
  } finally {
    client?.release();
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { floor, amenities, status } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid room ID.', 400);
    if (floor !== undefined && !isPositiveInt(floor, 100)) return sendError(res, 'Invalid floor.', 400);
    if (status !== undefined && !['available','partially_occupied','fully_occupied','maintenance','reserved'].includes(status)) return sendError(res, 'Invalid room status.', 400);
    if (amenities !== undefined && (!Array.isArray(amenities) || amenities.some(item => typeof item !== 'string'))) return sendError(res, 'Amenities must be an array of strings.', 400);
    const result = await pool.query(
      `UPDATE rooms SET floor=COALESCE($1,floor),amenities=COALESCE($2,amenities),status=COALESCE($3,status)
       WHERE id=$4 RETURNING *`,
      [floor === undefined ? null : Number(floor), amenities ?? null, status ?? null, id]
    );
    if (!result.rows.length) return sendError(res, 'Room not found.', 404);
    sendSuccess(res, result.rows[0], 'Room updated');
  } catch (error) {
    next(error);
  }
};

exports.updateBed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid bed ID.', 400);
    if (!['available','maintenance','reserved'].includes(status)) return sendError(res, 'Bed status must be available, maintenance, or reserved.', 400);
    const result = await pool.query(
      `UPDATE beds SET status=$1 WHERE id=$2 AND status <> 'occupied'
       AND NOT EXISTS (SELECT 1 FROM allocations a WHERE a.bed_id=beds.id AND a.status='active')
       RETURNING *`,
      [status, id]
    );
    if (!result.rows.length) return sendError(res, 'Bed not found or currently occupied.', 409);
    sendSuccess(res, result.rows[0], 'Bed status updated');
  } catch (error) {
    next(error);
  }
};

exports.getApplications = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const status = req.query.status;
    const values = [];
    const where = status ? (values.push(status), 'WHERE ha.status=$1') : '';
    const result = await pool.query(
      `SELECT ha.*,u.full_name AS student_name,u.email AS student_email,sp.usn,h.name AS hostel_name
       FROM hostel_applications ha JOIN users u ON u.id=ha.student_id
       LEFT JOIN student_profiles sp ON sp.user_id=u.id LEFT JOIN hostels h ON h.id=ha.preferred_hostel_id
       ${where} ORDER BY ha.created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, offset]
    );
    const count = await pool.query(`SELECT COUNT(*) FROM hostel_applications ha ${where}`, values);
    sendSuccess(res, paginatedResponse(result.rows, count.rows[0].count, page, limit, 'applications'), 'Applications fetched');
  } catch (error) {
    next(error);
  }
};

exports.getComplaints = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const result = await pool.query(
      `SELECT c.*,u.full_name AS student_name,staff.full_name AS assigned_to_name,
              r.room_number,b.block_name,h.name AS hostel_name
       FROM complaints c JOIN users u ON u.id=c.student_id
       LEFT JOIN users staff ON staff.id=c.assigned_to
       LEFT JOIN rooms r ON r.id=c.room_id LEFT JOIN blocks b ON b.id=r.block_id LEFT JOIN hostels h ON h.id=b.hostel_id
       ORDER BY c.created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const count = await pool.query('SELECT COUNT(*) FROM complaints');
    sendSuccess(res, paginatedResponse(result.rows, count.rows[0].count, page, limit, 'complaints'), 'Complaints fetched');
  } catch (error) {
    next(error);
  }
};

exports.getReports = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT h.id,h.name,h.type,h.total_capacity,
        COUNT(DISTINCT b.id)::int AS blocks,
        COUNT(DISTINCT r.id)::int AS rooms,
        COUNT(bd.id)::int AS beds,
        COUNT(bd.id) FILTER (WHERE bd.status='occupied')::int AS occupied_beds,
        COUNT(bd.id) FILTER (WHERE bd.status='available')::int AS available_beds,
        COUNT(DISTINCT a.id) FILTER (WHERE a.status='active')::int AS active_allocations
      FROM hostels h LEFT JOIN blocks b ON b.hostel_id=h.id
      LEFT JOIN rooms r ON r.block_id=b.id LEFT JOIN beds bd ON bd.room_id=r.id
      LEFT JOIN allocations a ON a.bed_id=bd.id AND a.status='active'
      GROUP BY h.id ORDER BY h.name
    `);
    sendSuccess(res, result.rows, 'Hostel reports fetched');
  } catch (error) {
    next(error);
  }
};
