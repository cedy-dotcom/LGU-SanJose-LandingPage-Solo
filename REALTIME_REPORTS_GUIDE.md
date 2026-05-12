# Real-Time Reports Implementation Guide

This guide explains how to use the Socket.IO implementation for real-time report updates in your application.

## Backend Setup

### 1. Installation

Add Socket.IO to your backend dependencies:

```bash
npm install socket.io
```

### 2. Server Configuration

The server is already configured in `src/server.js` with:
- Socket.IO initialization on port 3000
- CORS enabled for frontend (http://localhost:5173)
- Namespace `/reports` for report-related events
- Proper error handling and logging

### 3. Key Features

#### Namespaces
- `/reports` - All report-related real-time events

#### Rooms
- `reports-list` - Global room for all report updates
- `report:{reportId}` - Specific report room for individual report updates

#### Authentication
Socket connections use optional authentication. Modify in `src/socket/reportSocket.js`:

```javascript
reportsNamespace.use(async (socket, next) => {
  // Add token verification here
  const token = socket.handshake.auth.token;
  // Verify and extract user data
});
```

## Frontend Implementation

### 1. Installation

Install Socket.IO client:

```bash
npm install socket.io-client
```

### 2. Create Socket Service

Create `src/lib/socketService.js`:

```javascript
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

class ReportSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(userId, userRole = 'user') {
    if (this.socket?.connected) return;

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

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
      this.isConnected = false;
    });

    this.socket.on('error', (error) => {
      console.error('[Socket] Error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
    }
  }

  // ===== SUBSCRIPTION METHODS =====

  joinReportsList() {
    if (!this.socket?.connected) {
      console.warn('[Socket] Not connected');
      return;
    }
    this.socket.emit('join-reports-list');
  }

  leaveReportsList() {
    if (!this.socket?.connected) return;
    this.socket.emit('leave-reports-list');
  }

  joinReport(reportId) {
    if (!this.socket?.connected) {
      console.warn('[Socket] Not connected');
      return;
    }
    this.socket.emit('join-report', reportId);
  }

  leaveReport(reportId) {
    if (!this.socket?.connected) return;
    this.socket.emit('leave-report', reportId);
  }

  // ===== LISTENER METHODS =====

  onNewReport(callback) {
    this.socket?.on('new-report', callback);
  }

  onReportUpdated(callback) {
    this.socket?.on('report-updated', callback);
  }

  onReportStatusChanged(callback) {
    this.socket?.on('report-status-changed', callback);
  }

  onReportChanged(callback) {
    this.socket?.on('report-changed', callback);
  }

  onReportDeleted(callback) {
    this.socket?.on('report-deleted', callback);
  }

  onCommentAdded(callback) {
    this.socket?.on('new-comment', callback);
  }

  onCommentRemoved(callback) {
    this.socket?.on('comment-removed', callback);
  }

  // ===== CLEANUP METHODS =====

  offNewReport() {
    this.socket?.off('new-report');
  }

  offReportUpdated() {
    this.socket?.off('report-updated');
  }

  offReportStatusChanged() {
    this.socket?.off('report-status-changed');
  }

  offReportDeleted() {
    this.socket?.off('report-deleted');
  }

  offCommentAdded() {
    this.socket?.off('new-comment');
  }

  offCommentRemoved() {
    this.socket?.off('comment-removed');
  }

  offAll() {
    this.socket?.offAny();
  }
}

export default new ReportSocketService();
```

### 3. Usage in Components

#### Reports List Component

```javascript
import { useEffect, useState } from 'react';
import socketService from '@/lib/socketService';

export function ReportsList() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    // Connect to socket
    socketService.connect(userId, userRole);
    socketService.joinReportsList();

    // Fetch initial reports
    fetchReports();

    // Listen for new reports
    socketService.onNewReport((data) => {
      console.log('New report created:', data);
      setReports((prev) => [data.data, ...prev]);
    });

    // Listen for report status changes
    socketService.onReportStatusChanged((data) => {
      console.log('Report status changed:', data);
      setReports((prev) =>
        prev.map((report) =>
          report.id === data.reportId ? data.data : report
        )
      );
    });

    // Listen for report deletions
    socketService.onReportDeleted((data) => {
      console.log('Report deleted:', data);
      setReports((prev) =>
        prev.filter((report) => report.id !== data.reportId)
      );
    });

    return () => {
      socketService.leaveReportsList();
      socketService.offNewReport();
      socketService.offReportStatusChanged();
      socketService.offReportDeleted();
    };
  }, []);

  return (
    <div>
      {reports.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
    </div>
  );
}
```

#### Report Detail Component

```javascript
import { useEffect, useState } from 'react';
import socketService from '@/lib/socketService';

export function ReportDetail({ reportId }) {
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    socketService.connect(userId, userRole);
    socketService.joinReport(reportId);

    // Fetch initial report data
    fetchReportData(reportId);

    // Listen for report updates
    socketService.onReportUpdated((data) => {
      console.log('Report updated:', data);
      setReport(data.data);
    });

    // Listen for new comments
    socketService.onCommentAdded((data) => {
      console.log('New comment:', data);
      setComments((prev) => [data.data, ...prev]);
    });

    // Listen for comment deletions
    socketService.onCommentRemoved((data) => {
      console.log('Comment removed:', data);
      setComments((prev) =>
        prev.filter((comment) => comment.id !== data.commentId)
      );
    });

    return () => {
      socketService.leaveReport(reportId);
      socketService.offReportUpdated();
      socketService.offCommentAdded();
      socketService.offCommentRemoved();
    };
  }, [reportId]);

  return (
    <div>
      <ReportContent report={report} />
      <CommentsList comments={comments} />
    </div>
  );
}
```

### 4. React Hook for Socket.IO

Create `src/hooks/useReportSocket.js`:

```javascript
import { useEffect, useCallback } from 'react';
import socketService from '@/lib/socketService';

export function useReportSocket(reportId, userId, userRole) {
  useEffect(() => {
    socketService.connect(userId, userRole);
    
    if (reportId) {
      socketService.joinReport(reportId);
    } else {
      socketService.joinReportsList();
    }

    return () => {
      if (reportId) {
        socketService.leaveReport(reportId);
      } else {
        socketService.leaveReportsList();
      }
    };
  }, [reportId, userId, userRole]);

  return {
    isConnected: socketService.isConnected,
    onNewReport: useCallback((cb) => socketService.onNewReport(cb), []),
    onReportUpdated: useCallback((cb) => socketService.onReportUpdated(cb), []),
    onReportStatusChanged: useCallback((cb) => socketService.onReportStatusChanged(cb), []),
    onReportDeleted: useCallback((cb) => socketService.onReportDeleted(cb), []),
    onCommentAdded: useCallback((cb) => socketService.onCommentAdded(cb), []),
    onCommentRemoved: useCallback((cb) => socketService.onCommentRemoved(cb), []),
  };
}
```

## Socket Events Reference

### Client Events (Sent from Frontend)

```javascript
// Rooms
socket.emit('join-reports-list');        // Join global reports room
socket.emit('leave-reports-list');       // Leave global reports room
socket.emit('join-report', reportId);    // Join specific report room
socket.emit('leave-report', reportId);   // Leave specific report room
```

### Server Events (Received on Frontend)

```javascript
// Reports List Events
socket.on('new-report', (data) => {});           // New report created
socket.on('report-status-changed', (data) => {}); // Report status updated
socket.on('report-changed', (data) => {});       // Report data changed
socket.on('report-deleted', (data) => {});       // Report deleted

// Report Detail Events
socket.on('report-updated', (data) => {});       // Report updated
socket.on('new-comment', (data) => {});          // Comment added
socket.on('comment-removed', (data) => {});      // Comment deleted

// Connection Events
socket.on('joined-report', (data) => {});        // Successfully joined room
socket.on('left-report', (data) => {});          // Successfully left room
socket.on('error', (error) => {});               // Socket error
```

## Event Data Structure

### Report Created
```javascript
{
  success: true,
  data: {
    id: string,
    title: string,
    description: string,
    category: string,
    status: string,
    userId: string,
    user: { id: string, username: string },
    comments: array,
    createdAt: string,
    updatedAt: string
  },
  timestamp: string
}
```

### Comment Added
```javascript
{
  success: true,
  data: {
    id: string,
    message: string,
    isAdmin: boolean,
    reportId: string,
    userId: string,
    user: { id: string, username: string },
    createdAt: string
  },
  timestamp: string
}
```

## Best Practices

1. **Always disconnect** - Disconnect Socket.IO on component unmount or app logout
2. **Handle reconnection** - The client automatically reconnects if connection drops
3. **Validate data** - Validate socket data before updating UI state
4. **Use rooms** - Use report-specific rooms to reduce broadcast overhead
5. **Error handling** - Always handle socket errors gracefully
6. **Throttle updates** - Consider throttling frequent updates to avoid UI flickering
7. **Authentication** - Implement proper authentication in socket middleware
8. **Testing** - Test socket events in development using Socket.IO DevTools

## Environment Variables

Add to `.env`:

```
VITE_SOCKET_URL=http://localhost:3000
```

## Troubleshooting

### Connection Issues
- Check if CORS is properly configured
- Verify frontend URL matches server CORS config
- Check browser console for connection errors

### Events Not Received
- Ensure you're subscribed to the correct room
- Check event names match on both client and server
- Verify socket connection is established

### Performance Issues
- Monitor number of connected clients
- Consider using Redis adapter for multiple server instances
- Implement rate limiting on socket events

## Production Deployment

For production, consider:

1. **Redis Adapter** - For horizontal scaling
   ```javascript
   import { createAdapter } from '@socket.io/redis-adapter';
   import { createClient } from 'redis';
   
   const pubClient = createClient();
   const subClient = pubClient.duplicate();
   io.adapter(createAdapter(pubClient, subClient));
   ```

2. **CORS Configuration**
   ```javascript
   const io = new Server(server, {
     cors: {
       origin: process.env.FRONTEND_URL,
       methods: ['GET', 'POST'],
       credentials: true,
     },
   });
   ```

3. **Authentication** - Implement JWT verification in socket middleware

4. **Rate Limiting** - Add rate limiting for socket events

5. **Monitoring** - Implement logging and monitoring for socket connections

## Resources

- [Socket.IO Documentation](https://socket.io/docs/)
- [Socket.IO Best Practices](https://socket.io/docs/v4/server-socket-instance/)
- [Real-time Communication Patterns](https://socket.io/docs/v4/rooms-and-namespaces/)
