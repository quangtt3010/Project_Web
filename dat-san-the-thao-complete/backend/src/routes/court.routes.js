const { Router } = require('express');
const courtController = require('../controllers/court.controller');
const { optionalJWT } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/', courtController.getCourts);
router.get('/:id', courtController.getCourtById);
router.post('/', optionalJWT, courtController.createCourt);
router.put('/:id', optionalJWT, courtController.updateCourt);
router.delete('/:id', optionalJWT, courtController.deleteCourt);

module.exports = router;
