# Mahaprasthanam Backend API

Backend API server for Vaikunta Mahaprasthanam booking system.

## Features

- ✅ Complete booking management (CRUD operations)
- ✅ Payment processing and tracking
- ✅ Document upload handling
    - ✅ MongoDB GridFS for document storage
    - ✅ Email notifications for booking and payment events
    - ✅ Scheduling and date management
    - ✅ SQLite database integration
    - ✅ TypeScript for type safety
- ✅ RESTful API design
- ✅ Error handling and validation
- ✅ CORS configuration

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite, MongoDB (GridFS for documents)
- **File Upload**: Multer
- **Validation**: Zod

## Prerequisites

- Node.js (v18 or higher)
- SQLite (automatically created)
- MongoDB (running instance, e.g., local or cloud)
- npm or yarn

## Installation

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Set up environment variables:**
Create a `.env` file in the `backend` directory:
```env
PORT=3001
NODE_ENV=development

DATABASE_URL=./database.sqlite # Path to your SQLite database file
MONGODB_URI=mongodb://localhost:27017/mahaprasthanam_docs # MongoDB connection string for GridFS

JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

FRONTEND_URL=http://localhost:5173

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com # Your Gmail address
SMTP_PASS=your-app-password # Generated app password for Gmail
```

3. **Database setup:**
   - SQLite database file `database.sqlite` will be automatically created in the `backend/` directory on first run.
   - Ensure your MongoDB instance is running and accessible via `MONGODB_URI`.

4. **Start the server:**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm run build
npm start
```

The database tables will be automatically created on first run.

## API Endpoints

### Health Check
- `GET /api/health` - Server health status (includes MongoDB connection status)

### Bookings
- `POST /api/bookings` - Create a new booking
- `GET /api/bookings` - Get all bookings (with pagination)
- `GET /api/bookings/:id` - Get booking by ID
- `GET /api/bookings/number/:bookingNumber` - Get booking by booking number
- `GET /api/bookings/phone/:phone` - Get bookings by phone number
- `GET /api/bookings/date-range?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Get bookings by date range
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Payments
- `POST /api/payments` - Create a payment record
- `GET /api/payments/:id` - Get payment by ID
- `GET /api/payments/booking/:bookingId` - Get all payments for a booking
- `PATCH /api/payments/:id/status` - Update payment status

### Documents
- `POST /api/documents/upload` - Upload documents (multipart/form-data, stores in GridFS)
- `GET /api/documents/:fileId` - Retrieve a document from GridFS
- `DELETE /api/documents/:fileId` - Delete a document from GridFS

## Example Requests

### Create Booking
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
    "address": "123 Main St, City",
    "vehicleType": "ambulance",
    "vehicleNeededNow": true,
    "priestService": "basic",
    "vipService": false,
    "preferredDate": "2024-02-15",
    "preferredTimeSlot": "10am"
  }'
```

### Get Booking by Phone
```bash
curl http://localhost:3001/api/bookings/phone/9876543210
```

### Upload Documents
```bash
curl -X POST http://localhost:3001/api/documents/upload \
  -F "documents=@/path/to/file1.pdf" \
  -F "documents=@/path/to/file2.jpg"
```

## Database Schema

### Bookings Table
- Complete booking information including deceased details, contact info, services, scheduling, and payment status

### Payments Table
- Payment records linked to bookings with transaction details

### Users Table
- Admin/staff user accounts (for future authentication)

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database (SQLite, MongoDB) and app configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/       # Express middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── server.ts        # Main server file
├── database.sqlite      # SQLite database file (gitignored)
├── package.json
├── tsconfig.json
└── README.md
```

## Development

The server runs in development mode with `tsx watch` for automatic reloading on file changes.

## Production

1. Build the TypeScript code:
```bash
npm run build
```

2. Start the server:
```bash
npm start
```

## License

ISC

