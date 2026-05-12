import express from 'express';
import { protectRoutes } from '../middlewares/authMiddlewares.js';
import { protectUserRoutes } from '../middlewares/authMiddlewares.js';
import { protectAdminOrUser } from '../middlewares/authMiddlewares.js';
import { upload } from '../middlewares/uploadMiddlewares.js';
import {
  getAllReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
  addComment,
  getReportComments,
  deleteComment,
  getUserReports,
} from '../controllers/reportController.js';

const router = express.Router();

// Public routes
router.get('/', getAllReports);

// User protected routes (for citizens) - specific routes before generic ones
router.get('/user/my-reports', protectUserRoutes, getUserReports);
router.post('/', protectUserRoutes, upload.photosAndFields(), createReport);
router.post('/:id/comments', protectUserRoutes, addComment);

// Generic routes (must come after specific routes)
router.get('/:id', getReportById);
router.get('/:id/comments', getReportComments);

// Routes for admin or user (admin can do all, user can only do their own)
router.put('/:id', protectAdminOrUser, updateReport);
router.delete('/:id', protectAdminOrUser, deleteReport);

// Admin protected routes (for admins only)
router.delete('/:id/comments/:commentId', protectRoutes, deleteComment);

export default router;
