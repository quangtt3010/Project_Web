const { Router } = require('express');
const statsController = require('../controllers/stats.controller');

const router = Router();

router.get('/dashboard', statsController.getDashboardStats);

module.exports = router;
