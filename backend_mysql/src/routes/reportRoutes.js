import express from 'express';
import { protectRoutes } from '../middlewares/authMiddlewares.js';
import { protectUserRoutes } from '../middlewares/authMiddlewares.js';
import { protectAdminOrUser } from '../middlewares/authMiddlewares.js';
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
router.post('/', protectUserRoutes, createReport);
router.post('/:id/comments', protectAdminOrUser, addComment);

// Generic routes (must come after specific routes)
router.get('/:id', getReportById);
router.get('/:id/comments', getReportComments);

// Routes for admin or user (admin can do all, user can only do their own)
router.put('/:id', protectAdminOrUser, updateReport);
router.delete('/:id', protectAdminOrUser, deleteReport);

// Admin or user protected routes (comment author or admin can delete)
router.delete('/:id/comments/:commentId', protectAdminOrUser, deleteComment);

export default router;
