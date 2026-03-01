import multer from 'multer';
import { GridFsStorage } from 'multer-gridfs-storage';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// MongoDB Connection for GridFS
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mahaprasthanam_docs';

// Create a storage object with a given configuration
const storage = new GridFsStorage({
  url: MONGODB_URI,
  file: (req, file) => {
    return new Promise((resolve, reject) => {
      const filename = `${Date.now()}-${file.originalname}`;
      const fileInfo = {
        filename: filename,
        bucketName: 'uploads' // Name of the GridFS bucket
      };
      resolve(fileInfo);
    });
  },
});

// File filter (optional, can also be handled by GridFsStorage or in routes)
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Allow PDF, images, and common document formats
  const allowedMimeTypes = /jpeg|jpg|png|pdf|doc|docx/; // Regex for allowed mimetypes
  if (allowedMimeTypes.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDF, and documents are allowed.'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB default
  },
  fileFilter,
});

// Middleware for single file upload
export const uploadSingle = upload.single('document');

// Middleware for multiple file uploads
export const uploadMultiple = upload.array('documents', 10);

