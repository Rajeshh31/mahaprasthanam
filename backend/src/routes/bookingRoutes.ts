import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { authenticate, authorize } from '../controllers/authController';

const router = Router();

// Public routes (e.g., for frontend booking submission)
router.post('/', BookingController.create);

// Admin/Staff routes (protected)
router.get('/', authenticate, authorize(['admin', 'staff']), BookingController.getAll);
router.get('/date-range', authenticate, authorize(['admin', 'staff']), BookingController.getByDateRange);
router.get('/:id', authenticate, authorize(['admin', 'staff']), BookingController.getById);
router.get('/number/:bookingNumber', authenticate, authorize(['admin', 'staff']), BookingController.getByBookingNumber);
router.get('/phone/:phone', authenticate, authorize(['admin', 'staff']), BookingController.getByPhone);
router.put('/:id', authenticate, authorize(['admin', 'staff']), BookingController.update);
router.patch('/:id', authenticate, authorize(['admin', 'staff']), BookingController.update);
router.delete('/:id', authenticate, authorize(['admin', 'staff']), BookingController.delete);

export default router;

