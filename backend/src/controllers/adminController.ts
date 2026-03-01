import { Request, Response } from 'express';
import db from '../config/database';
import conn from '../config/mongodb';

export class AdminController {
  static async getDashboardMetrics(req: Request, res: Response) {
    try {
      const [totalBookingsRow, bookingsByStatusRows, totalPaymentsRow] = await Promise.all([
        db.get<{ count: string }>('SELECT COUNT(*)::text as count FROM bookings'),
        db.all<{ status: string; count: string }>(
          'SELECT status, COUNT(*)::text as count FROM bookings GROUP BY status'
        ),
        db.get<{ total: string | null }>(
          "SELECT SUM(amount)::text as total FROM payments WHERE status = 'success'"
        ),
      ]);

      const totalBookings = parseInt(totalBookingsRow?.count ?? '0', 10);
      const bookingsByStatus = (bookingsByStatusRows ?? []).reduce(
        (acc: Record<string, number>,
          row: { status: string; count: string }) => {
          acc[row.status] = parseInt(row.count, 10);
          return acc;
        },
        {}
      );
      const totalPayments = parseFloat(totalPaymentsRow?.total ?? '0') || 0;

      let totalFilesSize = 0;
      if (conn.readyState === 1) {
        const stats = await conn.db.collection('uploads.files').aggregate([
          { $group: { _id: null, totalSize: { $sum: '$length' } } },
        ]).toArray();
        totalFilesSize = stats.length > 0 ? stats[0].totalSize : 0;
      }

      res.json({
        success: true,
        data: {
          totalBookings,
          bookingsByStatus,
          totalPayments,
          totalFilesSize,
        },
      });
    } catch (error: any) {
      console.error('Error fetching dashboard metrics:', error);
      res.status(500).json({
        error: 'Failed to fetch dashboard metrics',
        details: error.message,
      });
    }
  }
}
