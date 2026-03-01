const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface CreateBookingData {
  deceasedName: string;
  deceasedAge: number;
  deceasedGender: 'male' | 'female' | 'other';
  deathType: 'natural' | 'accidental' | 'hospital';
  cremationMethod: 'traditional' | 'electric';
  contactName: string;
  relationship?: string;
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

export interface Booking {
  id: string;
  bookingNumber: string;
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
  confirmedDate?: string;
  confirmedTime?: string;
  documents?: string[];
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  paymentMethod?: string;
  paymentId?: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    isAdminRoute: boolean = false
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem("admin_token");

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (isAdminRoute && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      headers,
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Booking endpoints
  async createBooking(data: CreateBookingData) {
    return this.request<{ success: boolean; data: Booking; message: string }>(
      '/bookings',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  async getBooking(id: string) {
    return this.request<{ success: boolean; data: Booking }>(`/bookings/${id}`, {}, true);
  }

  async getBookingByNumber(bookingNumber: string) {
    return this.request<{ success: boolean; data: Booking }>(
      `/bookings/number/${bookingNumber}`,
      {},
      true
    );
  }

  async getBookingsByPhone(phone: string) {
    return this.request<{ success: boolean; data: Booking[]; count: number }>(
      `/bookings/phone/${phone}`,
      {},
      true
    );
  }

  async getAllBookings(limit: number = 10, offset: number = 0) {
    return this.request<{ success: boolean; data: Booking[]; count: number }>(
      `/bookings?limit=${limit}&offset=${offset}`,
      {},
      true
    );
  }

  async updateBooking(id: string, data: Partial<Booking>) {
    return this.request<{ success: boolean; data: Booking; message: string }>(
      `/bookings/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
      true
    );
  }

  // Document upload
  async uploadDocuments(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('documents', file);
    });

    return this.request<{ success: boolean; files: string[]; count: number }>(
      '/documents/upload',
      {
        method: 'POST',
        headers: {}, // Let browser set Content-Type for FormData
        body: formData,
      }
    );
  }

  async getDocumentUrl(fileId: string): Promise<string> {
    return `${API_BASE_URL}/documents/${fileId}`;
  }

  async deleteDocument(fileId: string) {
    return this.request<{ success: boolean; message: string }>(
      `/documents/${fileId}`,
      {
        method: 'DELETE',
      },
      true
    );
  }

  // Payment endpoints
  async createPayment(data: {
    bookingId: string;
    amount: number;
    paymentMethod: string;
    paymentGateway?: string;
    transactionId?: string;
  }) {
    return this.request<{ success: boolean; data: any; message: string }>(
      '/payments',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  async getAllPayments(limit: number = 10, offset: number = 0) {
    return this.request<{ success: boolean; data: any[]; count: number }>(
      `/payments?limit=${limit}&offset=${offset}`,
      {},
      true
    );
  }


  // Admin authentication
  async adminLogin(email: string, password: string) {
    return this.request<{ success: boolean; token: string; user: { id: string; name: string; email: string; role: string } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  }

  // Admin dashboard metrics
  async getDashboardMetrics() {
    return this.request<{ success: boolean; data: { totalBookings: number; bookingsByStatus: Record<string, number>; totalPayments: number; totalFilesSize: number } }>(
      '/dashboard-metrics',
      {},
      true
    );
  }

  // Admin-specific booking endpoints
  async getAllBookingsAdmin(limit: number = 10, offset: number = 0, status?: string, search?: string) {
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });
    if (status) queryParams.append("status", status);
    if (search) queryParams.append("search", search);

    return this.request<{ success: boolean; data: Booking[]; count: number }>(
      `/bookings?${queryParams.toString()}`,
      {},
      true // This is an admin route
    );
  }

  async getBookingAdmin(id: string) {
    return this.request<{ success: boolean; data: Booking }>(`/bookings/${id}`, {}, true);
  }

  async updateBookingAdmin(id: string, data: Partial<Booking>) {
    return this.request<{ success: boolean; data: Booking; message: string }>(
      `/bookings/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
      true
    );
  }

  async deleteBookingAdmin(id: string) {
    return this.request<{ success: boolean; message: string }>(
      `/bookings/${id}`,
      {
        method: 'DELETE',
      },
      true
    );
  }

  // Admin-specific payment endpoints
  async getAllPaymentsAdmin(limit: number = 10, offset: number = 0) {
    const query = new URLSearchParams({ limit: limit.toString(), offset: offset.toString() }).toString();
    return this.request<{ success: boolean; data: any[]; count: number }>(
      `/payments?${query}`,
      {},
      true
    );
  }

  // Razorpay payment gateway endpoints
  async createRazorpayOrder(bookingId: string, amount: number) {
    return this.request<{ success: boolean; orderId: string; amount: number; currency: string }>(
      '/razorpay/order',
      {
        method: 'POST',
        body: JSON.stringify({ bookingId, amount }),
      }
    );
  }

  async verifyRazorpayPayment(
    orderId: string,
    paymentId: string,
    signature: string,
    bookingId: string
  ) {
    return this.request<{ success: boolean; message: string }>(
      '/razorpay/verify',
      {
        method: 'POST',
        body: JSON.stringify({ orderId, paymentId, signature, bookingId }),
      }
    );
  }
}

export const apiClient = new ApiClient();
