const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

router.get('/me', authenticateJWT, authController.getMe);
router.put('/me', authenticateJWT, authController.updateMe);
router.put('/change-password', authenticateJWT, authController.changePassword);
router.post('/become-owner', authenticateJWT, authController.becomeOwner);

module.exports = router;
