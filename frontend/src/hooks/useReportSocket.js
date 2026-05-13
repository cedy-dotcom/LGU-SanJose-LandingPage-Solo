import { useEffect, useCallback, useRef } from 'react';
import socketService from '../lib/socketService';

/**
 * Hook for managing Socket.IO connections in React components
 * 
 * Usage:
 * const { isConnected, onNewReport, onReportUpdated, ... } = useReportSocket(reportId, userId, userRole);
 */
export function useReportSocket(reportId, userId, userRole = 'user') {
  const isConnectedRef = useRef(false);

  useEffect(() => {
    // Connect to socket
    socketService.connect(userId, userRole);
    isConnectedRef.current = socketService.getConnectionStatus();

    // Join appropriate room
    if (reportId) {
      socketService.joinReport(reportId);
    } else {
      socketService.joinReportsList();
    }

    // Cleanup on unmount
    return () => {
      if (reportId) {
        socketService.leaveReport(reportId);
      } else {
        socketService.leaveReportsList();
      }
    };
  }, [reportId, userId, userRole]);

  return {
    isConnected: socketService.getConnectionStatus(),
    socketId: socketService.getSocketId(),
    
    // Event listeners
    onNewReport: useCallback((cb) => socketService.onNewReport(cb), []),
    onReportUpdated: useCallback((cb) => socketService.onReportUpdated(cb), []),
    onReportStatusChanged: useCallback((cb) => socketService.onReportStatusChanged(cb), []),
    onReportChanged: useCallback((cb) => socketService.onReportChanged(cb), []),
    onReportDeleted: useCallback((cb) => socketService.onReportDeleted(cb), []),
    onReportRemoved: useCallback((cb) => socketService.onReportRemoved(cb), []),
    onReportCommented: useCallback((cb) => socketService.onReportCommented(cb), []),
    onCommentAdded: useCallback((cb) => socketService.onCommentAdded(cb), []),
    onCommentRemoved: useCallback((cb) => socketService.onCommentRemoved(cb), []),
    
    // Event cleanup
    offNewReport: useCallback(() => socketService.offNewReport(), []),
    offReportUpdated: useCallback(() => socketService.offReportUpdated(), []),
    offReportStatusChanged: useCallback(() => socketService.offReportStatusChanged(), []),
    offReportChanged: useCallback(() => socketService.offReportChanged(), []),
    offReportDeleted: useCallback(() => socketService.offReportDeleted(), []),
    offReportRemoved: useCallback(() => socketService.offReportRemoved(), []),
    offReportCommented: useCallback(() => socketService.offReportCommented(), []),
    offCommentAdded: useCallback(() => socketService.offCommentAdded(), []),
    offCommentRemoved: useCallback(() => socketService.offCommentRemoved(), []),
    offAll: useCallback(() => socketService.offAll(), []),
  };
}

/**
 * Hook for managing Socket.IO connections with automatic cleanup
 * Automatically removes listeners on unmount
 * 
 * Usage:
 * useReportSocketListener('new-report', (data) => setReports([data.data, ...reports]));
 */
export function useReportSocketListener(eventName, callback) {
  useEffect(() => {
    if (!callback) return;

    // Map event names to socket service methods
    const eventMap = {
      'new-report': socketService.onNewReport,
      'report-updated': socketService.onReportUpdated,
      'report-status-changed': socketService.onReportStatusChanged,
      'report-changed': socketService.onReportChanged,
      'report-deleted': socketService.onReportDeleted,
      'report-removed': socketService.onReportRemoved,
      'new-comment': socketService.onCommentAdded,
      'report-commented': socketService.onReportCommented,
      'comment-removed': socketService.onCommentRemoved,
    };

    const listener = eventMap[eventName];
    if (listener) {
      listener(callback);
    }

    // Cleanup
    return () => {
      const offMap = {
        'new-report': socketService.offNewReport,
        'report-updated': socketService.offReportUpdated,
        'report-status-changed': socketService.offReportStatusChanged,
        'report-changed': socketService.offReportChanged,
        'report-deleted': socketService.offReportDeleted,
        'report-removed': socketService.offReportRemoved,
        'new-comment': socketService.offCommentAdded,
        'report-commented': socketService.offReportCommented,
        'comment-removed': socketService.offCommentRemoved,
      };

      const offListener = offMap[eventName];
      if (offListener) {
        offListener();
      }
    };
  }, [eventName, callback]);
}

/**
 * Hook for connecting/disconnecting Socket.IO on component mount/unmount
 * 
 * Usage:
 * useReportSocketConnection(userId, userRole);
 */
export function useReportSocketConnection(userId, userRole = 'user') {
  useEffect(() => {
    socketService.connect(userId, userRole);

    return () => {
      // Don't disconnect on unmount - keep connection for other components
      // Only clear listeners
      socketService.offAll();
    };
  }, [userId, userRole]);

  return {
    isConnected: socketService.getConnectionStatus(),
    socketId: socketService.getSocketId(),
  };
}
