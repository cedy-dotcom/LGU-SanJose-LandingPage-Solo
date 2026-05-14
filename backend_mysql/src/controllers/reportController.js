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
          user: { select: { id: true, username: true, fullname: true } },
          comments: {
            include: {
              user: { select: { id: true, username: true, fullname: true } },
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
        user: { select: { id: true, username: true, fullname: true } },
        comments: {
          include: {
            user: { select: { id: true, username: true, fullname: true } },
            admin: { select: { id: true, username: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Normalize comments so admin comments include admin info in `admin` and do not show owner as user
    const normalized = {
      ...report,
      comments: (report.comments || []).map((c) => {
        if (c.isAdmin) {
          return {
            ...c,
            user: null,
            admin: c.admin || { id: 'admin', username: 'Admin' },
          };
        }
        return c;
      }),
    };

    res.status(200).json({ success: true, data: normalized });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch report', error: error.message });
  }
};

// Create new report
export const createReport = async (req, res) => {
  try {
    // Debug: log incoming data
    console.log('Creating report with data:', {
      body: req.body,
      userId: req.userId,
      user: req.user,
    });

    const validation = validateCreateReport(req.body);

    if (!validation.success) {
      const errors = validation.error.flatten().fieldErrors;
      console.error('Validation errors:', errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors,
        receivedData: req.body,
      });
    }

    const { title, description, category, photos } = validation.data;
    const userId = req.userId; // Get userId from authenticated user via middleware

    const report = await prisma.reports.create({
      data: {
        title,
        description,
        category,
        photos: photos || null,
        userId,
      },
      include: {
        user: { select: { id: true, username: true, fullname: true } },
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

    if (report.userId !== req.userId && req.user.fullname) {
      // User is not the owner, and they're a regular user (have fullname), so deny
      return res.status(403).json({ success: false, message: 'Not authorized to update this report' });
    }

    const updatedReport = await prisma.reports.update({
      where: { id },
      data: validation.data,
      include: {
        user: { select: { id: true, username: true, fullname: true } },
        comments: {
          include: {
            user: { select: { id: true, username: true, fullname: true } },
            admin: { select: { id: true, username: true } },
          },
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

    if (report.userId !== req.userId && req.user.fullname) {
      // User is not the owner, and they're a regular user (have fullname), so deny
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
    const isAdmin = !req.user?.fullname; // Admin users don't have fullname

    // Debug: log who is making the comment
    console.log('addComment invoked by:', { reqUser: req.user, reqUserId: req.userId, isAdmin });

    // Create comment: if admin, set adminId and ensure userId is null; if user, set userId
    const commentData = isAdmin
      ? { message, isAdmin: true, reportId: id, adminId: req.userId, userId: null }
      : { message, isAdmin: false, reportId: id, userId: req.userId, adminId: null };

    const comment = await prisma.reportComment.create({
      data: commentData,
      include: {
        user: { select: { id: true, username: true, fullname: true } },
        admin: { select: { id: true, username: true } },
      },
    });

    console.log('addComment created comment:', comment);

    const responseComment = comment;

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) {
      emitCommentAdded(io, id, { ...responseComment, reportId: id });
    }

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: responseComment,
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
          user: { select: { id: true, username: true, fullname: true } },
          admin: { select: { id: true, username: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.reportComment.count({ where: { reportId: id } }),
    ]);

    const formattedComments = comments.map(comment => {
      if (comment.isAdmin) {
        return {
          ...comment,
          user: null,
          admin: comment.admin || { id: 'admin', username: 'Admin' },
        };
      }
      return comment;
    });

    res.status(200).json({
      success: true,
      data: formattedComments,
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

    if (comment.userId !== req.userId && req.user.fullname) {
      // User is not the comment author, and they're a regular user (have fullname), so deny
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
    const userId = req.userId;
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
          user: { select: { id: true, username: true, fullname: true } },
          comments: {
            include: {
              user: { select: { id: true, username: true, fullname: true } },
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
