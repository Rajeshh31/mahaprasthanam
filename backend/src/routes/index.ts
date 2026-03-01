import { Router } from 'express';
import mongoose from 'mongoose';
import bookingRoutes from './bookingRoutes';
import paymentRoutes from './paymentRoutes';
import documentRoutes from './documentRoutes';
import authRoutes from './authRoutes';
import { authenticate, authorize } from '../controllers/authController';
import { AdminController } from '../controllers/adminController';
import { PaymentGatewayController } from '../controllers/paymentGatewayController';

const router = Router();

router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/payments', paymentRoutes);
router.use('/documents', documentRoutes);

// Razorpay payment routes
router.post('/razorpay/order', PaymentGatewayController.createRazorpayOrder);
router.post('/razorpay/verify', PaymentGatewayController.verifyRazorpayPayment);

router.get('/dashboard-metrics', authenticate, authorize(['admin', 'staff']), AdminController.getDashboardMetrics);

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Mahaprasthanam API',
    mongodb: mongoose.connection?.readyState === 1 ? 'connected' : 'disconnected',
  });
});

export default router;

