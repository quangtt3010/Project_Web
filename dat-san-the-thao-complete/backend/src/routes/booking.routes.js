const { Router } = require('express');
const bookingController = require('../controllers/booking.controller');
const { optionalJWT } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/available', bookingController.getAvailableSlots);
router.get('/history', optionalJWT, bookingController.getBookingHistory);
router.get('/', optionalJWT, bookingController.listBookings);
router.post('/', optionalJWT, bookingController.createBooking);
router.patch('/:id/cancel', optionalJWT, bookingController.cancelBooking);
router.patch('/:id/status', optionalJWT, bookingController.updateBookingStatus);

module.exports = router;
