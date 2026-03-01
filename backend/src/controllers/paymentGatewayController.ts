import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import dotenv from 'dotenv';
import { BookingModel } from '../models/Booking';
import { PaymentModel } from '../models/Payment';

dotenv.config();

function getRazorpay(): Razorpay | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export class PaymentGatewayController {
  static async createRazorpayOrder(req: Request, res: Response) {
    try {
      const { bookingId, amount } = req.body;

      if (!bookingId || !amount) {
        return res.status(400).json({ success: false, error: 'Booking ID and amount are required.' });
      }

      const booking = await BookingModel.findById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, error: 'Booking not found.' });
      }

      // Ensure amount matches booking totalAmount or a part of it
      if (amount <= 0 || amount > booking.totalAmount) {
        return res.status(400).json({ success: false, error: 'Invalid payment amount.' });
      }

      const options = {
        amount: Math.round(amount * 100), // amount in smallest currency unit (paise)
        currency: 'INR',
        receipt: `receipt_${bookingId}_${Date.now()}`,
        payment_capture: 1, // Auto capture payment
      };

      const razorpay = getRazorpay();
      if (!razorpay) {
        return res.status(503).json({ success: false, error: 'Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.' });
      }
      const order = await razorpay.orders.create(options);
      res.status(200).json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency });
    } catch (error: any) {
      console.error('Error creating Razorpay order:', error);
      res.status(500).json({ success: false, error: 'Failed to create Razorpay order', details: error.message });
    }
  }

  static async verifyRazorpayPayment(req: Request, res: Response) {
    try {
      const { orderId, paymentId, signature, bookingId } = req.body;

      if (!orderId || !paymentId || !signature || !bookingId) {
        return res.status(400).json({ success: false, error: 'Required payment details are missing.' });
      }

      // Verify the payment signature
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!);
      hmac.update(orderId + "|" + paymentId);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== signature) {
        return res.status(400).json({ success: false, error: 'Payment verification failed: Invalid signature.' });
      }

      // Payment is verified, now update booking and create payment record
      const booking = await BookingModel.findById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, error: 'Booking not found for payment.' });
      }

      // Fetch payment details from Razorpay to get the actual amount
      const razorpay = getRazorpay();
      if (!razorpay) {
        return res.status(503).json({ success: false, error: 'Razorpay is not configured.' });
      }
      const razorpayPayment = await razorpay.payments.fetch(paymentId);
      const amountPaid = razorpayPayment.amount / 100; // Convert paise to INR

      const newPayment = {
        booking_id: bookingId,
        amount: amountPaid,
        currency: 'INR',
        payment_method: 'Razorpay',
        payment_gateway: 'Razorpay',
        transaction_id: paymentId,
        status: 'success',
      };

      await PaymentModel.create(newPayment);

      // Update booking payment status
      const updatedBooking = await BookingModel.update(bookingId, {
        paymentStatus: amountPaid >= booking.totalAmount ? 'paid' : 'partial',
        paymentMethod: 'Razorpay',
        paymentId: paymentId,
        status: booking.status === 'pending' ? 'confirmed' : booking.status, // Auto-confirm if pending
      });

      if (!updatedBooking) {
        // This case should ideally not happen if createPayment was successful
        return res.status(500).json({ success: false, error: 'Failed to update booking after payment.' });
      }

      res.status(200).json({ success: true, message: 'Payment verified and booking updated successfully.' });

    } catch (error: any) {
      console.error('Error verifying Razorpay payment:', error);
      res.status(500).json({ success: false, error: 'Failed to verify Razorpay payment', details: error.message });
    }
  }
}

