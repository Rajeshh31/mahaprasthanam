import db from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface CreatePaymentInput {
  booking_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_gateway: string;
  transaction_id?: string;
  status: string;
}

export class PaymentModel {
  static async create(data: CreatePaymentInput): Promise<void> {
    const id = uuidv4();
    await db.run(
      `INSERT INTO payments (id, booking_id, amount, currency, payment_method, payment_gateway, transaction_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)`,
      [
        id,
        data.booking_id,
        data.amount,
        data.currency,
        data.payment_method,
        data.payment_gateway,
        data.transaction_id ?? null,
        data.status,
      ]
    );
  }
}
