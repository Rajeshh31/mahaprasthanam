import { Request, Response } from 'express';
import db from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import { BookingModel } from '../models/Booking';
import { sendEmail } from '../config/mail';
import { Booking } from '../types';

export class PaymentController {
  static async createPayment(req: Request, res: Response) {
    try {
      const { bookingId, amount, paymentMethod, paymentGateway, transactionId } = req.body;

      if (!bookingId || !amount || !paymentMethod) {
        return res.status(400).json({ error: 'Missing required payment fields' });
      }

      const booking = await BookingModel.findById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      const paymentId = uuidv4();
      await db.run(
        `INSERT INTO payments (id, booking_id, amount, currency, payment_method, payment_gateway, transaction_id, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)`,
        [
          paymentId,
          bookingId,
          amount,
          'INR',
          paymentMethod,
          paymentGateway || 'razorpay',
          transactionId || null,
          'success',
        ]
      );

      const newPayment = await db.get<Record<string, unknown>>('SELECT * FROM payments WHERE id = $1', [
        paymentId,
      ]);

      const updatedBooking = await BookingModel.update(bookingId, {
        paymentStatus: amount >= booking.totalAmount ? 'paid' : 'partial',
        paymentId: transactionId,
      });

      if (updatedBooking) {
        await this.sendPaymentConfirmationEmails(updatedBooking);
      }

      res.status(201).json({
        success: true,
        data: newPayment,
        message: 'Payment recorded successfully',
      });
    } catch (error: any) {
      console.error('Error creating payment:', error);
      res.status(500).json({ error: 'Failed to create payment', details: error.message });
    }
  }

  static async getPaymentsByBooking(req: Request, res: Response) {
    try {
      const { bookingId } = req.params;
      const rows = await db.all<Record<string, unknown>>(
        'SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at DESC',
        [bookingId]
      );
      res.json({ success: true, data: rows, count: rows.length });
    } catch (error: any) {
      console.error('Error fetching payments:', error);
      res.status(500).json({ error: 'Failed to fetch payments', details: error.message });
    }
  }

  static async getPaymentById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const row = await db.get<Record<string, unknown>>('SELECT * FROM payments WHERE id = $1', [id]);

      if (!row) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      res.json({ success: true, data: row });
    } catch (error: any) {
      console.error('Error fetching payment:', error);
      res.status(500).json({ error: 'Failed to fetch payment', details: error.message });
    }
  }

  static async getAllPayments(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const rows = await db.all<Record<string, unknown>>(
        'SELECT * FROM payments ORDER BY created_at DESC LIMIT $1 OFFSET $2',
        [limit, offset]
      );
      res.json({ success: true, data: rows, count: rows.length });
    } catch (error: any) {
      console.error('Error fetching all payments:', error);
      res.status(500).json({ error: 'Failed to fetch all payments', details: error.message });
    }
  }

  static async updatePaymentStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, transactionId } = req.body;

      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const result = await db.run(
        `UPDATE payments 
         SET status = $1, transaction_id = COALESCE($2, transaction_id)
         WHERE id = $3`,
        [status, transactionId, id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      const updatedPayment = await db.get<Record<string, unknown>>(
        'SELECT * FROM payments WHERE id = $1',
        [id]
      );
      res.json({
        success: true,
        data: updatedPayment,
        message: 'Payment status updated successfully',
      });
    } catch (error: any) {
      console.error('Error updating payment:', error);
      res.status(500).json({ error: 'Failed to update payment', details: error.message });
    }
  }

  private static async sendPaymentConfirmationEmails(booking: Booking) {
    const commonEmailDetails = `
      Booking Number: ${booking.bookingNumber}<br/>
      Deceased Name: ${booking.deceasedName}<br/>
      Cremation Method: ${booking.cremationMethod}<br/>
      Preferred Date: ${booking.preferredDate}<br/>
      Preferred Time: ${booking.preferredTimeSlot}<br/>
      Contact Person: ${booking.contactName}<br/>
      Contact Phone: ${booking.phone}<br/>
      Contact Email: ${booking.email || 'N/A'}<br/>
      Address: ${booking.address}<br/>
      Total Amount: ₹${booking.totalAmount}<br/>
      Payment Status: ${booking.paymentStatus}<br/>
    `;

    if (booking.email) {
      await sendEmail({
        to: booking.email,
        subject: `Vaikunta Mahaprasthanam Booking Confirmed #${booking.bookingNumber}`,
        html: `
          <p>Dear ${booking.contactName},</p>
          <p>Your booking for Vaikunta Mahaprasthanam has been confirmed and payment received.</p>
          <p><b>Booking Details:</b></p>
          ${commonEmailDetails}
          <p>Our team will contact you shortly to finalize arrangements.</p>
          <p>Thank you for choosing Vaikunta Mahaprasthanam.</p>
        `,
      });
    }

    await sendEmail({
      to: 'admin@mahaprasthanam.com',
      subject: `New Booking Confirmation #${booking.bookingNumber}`,
      html: `
        <p>A new booking has been confirmed and paid for.</p>
        <p><b>Booking Details:</b></p>
        ${commonEmailDetails}
      `,
    });

    if (booking.vehicleType && booking.vehicleNeededNow) {
      const driverEmail = 'driver@example.com';
      await sendEmail({
        to: driverEmail,
        subject: `New Vehicle Assignment for Booking #${booking.bookingNumber}`,
        html: `
          <p>You have been assigned a new vehicle duty.</p>
          <p><b>Assignment Details:</b></p>
          Vehicle Type: ${booking.vehicleType}<br/>
          Pickup Address: ${booking.address}<br/>
          Date: ${booking.preferredDate}<br/>
          Time: ${booking.preferredTimeSlot}<br/>
          Contact Person: ${booking.contactName}<br/>
          Contact Phone: ${booking.phone}<br/>
        `,
      });
    }

    if (booking.priestService && booking.priestService !== 'none') {
      const priestEmail = 'priest@example.com';
      await sendEmail({
        to: priestEmail,
        subject: `New Priest Service for Booking #${booking.bookingNumber}`,
        html: `
          <p>You have a new priest service assignment.</p>
          <p><b>Assignment Details:</b></p>
          Service Type: ${booking.priestService}<br/>
          Date: ${booking.preferredDate}<br/>
          Time: ${booking.preferredTimeSlot}<br/>
          Location: ${booking.address}<br/>
          Contact Person: ${booking.contactName}<br/>
          Contact Phone: ${booking.phone}<br/>
        `,
      });
    }
  }
}
