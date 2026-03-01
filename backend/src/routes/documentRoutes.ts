import { Router, Request, Response } from 'express';
import { uploadMultiple } from '../middleware/upload';
import { DocumentController } from '../controllers/documentController';

const router = Router();

// Upload documents
router.post('/upload', uploadMultiple, (req: Request, res: Response) => {
  try {
    if (!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const files = Array.isArray(req.files) ? req.files : [req.files];
    // Multer-GridFS-Storage attaches file info to req.files
    const fileIds = files.map((file: Express.Multer.File) => (file as any).id); // GridFS file ID

    res.json({
      success: true,
      message: 'Files uploaded successfully',
      files: fileIds, // Send back GridFS file IDs
      count: fileIds.length,
    });
  } catch (error: any) {
    // Ensure error handling middleware is properly used or handled here
    res.status(500).json({ error: 'File upload failed', details: error.message });
  }
});

// Retrieve a document from GridFS
router.get('/:fileId', DocumentController.getFile);
router.delete('/:fileId', DocumentController.deleteFile);

export default router;
