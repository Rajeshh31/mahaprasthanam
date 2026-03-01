import { Request, Response } from 'express';
import { BookingModel } from '../models/Booking';
import { CreateBookingDto, UpdateBookingDto } from '../types';

export class BookingController {
  static async create(req: Request, res: Response) {
    try {
      const bookingData: CreateBookingDto = req.body;
      
      // Validate required fields
      if (!bookingData.deceasedName || !bookingData.contactName || !bookingData.phone) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const booking = await BookingModel.create(bookingData);
      res.status(201).json({
        success: true,
        data: booking,
        message: 'Booking created successfully'
      });
    } catch (error: any) {
      console.error('Error creating booking:', error);
      res.status(500).json({ error: 'Failed to create booking', details: error.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const booking = await BookingModel.findById(id);

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      res.json({ success: true, data: booking });
    } catch (error: any) {
      console.error('Error fetching booking:', error);
      res.status(500).json({ error: 'Failed to fetch booking', details: error.message });
    }
  }

  static async getByBookingNumber(req: Request, res: Response) {
    try {
      const { bookingNumber } = req.params;
      const booking = await BookingModel.findByBookingNumber(bookingNumber);

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      res.json({ success: true, data: booking });
    } catch (error: any) {
      console.error('Error fetching booking:', error);
      res.status(500).json({ error: 'Failed to fetch booking', details: error.message });
    }
  }

  static async getByPhone(req: Request, res: Response) {
    try {
      const { phone } = req.params;
      const bookings = await BookingModel.findByPhone(phone);
      res.json({ success: true, data: bookings, count: bookings.length });
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;
      
      const { bookings, count } = await BookingModel.findAll(limit, offset, status, search);
      res.json({ success: true, data: bookings, count: count });
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData: UpdateBookingDto = req.body;

      const booking = await BookingModel.update(id, updateData);

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      res.json({
        success: true,
        data: booking,
        message: 'Booking updated successfully'
      });
    } catch (error: any) {
      console.error('Error updating booking:', error);
      res.status(500).json({ error: 'Failed to update booking', details: error.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await BookingModel.delete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      res.json({ success: true, message: 'Booking deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting booking:', error);
      res.status(500).json({ error: 'Failed to delete booking', details: error.message });
    }
  }

  static async getByDateRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
      }

      const bookings = await BookingModel.getByDateRange(
        startDate as string,
        endDate as string
      );

      res.json({ success: true, data: bookings, count: bookings.length });
    } catch (error: any) {
      console.error('Error fetching bookings by date range:', error);
      res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
    }
  }
}

