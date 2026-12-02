const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { sendSuccess, sendError, isValidUUID } = require('../utils/helpers');
const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

exports.getDashboard = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='admin') AS admins,
        (SELECT COUNT(*) FROM users WHERE role='student') AS students,
        (SELECT COUNT(*) FROM users WHERE role='warden') AS wardens,
        (SELECT COUNT(*) FROM users WHERE role='maintenance') AS maintenance_staff,
        (SELECT COUNT(*) FROM hostels) AS hostels,
        (SELECT COUNT(*) FROM complaints WHERE status NOT IN ('resolved','closed')) AS open_complaints,
        (SELECT COUNT(*) FROM allocations WHERE status='active') AS active_allocations
    `);
    sendSuccess(res, result.rows[0], 'System dashboard fetched');
  } catch (error) {
    next(error);
  }
};

exports.getAdmins = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id,full_name,email,phone,is_active,created_at
       FROM users WHERE role='admin' ORDER BY created_at DESC`
    );
    sendSuccess(res, result.rows, 'Admin accounts fetched');
  } catch (error) {
    next(error);
  }
};

exports.createAdmin = async (req, res, next) => {
  try {
    const { full_name, email, phone, password } = req.body;
    if (!full_name?.trim() || !email?.trim() || !password) return sendError(res, 'Full name, email, and password are required.', 400);
    if (!isValidEmail(email.trim())) return sendError(res, 'A valid email is required.', 400);
    if (password.length < 8) return sendError(res, 'Password must be at least 8 characters.', 400);
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (full_name,email,password_hash,phone,role)
       VALUES ($1,$2,$3,$4,'admin')
       RETURNING id,full_name,email,phone,role,is_active,created_at`,
      [full_name.trim(), email.trim().toLowerCase(), hash, phone?.trim() || null]
    );
    sendSuccess(res, result.rows[0], 'Admin account created', 201);
  } catch (error) {
    next(error);
  }
};

exports.updateAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { full_name, email, phone, is_active } = req.body;
    if (!isValidUUID(id)) return sendError(res, 'Invalid admin ID.', 400);
    if (id === req.user.id && is_active === false) return sendError(res, 'You cannot deactivate your own account.', 400);
    if (is_active !== undefined && typeof is_active !== 'boolean') return sendError(res, 'is_active must be a boolean.', 400);
    if (full_name !== undefined && !String(full_name).trim()) return sendError(res, 'Full name cannot be empty.', 400);
    if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendError(res, 'A valid email is required.', 400);
    const result = await pool.query(
      `UPDATE users SET full_name=COALESCE($1,full_name),email=COALESCE($2,email),
         phone=COALESCE($3,phone),is_active=COALESCE($4,is_active),updated_at=NOW()
       WHERE id=$5 AND role='admin'
       RETURNING id,full_name,email,phone,role,is_active,created_at`,
      [full_name === undefined ? null : String(full_name).trim(), email?.trim().toLowerCase() || null,
        phone === undefined ? null : String(phone).trim(), is_active ?? null, id]
    );
    if (!result.rows.length) return sendError(res, 'Admin account not found.', 404);
    sendSuccess(res, result.rows[0], 'Admin account updated');
  } catch (error) {
    next(error);
  }
};

exports.getHostels = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT h.id,h.name,h.type,h.is_active,h.total_capacity,u.full_name AS warden_name,
        COUNT(DISTINCT b.id)::int AS blocks,COUNT(DISTINCT r.id)::int AS rooms,COUNT(bd.id)::int AS beds
      FROM hostels h LEFT JOIN users u ON u.id=h.warden_id
      LEFT JOIN blocks b ON b.hostel_id=h.id LEFT JOIN rooms r ON r.block_id=b.id LEFT JOIN beds bd ON bd.room_id=r.id
      GROUP BY h.id,u.full_name ORDER BY h.name
    `);
    sendSuccess(res, result.rows, 'System hostels fetched');
  } catch (error) {
    next(error);
  }
};

exports.getSettings = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT key,value,updated_at FROM system_settings ORDER BY key');
    sendSuccess(res, result.rows, 'System settings fetched');
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const settings = req.body.settings;
    const allowedKeys = ['student_registration_enabled'];
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return sendError(res, 'settings must be an object.', 400);
    const entries = Object.entries(settings);
    if (!entries.length || entries.some(([key, value]) => !allowedKeys.includes(key) || typeof value !== 'boolean')) {
      return sendError(res, 'Only boolean student_registration_enabled can be changed.', 400);
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const [key, value] of entries) {
        await client.query(
          `INSERT INTO system_settings (key,value,updated_by,updated_at)
           VALUES ($1,$2::jsonb,$3,NOW())
           ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_by=EXCLUDED.updated_by,updated_at=NOW()`,
          [key, JSON.stringify(value), req.user.id]
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    return exports.getSettings(req, res, next);
  } catch (error) {
    next(error);
  }
};
