const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { authenticateJWT, authorizeRoles } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/', authenticateJWT, authorizeRoles('admin'), userController.listUsers);
router.post('/', authenticateJWT, authorizeRoles('admin'), userController.createUser);
router.patch('/:id/status', authenticateJWT, authorizeRoles('admin'), userController.updateUserStatus);
router.delete('/:id', authenticateJWT, authorizeRoles('admin'), userController.deleteUser);
router.get('/:id', authenticateJWT, userController.getUserById);
router.put('/:id', authenticateJWT, userController.updateUser);

module.exports = router;
