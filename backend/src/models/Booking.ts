import db from '../config/database';
import { Booking, CreateBookingDto, UpdateBookingDto } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class BookingModel {
  static async create(data: CreateBookingDto): Promise<Booking> {
    const bookingNumber = `VM${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const id = uuidv4();
    const totalAmount = this.calculateTotalAmount(data);
    const documentsJson = JSON.stringify(data.documents || []);

    await db.run(
      `
      INSERT INTO bookings (
        id, booking_number, deceased_name, deceased_age, deceased_gender,
        death_type, cremation_method, contact_name, relationship, phone,
        email, address, vehicle_type, vehicle_needed_now, priest_service,
        vip_service, preferred_date, preferred_time_slot, documents,
        total_amount, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `,
      [
        id,
        bookingNumber,
        data.deceasedName,
        data.deceasedAge,
        data.deceasedGender,
        data.deathType,
        data.cremationMethod,
        data.contactName,
        data.relationship || null,
        data.phone,
        data.email || null,
        data.address,
        data.vehicleType || null,
        data.vehicleNeededNow ? 1 : 0,
        data.priestService || 'none',
        data.vipService ? 1 : 0,
        data.preferredDate,
        data.preferredTimeSlot,
        documentsJson,
        totalAmount,
        'pending',
      ]
    );

    const newBooking = await db.get<Record<string, unknown>>('SELECT * FROM bookings WHERE id = $1', [id]);
    return this.mapRowToBooking(newBooking!);
  }

  static async findById(id: string): Promise<Booking | null> {
    const row = await db.get<Record<string, unknown>>('SELECT * FROM bookings WHERE id = $1', [id]);
    return row ? this.mapRowToBooking(row) : null;
  }

  static async findByBookingNumber(bookingNumber: string): Promise<Booking | null> {
    const result = await db.get<Record<string, unknown>>(
      'SELECT * FROM bookings WHERE booking_number = $1',
      [bookingNumber]
    );
    return result ? this.mapRowToBooking(result) : null;
  }

  static async findByPhone(phone: string): Promise<Booking[]> {
    const rows = await db.all<Record<string, unknown>>(
      'SELECT * FROM bookings WHERE phone = $1 ORDER BY created_at DESC',
      [phone]
    );
    return rows.map((row) => this.mapRowToBooking(row));
  }

  static async findAll(
    limit: number = 50,
    offset: number = 0,
    status?: string,
    search?: string
  ): Promise<{ bookings: Booking[]; count: number }> {
    let query = 'SELECT * FROM bookings';
    let countQuery = 'SELECT COUNT(*)::int as count FROM bookings';
    const conditions: string[] = [];
    const values: (string | number)[] = [];
    let paramCount = 1;

    if (status && status !== 'all') {
      conditions.push(`status = $${paramCount++}`);
      values.push(status);
    }

    if (search) {
      conditions.push(`(booking_number ILIKE $${paramCount} OR phone LIKE $${paramCount})`);
      paramCount++;
      values.push(`%${search}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
      countQuery += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount++} OFFSET $${paramCount++}`;
    values.push(limit, offset);

    const countValues = values.slice(0, values.length - 2);
    const [bookingsRows, countResult] = await Promise.all([
      db.all<Record<string, unknown>>(query, values),
      db.get<{ count: number }>(countQuery, countValues),
    ]);

    const bookings = bookingsRows.map((row) => this.mapRowToBooking(row));
    const totalCount = countResult?.count ?? 0;
    return { bookings, count: totalCount };
  }

  static async update(id: string, data: UpdateBookingDto): Promise<Booking | null> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (data.status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(data.status);
    }
    if (data.confirmedDate !== undefined) {
      updates.push(`confirmed_date = $${paramCount++}`);
      values.push(data.confirmedDate);
    }
    if (data.confirmedTime !== undefined) {
      updates.push(`confirmed_time = $${paramCount++}`);
      values.push(data.confirmedTime);
    }
    if (data.paymentStatus !== undefined) {
      updates.push(`payment_status = $${paramCount++}`);
      values.push(data.paymentStatus);
    }
    if (data.paymentMethod !== undefined) {
      updates.push(`payment_method = $${paramCount++}`);
      values.push(data.paymentMethod);
    }
    if (data.paymentId !== undefined) {
      updates.push(`payment_id = $${paramCount++}`);
      values.push(data.paymentId);
    }
    if (data.notes !== undefined) {
      updates.push(`notes = $${paramCount++}`);
      values.push(data.notes);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);
    const setClause = updates.join(', ');
    const result = await db.run(
      `UPDATE bookings SET ${setClause} WHERE id = $${paramCount}`,
      values
    );

    if (result.rowCount === 0) return null;
    return this.findById(id);
  }

  static async delete(id: string): Promise<boolean> {
    const result = await db.run('DELETE FROM bookings WHERE id = $1', [id]);
    return result.rowCount > 0;
  }

  static async getByDateRange(startDate: string, endDate: string): Promise<Booking[]> {
    const rows = await db.all<Record<string, unknown>>(
      `SELECT * FROM bookings 
       WHERE preferred_date BETWEEN $1 AND $2 
       ORDER BY preferred_date, preferred_time_slot`,
      [startDate, endDate]
    );
    return rows.map((row) => this.mapRowToBooking(row));
  }

  private static calculateTotalAmount(data: CreateBookingDto): number {
    let total = 0;
    if (data.cremationMethod === 'traditional') {
      total += 5000;
    } else {
      total += 8000;
    }
    if (data.vehicleType === 'ambulance') total += 2000;
    else if (data.vehicleType === 'ac-ambulance') total += 3500;
    else if (data.vehicleType === 'hearse') total += 5000;
    if (data.priestService === 'basic') total += 3000;
    else if (data.priestService === 'full') total += 7000;
    if (data.vipService) total += 10000;
    return total;
  }

  private static mapRowToBooking(row: Record<string, unknown>): Booking {
    return {
      id: row.id as string,
      bookingNumber: row.booking_number as string,
      deceasedName: row.deceased_name as string,
      deceasedAge: row.deceased_age as number,
      deceasedGender: row.deceased_gender as Booking['deceasedGender'],
      deathType: row.death_type as Booking['deathType'],
      cremationMethod: row.cremation_method as Booking['cremationMethod'],
      contactName: row.contact_name as string,
      relationship: row.relationship as string,
      phone: row.phone as string,
      email: row.email as string | undefined,
      address: row.address as string,
      vehicleType: row.vehicle_type as Booking['vehicleType'],
      vehicleNeededNow: row.vehicle_needed_now === 1,
      priestService: row.priest_service as Booking['priestService'],
      vipService: row.vip_service === 1,
      preferredDate: row.preferred_date as string,
      preferredTimeSlot: row.preferred_time_slot as string,
      confirmedDate: row.confirmed_date as string | undefined,
      confirmedTime: row.confirmed_time as string | undefined,
      documents: JSON.parse((row.documents as string) || '[]'),
      totalAmount: parseFloat(String(row.total_amount)),
      paymentStatus: row.payment_status as Booking['paymentStatus'],
      paymentMethod: row.payment_method as string | undefined,
      paymentId: row.payment_id as string | undefined,
      status: row.status as Booking['status'],
      notes: row.notes as string | undefined,
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
