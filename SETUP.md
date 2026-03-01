# Setup Guide - Mahaprasthanam Project

Complete setup guide for both frontend and backend.

## Prerequisites

- Node.js (v18 or higher)
- SQLite (automatically created)
- MongoDB (running instance, e.g., local or cloud)
- npm or yarn

## Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Database setup:**
   - SQLite database file `database.sqlite` will be automatically created in the `backend/` directory on first run.
   - Ensure your MongoDB instance is running and accessible via `MONGODB_URI`.

4. **Configure environment variables:**
Create a `.env` file in the `backend` directory:
```env
PORT=3001
NODE_ENV=development

DATABASE_URL=./database.sqlite # Path to your SQLite database file
MONGODB_URI=mongodb://localhost:27017/mahaprasthanam_docs # MongoDB connection string for GridFS

JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

MAX_FILE_SIZE=5242880 # Max file size for uploads in bytes (5MB)

FRONTEND_URL=http://localhost:5173

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com # Your Gmail address
SMTP_PASS=your-app-password # Generated app password for Gmail
```

5. **Start the backend server:**
```bash
npm run dev
```

The server will start on `http://localhost:3001` and automatically create database tables on first run.

## Frontend Setup

1. **Navigate to project root:**
```bash
cd ..
```

2. **Install dependencies (if not already done):**
```bash
npm install
```

3. **Configure API URL (optional):**
Create a `.env` file in the root directory:
```env
VITE_API_URL=http://localhost:3001/api
```

4. **Start the frontend development server:**
```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (or the next available port).

## Testing the Setup

1. **Backend Health Check:**
```bash
curl http://localhost:3001/api/health
```

2. **Create a Test Booking:**
Visit `http://localhost:5173/booking` and fill out the booking form.

3. **Check Backend Logs:**
The backend console will show all API requests and database operations.

## Project Structure

```
.
├── backend/              # Backend API server
│   ├── src/
│   │   ├── config/      # Database (SQLite, MongoDB) and app config
│   │   ├── controllers/ # Request handlers
│   │   ├── middleware/  # Express middleware
│   │   ├── models/      # Database models
│   │   ├── routes/      # API routes
│   │   ├── types/       # TypeScript types
│   │   ├── utils/       # Utility functions
│   │   └── server.ts    # Main server file
│   ├── database.sqlite  # SQLite database file (gitignored)
│   └── package.json
├── src/                 # Frontend React app
│   ├── components/      # React components
│   ├── lib/            # Utilities (API client)
│   ├── pages/          # Page components
│   └── ...
└── package.json
```

## API Endpoints

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - List all bookings
- `GET /api/bookings/:id` - Get booking by ID
- `GET /api/bookings/number/:bookingNumber` - Get by booking number
- `GET /api/bookings/phone/:phone` - Get bookings by phone
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments/:id` - Get payment
- `GET /api/payments/booking/:bookingId` - Get payments for booking

### Documents
- `POST /api/documents/upload` - Upload documents (multipart/form-data, stores in GridFS)
- `GET /api/documents/:fileId` - Retrieve a document from GridFS
- `DELETE /api/documents/:fileId` - Delete a document from GridFS

## Troubleshooting

### Database Connection Issues
- Ensure the `database.sqlite` file is not corrupted.
- Check file permissions for the `database.sqlite` file and its parent directory.
- Ensure MongoDB is running and accessible via `MONGODB_URI`.

### Port Already in Use
- Change `PORT` in backend `.env`
- Update `VITE_API_URL` in frontend `.env` accordingly

### CORS Errors
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check browser console for specific CORS error messages

## Production Deployment

### Backend
1. Build: `npm run build`
2. Start: `npm start`
3. Use process manager like PM2: `pm2 start dist/server.js`

### Frontend
1. Build: `npm run build`
2. Serve the `dist` folder with a web server (nginx, Apache, etc.)

## Support

For issues or questions, check the README files in respective directories.
