import { prisma } from '../config/db.js';
import { validateCreateReport, validateUpdateReport, validateUpdateReportStatus, validateAddComment } from '../validation/reportValidation.js';
import {
  emitReportCreated,
  emitReportUpdated,
  emitReportDeleted,
  emitCommentAdded,
  emitCommentDeleted,
} from '../socket/reportSocket.js';

// Get all reports with pagination and filtering
export const getAllReports = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const whereClause = {};
    
    // Sanitize and validate status filter
    const sanitizedStatus = status ? String(status).trim() : '';
    if (sanitizedStatus && sanitizedStatus !== '' && ['PENDING', 'IN_PROGRESS', 'RESOLVED'].includes(sanitizedStatus)) {
      whereClause.status = sanitizedStatus;
    }
    
    // Sanitize and validate category filter
    const sanitizedCategory = category ? String(category).trim() : '';
    const validCategories = ['INFRASTRUCTURE', 'UTILITIES', 'SANITATION', 'PUBLIC_SAFETY', 'HUMAN_SERVICES', 'ENVIRONMENT', 'TRANSPORTATION', 'GOVERNMENT_SERVICES', 'EMERGENCY', 'OTHER'];
    if (sanitizedCategory && sanitizedCategory !== '' && validCategories.includes(sanitizedCategory)) {
      whereClause.category = sanitizedCategory;
    }

    const [reports, total, pendingCount, inProgressCount, resolvedCount] = await Promise.all([
      prisma.reports.findMany({
        where: whereClause,
        include: {
          user: { select: { id: true, username: true } },
          comments: {
            include: {
              user: { select: { id: true, username: true } },
              admin: { select: { id: true, username: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.reports.count({ where: whereClause }),
      prisma.reports.count({ where: { status: 'PENDING' } }),
      prisma.reports.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.reports.count({ where: { status: 'RESOLVED' } }),
    ]);

    res.status(200).json({
      success: true,
      data: reports,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
      statusCounts: {
        PENDING: pendingCount,
        IN_PROGRESS: inProgressCount,
        RESOLVED: resolvedCount,
      },
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch reports', error: error.message });
  }
};

// Get single report by ID
export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await prisma.reports.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, fullName: true } },
        comments: {
          include: {
            user: { select: { id: true, username: true, fullName: true } },
            admin: { select: { id: true, username: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch report', error: error.message });
  }
};

// Create new report
export const createReport = async (req, res) => {
  try {
    const validation = validateCreateReport(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { title, description, category } = validation.data;
    const userId = req.user.id;
    
    // Validate and handle multiple photos from req.files
    const photoFiles = req.files?.filter(f => f.mimetype.startsWith('image/')) || [];
    
    if (photoFiles.length > 5) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 5 photos allowed',
      });
    }
    
    // Check for invalid file types
    const invalidFiles = req.files?.filter(f => !f.mimetype.startsWith('image/')) || [];
    if (invalidFiles.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Only image files are allowed',
      });
    }
    
    // Store photos as JSON array of paths
    const photos = photoFiles.length > 0 
      ? JSON.stringify(photoFiles.map(f => `/uploads/${f.filename}`))
      : null;

    const report = await prisma.reports.create({
      data: {
        title,
        description,
        category,
        photos,
        userId,
      },
      include: {
        user: { select: { id: true, username: true, fullName: true } },
        comments: true,
      },
    });

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitReportCreated(io, report);
    }

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: report,
    });
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ success: false, message: 'Failed to create report', error: error.message });
  }
};

// Update report
export const updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const validation = validateUpdateReport(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const report = await prisma.reports.findUnique({ where: { id } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    if (report.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this report' });
    }

    const updatedReport = await prisma.reports.update({
      where: { id },
      data: validation.data,
      include: {
        user: { select: { id: true, username: true, fullName: true } },
        comments: {
          include: { user: { select: { id: true, username: true, fullName: true } } },
        },
      },
    });

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitReportUpdated(io, id, updatedReport);
    }

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: updatedReport,
    });
  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({ success: false, message: 'Failed to update report', error: error.message });
  }
};

// Delete report
export const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await prisma.reports.findUnique({ where: { id } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    if (report.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this report' });
    }

    await prisma.reports.delete({ where: { id } });

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitReportDeleted(io, id);
    }

    res.status(200).json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({ success: false, message: 'Failed to delete report', error: error.message });
  }
};

// Add comment to report
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const validation = validateAddComment(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const report = await prisma.reports.findUnique({ where: { id } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const { message } = validation.data;
    const isAdmin = req.user.role === 'admin';

    const authorData = {};
    if (isAdmin) {
      authorData.adminId = req.userId || req.user?.id;
    } else {
      authorData.userId = req.userId || req.user?.id;
    }

    const comment = await prisma.reportComment.create({
      data: {
        message,
        isAdmin,
        reportId: id,
        ...authorData,
      },
      include: {
        user: { select: { id: true, username: true, fullName: true } },
        admin: { select: { id: true, username: true } },
      },
    });

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitCommentAdded(io, id, { ...comment, reportId: id });
    }

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment,
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ success: false, message: 'Failed to add comment', error: error.message });
  }
};

// Get comments for a report
export const getReportComments = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const report = await prisma.reports.findUnique({ where: { id } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const [comments, total] = await Promise.all([
      prisma.reportComment.findMany({
        where: { reportId: id },
        include: {
          user: { select: { id: true, username: true, fullName: true } },
          admin: { select: { id: true, username: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.reportComment.count({ where: { reportId: id } }),
    ]);

    res.status(200).json({
      success: true,
      data: comments,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch comments', error: error.message });
  }
};

// Delete comment
export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    const comment = await prisma.reportComment.findUnique({ where: { id: commentId } });

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await prisma.reportComment.delete({ where: { id: commentId } });

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitCommentDeleted(io, id, commentId);
    }

    res.status(200).json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ success: false, message: 'Failed to delete comment', error: error.message });
  }
};

// Get user's reports
export const getUserReports = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, category, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const whereClause = { userId };
    
    // Sanitize and validate status filter
    const sanitizedStatus = status ? String(status).trim() : '';
    if (sanitizedStatus && sanitizedStatus !== '' && ['PENDING', 'IN_PROGRESS', 'RESOLVED'].includes(sanitizedStatus)) {
      whereClause.status = sanitizedStatus;
    }
    
    // Sanitize and validate category filter
    const sanitizedCategory = category ? String(category).trim() : '';
    const validCategories = ['INFRASTRUCTURE', 'UTILITIES', 'SANITATION', 'PUBLIC_SAFETY', 'HUMAN_SERVICES', 'ENVIRONMENT', 'TRANSPORTATION', 'GOVERNMENT_SERVICES', 'EMERGENCY', 'OTHER'];
    if (sanitizedCategory && sanitizedCategory !== '' && validCategories.includes(sanitizedCategory)) {
      whereClause.category = sanitizedCategory;
    }

    const [reports, total] = await Promise.all([
      prisma.reports.findMany({
        where: whereClause,
        include: {
          user: { select: { id: true, username: true } },
          comments: {
            include: {
              user: { select: { id: true, username: true, fullName: true } },
              admin: { select: { id: true, username: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.reports.count({ where: whereClause }),
    ]);

    res.status(200).json({
      success: true,
      data: reports,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching user reports:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch reports', error: error.message });
  }
};
