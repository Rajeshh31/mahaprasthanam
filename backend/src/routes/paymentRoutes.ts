import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController';
import { authenticate, authorize } from '../controllers/authController';

const router = Router();

// Admin/Staff routes (protected)
router.post('/', authenticate, authorize(['admin', 'staff']), PaymentController.createPayment);
router.get('/', authenticate, authorize(['admin', 'staff']), PaymentController.getAllPayments); // New route for getting all payments
router.get('/:id', authenticate, authorize(['admin', 'staff']), PaymentController.getPaymentById);
router.get('/booking/:bookingId', authenticate, authorize(['admin', 'staff']), PaymentController.getPaymentsByBooking);
router.patch('/:id/status', authenticate, authorize(['admin', 'staff']), PaymentController.updatePaymentStatus);

export default router;

