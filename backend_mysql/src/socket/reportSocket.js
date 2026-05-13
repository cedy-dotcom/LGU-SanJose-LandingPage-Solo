import { prisma } from '../config/db.js';
import { validateAddComment, validateUpdateReportStatus } from '../validation/reportValidation.js';

/**
 * Socket.IO handlers for real-time report operations
 * Follows industry best practices:
 * - Proper error handling and validation
 * - Use of namespaces for organization
 * - Room-based targeted updates
 * - Separation of concerns
 */

export const initializeReportSocket = (io) => {
  // Reports namespace for real-time updates
  const reportsNamespace = io.of('/reports');

  reportsNamespace.use(async (socket, next) => {
    try {
      // Optional: Add authentication middleware here
      // const token = socket.handshake.auth.token;
      // Verify token and attach user to socket
      socket.userId = socket.handshake.auth.userId || 'guest';
      socket.userRole = socket.handshake.auth.userRole || 'user';
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  reportsNamespace.on('connection', (socket) => {
    console.log(`[Reports] User ${socket.userId} connected - ${socket.id}`);

    // ===== CONNECTION EVENTS =====

    /**
     * Join a report room to receive real-time updates for that specific report
     */
    socket.on('join-report', (reportId) => {
      try {
        socket.join(`report:${reportId}`);
        console.log(`[Reports] User ${socket.userId} joined report room: ${reportId}`);

        socket.emit('joined-report', {
          success: true,
          reportId,
          message: `Successfully joined report ${reportId}`,
        });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to join report room',
          error: error.message,
        });
      }
    });

    /**
     * Leave a report room
     */
    socket.on('leave-report', (reportId) => {
      try {
        socket.leave(`report:${reportId}`);
        console.log(`[Reports] User ${socket.userId} left report room: ${reportId}`);

        socket.emit('left-report', {
          success: true,
          reportId,
        });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to leave report room',
          error: error.message,
        });
      }
    });

    /**
     * Join reports list to receive updates for all reports (e.g., status changes, new reports)
     */
    socket.on('join-reports-list', () => {
      try {
        socket.join('reports-list');
        console.log(`[Reports] User ${socket.userId} joined reports list room`);

        socket.emit('joined-reports-list', {
          success: true,
          message: 'Subscribed to reports updates',
        });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to join reports list',
          error: error.message,
        });
      }
    });

    /**
     * Leave reports list
     */
    socket.on('leave-reports-list', () => {
      try {
        socket.leave('reports-list');
        console.log(`[Reports] User ${socket.userId} left reports list room`);

        socket.emit('left-reports-list', { success: true });
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to leave reports list',
          error: error.message,
        });
      }
    });

    // ===== REPORT EVENTS =====

    /**
     * Emit real-time update when a new report is created
     * Called from reportController after creating report
     */
    socket.on('report-created', async (reportData) => {
      try {
        // Broadcast to all connected clients in reports-list room
        reportsNamespace.to('reports-list').emit('new-report', {
          success: true,
          data: reportData,
          timestamp: new Date(),
        });

        console.log(`[Reports] New report created: ${reportData.id}`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast new report',
          error: error.message,
        });
      }
    });

    /**
     * Emit real-time update when a report status changes
     */
    socket.on('report-status-updated', (reportData) => {
      try {
        const { id: reportId } = reportData;

        // Broadcast to specific report room and reports-list room
        reportsNamespace.to(`report:${reportId}`).emit('report-updated', {
          success: true,
          data: reportData,
          timestamp: new Date(),
        });

        reportsNamespace.to('reports-list').emit('report-status-changed', {
          success: true,
          reportId,
          data: reportData,
          timestamp: new Date(),
        });

        console.log(`[Reports] Report ${reportId} status updated`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast status update',
          error: error.message,
        });
      }
    });

    /**
     * Emit real-time update when a report is updated
     */
    socket.on('report-updated', (reportData) => {
      try {
        const { id: reportId } = reportData;

        reportsNamespace.to(`report:${reportId}`).emit('report-data-updated', {
          success: true,
          data: reportData,
          timestamp: new Date(),
        });

        reportsNamespace.to('reports-list').emit('report-changed', {
          success: true,
          reportId,
          data: reportData,
          timestamp: new Date(),
        });

        console.log(`[Reports] Report ${reportId} data updated`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast update',
          error: error.message,
        });
      }
    });

    /**
     * Emit real-time update when a report is deleted
     */
    socket.on('report-deleted', (reportId) => {
      try {
        // Broadcast to specific report room (users viewing this report)
        reportsNamespace.to(`report:${reportId}`).emit('report-removed', {
          success: true,
          reportId,
          timestamp: new Date(),
        });

        // Broadcast to reports-list room
        reportsNamespace.to('reports-list').emit('report-deleted', {
          success: true,
          reportId,
          timestamp: new Date(),
        });

        console.log(`[Reports] Report ${reportId} deleted`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast deletion',
          error: error.message,
        });
      }
    });

    // ===== COMMENT EVENTS =====

    /**
     * Emit real-time update when a comment is added
     */
    socket.on('comment-added', (commentData) => {
      try {
        const { reportId } = commentData;

        reportsNamespace.to(`report:${reportId}`).emit('new-comment', {
          success: true,
          data: commentData,
          timestamp: new Date(),
        });

        console.log(`[Reports] Comment added to report ${reportId}`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast new comment',
          error: error.message,
        });
      }
    });

    /**
     * Emit real-time update when a comment is deleted
     */
    socket.on('comment-deleted', (data) => {
      try {
        const { reportId, commentId } = data;

        reportsNamespace.to(`report:${reportId}`).emit('comment-removed', {
          success: true,
          commentId,
          reportId,
          timestamp: new Date(),
        });

        console.log(`[Reports] Comment ${commentId} deleted from report ${reportId}`);
      } catch (error) {
        socket.emit('error', {
          message: 'Failed to broadcast comment deletion',
          error: error.message,
        });
      }
    });

    // ===== DISCONNECT EVENT =====

    socket.on('disconnect', () => {
      console.log(`[Reports] User ${socket.userId} disconnected - ${socket.id}`);
    });

    // ===== ERROR HANDLING =====

    socket.on('error', (error) => {
      console.error(`[Reports] Socket error for user ${socket.userId}:`, error);
    });
  });

  return reportsNamespace;
};

/**
 * Utility function to emit report created event to all connected clients
 */
export const emitReportCreated = (io, reportData) => {
  io.of('/reports').to('reports-list').emit('new-report', {
    success: true,
    data: reportData,
    timestamp: new Date(),
  });
};

/**
 * Utility function to emit report updated event
 */
export const emitReportUpdated = (io, reportId, reportData) => {
  io.of('/reports').to(`report:${reportId}`).emit('report-updated', {
    success: true,
    data: reportData,
    timestamp: new Date(),
  });

  io.of('/reports').to('reports-list').emit('report-changed', {
    success: true,
    reportId,
    data: reportData,
    timestamp: new Date(),
  });
};

/**
 * Utility function to emit report deleted event
 */
export const emitReportDeleted = (io, reportId) => {
  io.of('/reports').to(`report:${reportId}`).emit('report-removed', {
    success: true,
    reportId,
    timestamp: new Date(),
  });

  io.of('/reports').to('reports-list').emit('report-deleted', {
    success: true,
    reportId,
    timestamp: new Date(),
  });
};

/**
 * Utility function to emit comment added event
 */
export const emitCommentAdded = (io, reportId, commentData) => {
  // Emit to clients viewing the specific report
  io.of('/reports').to(`report:${reportId}`).emit('new-comment', {
    success: true,
    data: commentData,
    timestamp: new Date(),
  });

  // Also emit a lightweight notification to the reports-list room
  // so admin dashboards subscribed to reports-list can be alerted
  io.of('/reports').to('reports-list').emit('report-commented', {
    success: true,
    reportId,
    data: {
      id: commentData.id,
      message: commentData.message,
      isAdmin: commentData.isAdmin,
      createdAt: commentData.createdAt || new Date(),
    },
    timestamp: new Date(),
  });
};

/**
 * Utility function to emit comment deleted event
 */
export const emitCommentDeleted = (io, reportId, commentId) => {
  io.of('/reports').to(`report:${reportId}`).emit('comment-removed', {
    success: true,
    commentId,
    reportId,
    timestamp: new Date(),
  });
};

/**
 * Utility function to emit report status changed event
 */
export const emitReportStatusChanged = (io, reportId, reportData) => {
  io.of('/reports').to(`report:${reportId}`).emit('report-updated', {
    success: true,
    data: reportData,
    timestamp: new Date(),
  });

  io.of('/reports').to('reports-list').emit('report-status-changed', {
    success: true,
    reportId,
    data: reportData,
    timestamp: new Date(),
  });
};
