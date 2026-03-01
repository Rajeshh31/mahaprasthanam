import { z } from 'zod';

export const createBookingSchema = z.object({
  deceasedName: z.string().min(1, 'Deceased name is required'),
  deceasedAge: z.number().int().positive().max(150),
  deceasedGender: z.enum(['male', 'female', 'other']),
  deathType: z.enum(['natural', 'accidental', 'hospital']),
  cremationMethod: z.enum(['traditional', 'electric']),
  contactName: z.string().min(1, 'Contact name is required'),
  relationship: z.string().optional(),
  phone: z.string().regex(/^[0-9]{10}$/, 'Invalid phone number'),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().min(1, 'Address is required'),
  vehicleType: z.enum(['ambulance', 'ac-ambulance', 'hearse']).optional(),
  vehicleNeededNow: z.boolean(),
  priestService: z.enum(['none', 'basic', 'full']).optional(),
  vipService: z.boolean().optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  preferredTimeSlot: z.string().min(1, 'Time slot is required'),
  documents: z.array(z.string()).optional(),
});

export const updateBookingSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled']).optional(),
  confirmedDate: z.string().optional(),
  confirmedTime: z.string().optional(),
  paymentStatus: z.enum(['pending', 'partial', 'paid', 'refunded']).optional(),
  notes: z.string().optional(),
});

export const createPaymentSchema = z.object({
  bookingId: z.string().uuid('Invalid booking ID'),
  amount: z.number().positive('Amount must be positive'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  paymentGateway: z.string().optional(),
  transactionId: z.string().optional(),
});

