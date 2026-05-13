import io from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

/**
 * ReportSocketService - Singleton service for Socket.IO communication
 * Handles real-time updates for reports
 * 
 * Usage:
 * - socketService.connect(userId, userRole)
 * - socketService.joinReportsList()
 * - socketService.onNewReport((data) => {...})
 */
class ReportSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
  }

  /**
   * Connect to Socket.IO server
   * @param {string} userId - Current user ID
   * @param {string} userRole - User role (e.g., 'user', 'admin')
   * @returns {Socket} Socket instance
   */
  connect(userId, userRole = 'user') {
    if (this.socket?.connected) {
      console.log('[Socket] Already connected');
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      namespace: '/reports',
      auth: {
        userId,
        userRole,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    // Connection event
    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket.id);
      this.isConnected = true;
    });

    // Disconnection event
    this.socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
      this.isConnected = false;
    });

    // Error event
    this.socket.on('error', (error) => {
      console.error('[Socket] Error:', error);
    });

    // Connect error event
    this.socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error);
    });

    return this.socket;
  }

  /**
   * Disconnect from Socket.IO server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  /**
   * Check if socket is connected
   * @returns {boolean} Connection status
   */
  getConnectionStatus() {
    return this.isConnected && this.socket?.connected;
  }

  /**
   * Get socket ID
   * @returns {string} Socket ID
   */
  getSocketId() {
    return this.socket?.id || null;
  }

  // ===== ROOM SUBSCRIPTION METHODS =====

  /**
   * Join the global reports list room
   */
  joinReportsList() {
    if (!this.socket?.connected) {
      console.warn('[Socket] Not connected. Call connect() first.');
      return;
    }
    this.socket.emit('join-reports-list');
  }

  /**
   * Leave the global reports list room
   */
  leaveReportsList() {
    if (!this.socket?.connected) return;
    this.socket.emit('leave-reports-list');
  }

  /**
   * Join a specific report room
   * @param {string} reportId - Report ID
   */
  joinReport(reportId) {
    if (!this.socket?.connected) {
      console.warn('[Socket] Not connected. Call connect() first.');
      return;
    }
    this.socket.emit('join-report', reportId);
  }

  /**
   * Leave a specific report room
   * @param {string} reportId - Report ID
   */
  leaveReport(reportId) {
    if (!this.socket?.connected) return;
    this.socket.emit('leave-report', reportId);
  }

  // ===== EVENT LISTENER METHODS =====

  /**
   * Listen for new report creation
   * @param {Function} callback - Callback function
   */
  onNewReport(callback) {
    if (!this.socket) return;
    this.socket.on('new-report', callback);
    this.listeners.set('new-report', callback);
  }

  /**
   * Listen for report updates
   * @param {Function} callback - Callback function
   */
  onReportUpdated(callback) {
    if (!this.socket) return;
    this.socket.on('report-updated', callback);
    this.listeners.set('report-updated', callback);
  }

  /**
   * Listen for report comment notifications coming to the reports list
   * (lightweight notification for admin dashboards)
   * @param {Function} callback
   */
  onReportCommented(callback) {
    if (!this.socket) return;
    this.socket.on('report-commented', callback);
    this.listeners.set('report-commented', callback);
  }

  /**
   * Listen for report status changes
   * @param {Function} callback - Callback function
   */
  onReportStatusChanged(callback) {
    if (!this.socket) return;
    this.socket.on('report-status-changed', callback);
    this.listeners.set('report-status-changed', callback);
  }

  /**
   * Listen for report changes (general)
   * @param {Function} callback - Callback function
   */
  onReportChanged(callback) {
    if (!this.socket) return;
    this.socket.on('report-changed', callback);
    this.listeners.set('report-changed', callback);
  }

  /**
   * Listen for report deletion
   * @param {Function} callback - Callback function
   */
  onReportDeleted(callback) {
    if (!this.socket) return;
    this.socket.on('report-deleted', callback);
    this.listeners.set('report-deleted', callback);
  }

  /**
   * Listen for report removal (when viewing specific report)
   * @param {Function} callback - Callback function
   */
  onReportRemoved(callback) {
    if (!this.socket) return;
    this.socket.on('report-removed', callback);
    this.listeners.set('report-removed', callback);
  }

  /**
   * Listen for new comments
   * @param {Function} callback - Callback function
   */
  onCommentAdded(callback) {
    if (!this.socket) return;
    this.socket.on('new-comment', callback);
    this.listeners.set('new-comment', callback);
  }

  /**
   * Listen for comment deletion
   * @param {Function} callback - Callback function
   */
  onCommentRemoved(callback) {
    if (!this.socket) return;
    this.socket.on('comment-removed', callback);
    this.listeners.set('comment-removed', callback);
  }

  /**
   * Listen for successful room join
   * @param {Function} callback - Callback function
   */
  onJoinedReport(callback) {
    if (!this.socket) return;
    this.socket.on('joined-report', callback);
  }

  /**
   * Listen for successful room join (reports list)
   * @param {Function} callback - Callback function
   */
  onJoinedReportsList(callback) {
    if (!this.socket) return;
    this.socket.on('joined-reports-list', callback);
  }

  // ===== EVENT LISTENER CLEANUP METHODS =====

  /**
   * Remove listener for new reports
   */
  offNewReport() {
    if (!this.socket) return;
    this.socket.off('new-report');
    this.listeners.delete('new-report');
  }

  /**
   * Remove listener for report updates
   */
  offReportUpdated() {
    if (!this.socket) return;
    this.socket.off('report-updated');
    this.listeners.delete('report-updated');
  }

  offReportCommented() {
    if (!this.socket) return;
    this.socket.off('report-commented');
    this.listeners.delete('report-commented');
  }

  /**
   * Remove listener for report status changes
   */
  offReportStatusChanged() {
    if (!this.socket) return;
    this.socket.off('report-status-changed');
    this.listeners.delete('report-status-changed');
  }

  /**
   * Remove listener for report changes
   */
  offReportChanged() {
    if (!this.socket) return;
    this.socket.off('report-changed');
    this.listeners.delete('report-changed');
  }

  /**
   * Remove listener for report deletions
   */
  offReportDeleted() {
    if (!this.socket) return;
    this.socket.off('report-deleted');
    this.listeners.delete('report-deleted');
  }

  /**
   * Remove listener for report removal
   */
  offReportRemoved() {
    if (!this.socket) return;
    this.socket.off('report-removed');
    this.listeners.delete('report-removed');
  }

  /**
   * Remove listener for comment additions
   */
  offCommentAdded() {
    if (!this.socket) return;
    this.socket.off('new-comment');
    this.listeners.delete('new-comment');
  }

  /**
   * Remove listener for comment deletions
   */
  offCommentRemoved() {
    if (!this.socket) return;
    this.socket.off('comment-removed');
    this.listeners.delete('comment-removed');
  }

  /**
   * Remove all listeners
   */
  offAll() {
    if (!this.socket) return;
    this.socket.removeAllListeners();
    this.listeners.clear();
  }

  /**
   * Get all active listeners
   * @returns {Array} Array of listener names
   */
  getActiveListeners() {
    return Array.from(this.listeners.keys());
  }
}

// Export singleton instance
export default new ReportSocketService();
