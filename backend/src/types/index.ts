export interface Booking {
  id: string;
  bookingNumber: string;
  // Deceased Information
  deceasedName: string;
  deceasedAge: number;
  deceasedGender: 'male' | 'female' | 'other';
  deathType: 'natural' | 'accidental' | 'hospital';
  cremationMethod: 'traditional' | 'electric';
  
  // Contact Information
  contactName: string;
  relationship: string;
  phone: string;
  email?: string;
  address: string;
  
  // Services
  vehicleType?: 'ambulance' | 'ac-ambulance' | 'hearse';
  vehicleNeededNow: boolean;
  priestService?: 'none' | 'basic' | 'full';
  vipService?: boolean;
  
  // Scheduling
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedDate?: string;
  confirmedTime?: string;
  
  // Documents - now stores GridFS file IDs
  documents?: string[]; 
  
  // Payment
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  paymentMethod?: string;
  paymentId?: string;
  
  // Status
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingDto {
  deceasedName: string;
  deceasedAge: number;
  deceasedGender: 'male' | 'female' | 'other';
  deathType: 'natural' | 'accidental' | 'hospital';
  cremationMethod: 'traditional' | 'electric';
  contactName: string;
  relationship: string;
  phone: string;
  email?: string;
  address: string;
  vehicleType?: 'ambulance' | 'ac-ambulance' | 'hearse';
  vehicleNeededNow: boolean;
  priestService?: 'none' | 'basic' | 'full';
  vipService?: boolean;
  preferredDate: string;
  preferredTimeSlot: string;
  documents?: string[];
}

export interface UpdateBookingDto {
  status?: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  confirmedDate?: string;
  confirmedTime?: string;
  paymentStatus?: 'pending' | 'partial' | 'paid' | 'refunded';
  paymentMethod?: string;
  paymentId?: string;
  notes?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentGateway: string;
  transactionId?: string;
  status: 'pending' | 'success' | 'failed' | 'refunded';
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'staff' | 'user';
  createdAt: Date;
  updatedAt: Date;
}
