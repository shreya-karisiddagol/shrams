const express = require('express');
const { authMiddleware, requireRole } = require('../middleware/auth');
const controller = require('../controllers/superadmin.controller');

const router = express.Router();
router.use(authMiddleware, requireRole('super_admin'));

router.get('/dashboard', controller.getDashboard);
router.get('/admins', controller.getAdmins);
router.post('/admins', controller.createAdmin);
router.put('/admins/:id', controller.updateAdmin);
router.get('/hostels', controller.getHostels);
router.get('/settings', controller.getSettings);
router.put('/settings', controller.updateSettings);

module.exports = router;
