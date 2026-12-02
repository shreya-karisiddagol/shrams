require('dotenv').config();

const pool = require('../src/config/db');
const AllocationModel = require('../src/models/allocation.model');
const studentController = require('../src/controllers/student.controller');

async function run() {
  const originalQuery = pool.query;
  const originalFindActive = AllocationModel.findActiveByStudentId;
  const studentId = 'student-test-id';
  const allocationId = 'allocation-test-id';

  AllocationModel.findActiveByStudentId = async () => ({ id: allocationId, hostel_id: 'hostel-test-id' });
  pool.query = async (query) => {
    if (query.includes('FROM vacating_requests')) return { rows: [] };
    if (query.includes('INSERT INTO vacating_requests')) {
      return { rows: [{ id: 'request-test-id', allocation_id: allocationId }] };
    }
    throw new Error(`Unexpected SQL in vacating request test: ${query}`);
  };

  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  try {
    await studentController.createVacatingRequest(
      { body: { reason: 'Moving out at the end of term' }, user: { id: studentId } },
      res,
      (error) => { throw error; }
    );

    if (res.statusCode !== 201 || !res.body.success || res.body.data.id !== 'request-test-id') {
      throw new Error(`Expected successful vacating request, received ${res.statusCode}: ${JSON.stringify(res.body)}`);
    }

    console.log('PASS student vacating request is created for an active allocation');
  } finally {
    pool.query = originalQuery;
    AllocationModel.findActiveByStudentId = originalFindActive;
    await pool.end();
  }
}

run().catch((error) => {
  console.error('FAIL student vacating request:', error.message);
  process.exitCode = 1;
});
