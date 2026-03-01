import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Grid from 'gridfs-stream';
import conn from '../config/mongodb';

let gfs: Grid.gfs;
conn.once('open', () => {
  gfs = Grid(conn.db, mongoose.mongo);
  gfs.collection('uploads'); // Match bucketName in multer-gridfs-storage
});

export class DocumentController {
  static async getFile(req: Request, res: Response) {
    try {
      if (!gfs) {
        return res.status(500).json({ error: 'GridFS not initialized' });
      }

      const file = await gfs.files.findOne({ _id: new mongoose.Types.ObjectId(req.params.fileId) });

      if (!file || file.length === 0) {
        return res.status(404).json({ error: 'No file exists' });
      }

      // Set headers for file download
      res.set('Content-Type', file.contentType || 'application/octet-stream');
      res.set('Content-Disposition', `inline; filename="${file.filename}"`);

      // Stream the file from GridFS to the response
      const readstream = gfs.createReadStream(file.filename);
      readstream.pipe(res);
    } catch (error: any) {
      console.error('Error retrieving file from GridFS:', error);
      res.status(500).json({ error: 'Failed to retrieve file', details: error.message });
    }
  }

  static async deleteFile(req: Request, res: Response) {
    try {
      if (!gfs) {
        return res.status(500).json({ error: 'GridFS not initialized' });
      }

      await gfs.remove({ _id: req.params.fileId, root: 'uploads' });
      res.json({ success: true, message: 'File deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting file from GridFS:', error);
      res.status(500).json({ error: 'Failed to delete file', details: error.message });
    }
  }
}

