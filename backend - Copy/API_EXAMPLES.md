# API Usage Examples

## Create a Booking

```bash
curl -X POST http://localhost:3001/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "deceasedName": "John Doe",
    "deceasedAge": 75,
    "deceasedGender": "male",
    "deathType": "natural",
    "cremationMethod": "traditional",
    "contactName": "Jane Doe",
    "relationship": "Daughter",
    "phone": "9876543210",
    "email": "jane@example.com",
    "address": "123 Main Street, City, State, 123456",
    "vehicleType": "ambulance",
    "vehicleNeededNow": true,
    "priestService": "basic",
    "vipService": false,
    "preferredDate": "2024-02-15",
    "preferredTimeSlot": "10am",
    "documents": []
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "bookingNumber": "VM1234567890",
    "deceasedName": "John Doe",
    "totalAmount": 10000,
    "status": "pending",
    "paymentStatus": "pending",
    "documents": []
  },
  "message": "Booking created successfully"
}
```

## Get Booking by ID

```bash
curl http://localhost:3001/api/bookings/{booking-id}
```

## Get Booking by Booking Number

```bash
curl http://localhost:3001/api/bookings/number/VM1234567890
```

## Get Bookings by Phone Number

```bash
curl http://localhost:3001/api/bookings/phone/9876543210
```

## Get Bookings by Date Range

```bash
curl "http://localhost:3001/api/bookings/date-range?startDate=2024-02-01&endDate=2024-02-28"
```

## Update Booking Status

```bash
curl -X PATCH http://localhost:3001/api/bookings/{booking-id} \
  -H "Content-Type: application/json" \
  -d '{
    "status": "confirmed",
    "confirmedDate": "2024-02-15",
    "confirmedTime": "10:00:00",
    "notes": "Confirmed with family"
  }'
```

## Create Payment

```bash
curl -X POST http://localhost:3001/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "bookingId": "booking-uuid",
    "amount": 10000,
    "paymentMethod": "online",
    "paymentGateway": "razorpay",
    "transactionId": "txn_123456789"
  }'
```

## Upload Documents

```bash
curl -X POST http://localhost:3001/api/documents/upload \
  -F "documents=@/path/to/death-certificate.pdf" \
  -F "documents=@/path/to/aadhaar.jpg"
```

**Response:**
```json
{
  "success": true,
  "message": "Files uploaded successfully",
  "files": [
    "65d7e5e7f1a3b4c5d6e7f8a9",
    "65d7e5e7f1a3b4c5d6e7f8b0"
  ],
  "count": 2
}
```

## Retrieve a Document from GridFS

```bash
curl http://localhost:3001/api/documents/{file-id} --output retrieved-file.pdf
```

## Delete a Document from GridFS

```bash
curl -X DELETE http://localhost:3001/api/documents/{file-id}
```

## Get All Bookings (with pagination)

```bash
curl "http://localhost:3001/api/bookings?limit=10&offset=0"
```

## Delete Booking

```bash
curl -X DELETE http://localhost:3001/api/bookings/{booking-id}
```

## Health Check

```bash
curl http://localhost:3001/api/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-02-08T09:00:00.000Z",
  "service": "Mahaprasthanam API",
  "mongodb": "connected" # Will show 'disconnected' if MongoDB is not running
}
```

### Database Schema

(SQLite database file: `backend/database.sqlite`)

**Bookings Table:** Complete booking information including deceased details, contact info, services, scheduling, and payment status. The `documents` field stores an array of GridFS file IDs.

**Payments Table:** Payment records linked to bookings with transaction details.

**Users Table:** Admin/staff user accounts (for future authentication).