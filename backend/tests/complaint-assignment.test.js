require('dotenv').config();

const pool = require('../src/config/db');
const ComplaintModel = require('../src/models/complaint.model');

async function run() {
  const client = await pool.connect();
  const originalQuery = pool.query;
  const complaintId = '00000000-0000-4000-8000-000000000001';
  const staffId = '00000000-0000-4000-8000-000000000002';
  let transactionStarted = false;

  try {
    await client.query('BEGIN');
    transactionStarted = true;
    await client.query(`
      CREATE TEMP TABLE complaints (
        id UUID PRIMARY KEY,
        status VARCHAR(20),
        assigned_to UUID,
        assigned_at TIMESTAMP,
        resolved_at TIMESTAMP,
        work_notes TEXT,
        updated_at TIMESTAMP
      ) ON COMMIT DROP
    `);
    await client.query(
      `INSERT INTO complaints (id,status) VALUES ($1,'pending')`,
      [complaintId]
    );

    pool.query = client.query.bind(client);
    const updated = await ComplaintModel.updateStatus(complaintId, 'in_progress', {
      assignedTo: staffId,
      workNotes: 'Assignment regression test',
    });

    if (updated.status !== 'in_progress' || updated.assigned_to !== staffId) {
      throw new Error(`Unexpected updated complaint: ${JSON.stringify(updated)}`);
    }

    console.log('PASS complaint status update and staff assignment SQL');
  } finally {
    pool.query = originalQuery;
    if (transactionStarted) await client.query('ROLLBACK');
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  console.error('FAIL complaint assignment:', error.message);
  process.exitCode = 1;
});
