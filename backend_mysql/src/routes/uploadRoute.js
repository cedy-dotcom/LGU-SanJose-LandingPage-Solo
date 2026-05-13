import express from 'express';
import { upload } from '../middlewares/uploadMiddlewares.js';
import { uploadFiles } from '../controllers/uploadController.js';

const router = express.Router();

// Public upload endpoint for reports and other features
router.post('/', upload.array('files', 5), uploadFiles);

export default router;
