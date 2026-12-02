require('dotenv').config();

const pool = require('../src/config/db');
const HostelModel = require('../src/models/hostel.model');
const { notify } = require('../src/utils/notifications');
const wardenController = require('../src/controllers/warden.controller');

async function run() {
  const originalQuery = pool.query;
  const originalConnect = pool.connect;
  const originalFindByWardenId = HostelModel.findByWardenId;
  const originalTransferNotification = notify.transferReviewed;
  const requestId = '00000000-0000-4000-8000-000000000001';
  const wardenId = '00000000-0000-4000-8000-000000000002';
  const sourceRoomId = '00000000-0000-4000-8000-000000000003';
  const targetRoomId = '00000000-0000-4000-8000-000000000004';
  const roomUpdates = [];
  const client = {
    async query(query, values = []) {
      if (query === 'BEGIN' || query === 'COMMIT' || query === 'ROLLBACK') return { rows: [] };
      if (query.includes('SELECT * FROM allocations')) {
        return { rows: [{ id: 'allocation-id', student_id: 'student-id', room_id: sourceRoomId, bed_id: 'old-bed-id' }] };
      }
      if (query.includes('SELECT bd.id AS bed_id')) {
        return { rows: [{ bed_id: 'new-bed-id', room_id: targetRoomId, block_id: 'block-id' }] };
      }
      if (query.includes('UPDATE rooms SET status')) roomUpdates.push(values[0]);
      return { rows: [] };
    },
    release() {},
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
    HostelModel.findByWardenId = async () => ({ id: 'source-hostel-id' });
    pool.query = async (query) => {
      if (query.includes('FROM transfer_requests')) {
        return {
          rows: [{
            id: requestId,
            student_id: 'student-id',
            current_allocation_id: 'allocation-id',
            preferred_hostel_id: 'target-hostel-id',
            status: 'pending',
          }],
        };
      }
      throw new Error(`Unexpected SQL in transfer status test: ${query}`);
    };
    pool.connect = async () => client;
    notify.transferReviewed = async () => {};

    await wardenController.reviewTransferRequest(
      { params: { id: requestId }, body: { status: 'approved' }, user: { id: wardenId } },
      res,
      (error) => { throw error; }
    );

    if (res.statusCode !== 200 || !res.body.success) {
      throw new Error(`Transfer approval failed: ${res.statusCode} ${JSON.stringify(res.body)}`);
    }
    if (roomUpdates.length !== 2 || !roomUpdates.includes(sourceRoomId) || !roomUpdates.includes(targetRoomId)) {
      throw new Error(`Expected occupancy refresh for both rooms, received ${JSON.stringify(roomUpdates)}`);
    }

    console.log('PASS transfer approval refreshes source and destination room occupancy');
  } finally {
    pool.query = originalQuery;
    pool.connect = originalConnect;
    HostelModel.findByWardenId = originalFindByWardenId;
    notify.transferReviewed = originalTransferNotification;
    await pool.end();
  }
}

run().catch((error) => {
  console.error('FAIL transfer room status:', error.message);
  process.exitCode = 1;
});
