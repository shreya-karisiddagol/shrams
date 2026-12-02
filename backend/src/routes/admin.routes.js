const express = require('express');
const { authMiddleware, requireRole } = require('../middleware/auth');
const controller = require('../controllers/admin.controller');

const router = express.Router();
router.use(authMiddleware, requireRole('admin'));

router.get('/dashboard', controller.getDashboard);
router.get('/users', controller.getUsers);
router.patch('/users/:id', controller.updateUser);
router.get('/staff', controller.getStaff);
router.post('/staff', controller.createStaff);
router.get('/hostels', controller.getHostels);
router.post('/hostels', controller.createHostel);
router.put('/hostels/:id', controller.updateHostel);
router.get('/hostels/:hostelId/blocks', controller.getBlocks);
router.post('/blocks', controller.createBlock);
router.put('/blocks/:id', controller.updateBlock);
router.get('/rooms', controller.getRooms);
router.post('/rooms', controller.createRoom);
router.put('/rooms/:id', controller.updateRoom);
router.put('/beds/:id', controller.updateBed);
router.get('/applications', controller.getApplications);
router.get('/complaints', controller.getComplaints);
router.get('/reports/occupancy', controller.getReports);

module.exports = router;
