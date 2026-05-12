# Socket.IO Real-Time Reports Implementation - Setup Checklist

## ✅ Backend Implementation

### 1. Dependencies Installation
- [ ] Run `npm install socket.io` in `backend_mysql` directory

### 2. Files Created/Modified

**New Files:**
- [x] `src/socket/reportSocket.js` - Socket.IO event handlers with namespaces and rooms
- [x] `src/validation/reportValidation.js` - Zod validation schemas for reports
- [x] `src/controllers/reportController.js` - Full CRUD operations with socket event emission
- [x] `src/routes/reportRoutes.js` - Express routes for report endpoints

**Modified Files:**
- [x] `src/server.js` - Added Socket.IO initialization and integration

### 3. Backend Features

✅ Socket.IO Setup:
- Namespace: `/reports` for report-related events
- Rooms: `reports-list` (global) and `report:{id}` (specific)
- CORS configured for frontend at `http://localhost:5173`
- Transports: WebSocket + polling fallback
- Ping/Pong for connection health

✅ Report Operations:
- `POST /api/reports` - Create report (emits `new-report`)
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id` - Get single report
- `PUT /api/reports/:id` - Update report (emits `report-updated`)
- `DELETE /api/reports/:id` - Delete report (emits `report-deleted`)
- `GET /api/reports/user/my-reports` - Get user's reports

✅ Comment Operations:
- `POST /api/reports/:id/comments` - Add comment (emits `new-comment`)
- `GET /api/reports/:id/comments` - Get comments
- `DELETE /api/reports/:id/comments/:commentId` - Delete comment (emits `comment-removed`)

✅ Validation:
- Zod schemas for all inputs
- Comprehensive error messages
- Input sanitization

✅ Socket Events:
- `report-created` - New report created
- `report-updated` - Report data updated
- `report-deleted` - Report deleted
- `comment-added` - Comment added
- `comment-deleted` - Comment deleted

---

## ✅ Frontend Implementation

### 1. Dependencies Installation
- [ ] Run `npm install socket.io-client` in `frontend` directory
- [ ] Add `VITE_SOCKET_URL=http://localhost:3000` to `.env` file

### 2. Files Created

**New Files:**
- [x] `src/lib/socketService.js` - Singleton Socket.IO service
- [x] `src/hooks/useReportSocket.js` - React hooks for Socket.IO
- [x] `src/components/ReportsListExample.jsx` - Example: Reports list with real-time updates
- [x] `src/components/ReportDetailExample.jsx` - Example: Report detail with live comments

### 3. Frontend Features

✅ Socket Service:
- Connection/disconnection management
- Room subscription methods
- Event listeners with callbacks
- Listener cleanup
- Connection status tracking

✅ React Hooks:
- `useReportSocket()` - Full feature hook
- `useReportSocketListener()` - Simple event listener
- `useReportSocketConnection()` - Connection management

✅ Example Components:
- Reports list with live updates
- Report detail with live comments
- Connection status display
- Real-time comment posting

---

## 🚀 Getting Started

### Backend Setup

1. **Install dependencies:**
   ```bash
   cd backend_mysql
   npm install socket.io
   ```

2. **Update `.env` (if needed):**
   ```
   PORT=3000
   DATABASE_URL=your_database_url
   ```

3. **Start the server:**
   ```bash
   npm run dev
   ```
   Expected output:
   ```
   ✓ Server running at http://localhost:3000
   ✓ Socket.IO available at ws://localhost:3000
   ```

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install socket.io-client
   ```

2. **Create `.env.local`:**
   ```
   VITE_SOCKET_URL=http://localhost:3000
   ```

3. **Start the dev server:**
   ```bash
   npm run dev
   ```

---

## 📚 Usage Examples

### Basic Setup in Component

```javascript
import { useReportSocket } from '@/hooks/useReportSocket';

function MyComponent() {
  const userId = 'user-123'; // From auth context
  const userRole = 'user';

  const { isConnected, onNewReport } = useReportSocket(
    reportId, // null for reports list
    userId,
    userRole
  );

  useEffect(() => {
    onNewReport((data) => {
      console.log('New report:', data.data);
    });
  }, []);

  return <div>Connected: {isConnected ? '✓' : '✗'}</div>;
}
```

### Using Socket Service Directly

```javascript
import socketService from '@/lib/socketService';

// Connect
socketService.connect('user-123', 'user');

// Subscribe to reports list
socketService.joinReportsList();

// Listen for new reports
socketService.onNewReport((data) => {
  console.log('New report:', data);
});

// Cleanup
socketService.leaveReportsList();
socketService.offNewReport();
```

---

## 🧪 Testing

### Manual Testing

1. **Test 1: Real-time Report Creation**
   - Open reports list in Browser A
   - Create new report in Browser B
   - Verify: Report appears instantly in Browser A

2. **Test 2: Real-time Status Updates**
   - Open report detail in Browser A
   - Update status in Browser B (via API)
   - Verify: Status updates instantly in Browser A

3. **Test 3: Real-time Comments**
   - Open report detail in Browser A
   - Add comment in Browser B
   - Verify: Comment appears instantly in Browser A

4. **Test 4: Connection Recovery**
   - Open reports page
   - Simulate network disconnection (DevTools)
   - Verify: Auto-reconnects after network is back

### Testing Tools

```javascript
// Browser Console - Check connection
socketService.getConnectionStatus()      // true/false
socketService.getSocketId()              // Socket ID
socketService.getActiveListeners()       // Active event names
```

---

## 🔧 Troubleshooting

### Connection Issues

**Problem:** Socket not connecting
- [ ] Check CORS origin in `server.js` matches frontend URL
- [ ] Verify Socket.IO is installed: `npm ls socket.io`
- [ ] Check browser console for errors
- [ ] Verify server is running on port 3000

**Solution:**
```javascript
// In browser console
io.connect('http://localhost:3000', { 
  transports: ['polling'] 
}) // Test with polling
```

### Events Not Received

**Problem:** Real-time updates not working
- [ ] Verify room is joined: `socketService.getActiveListeners()`
- [ ] Check event name spelling matches sender
- [ ] Verify listener is attached before event emission

**Solution:**
```javascript
// Add debug logging
socketService.onNewReport((data) => {
  console.log('[DEBUG] New report event received:', data);
});
```

### Performance Issues

**Problem:** Many connections or high event frequency
- [ ] Use rooms to limit broadcast scope
- [ ] Throttle frequent updates on client side
- [ ] Consider Redis adapter for production

---

## 📋 Integration Checklist

### Before Going Live

- [ ] Test all CRUD operations
- [ ] Test real-time updates across multiple clients
- [ ] Test error handling and edge cases
- [ ] Test connection recovery
- [ ] Test with production CORS origins
- [ ] Add proper authentication to socket middleware
- [ ] Set up monitoring/logging
- [ ] Load test with expected concurrent users
- [ ] Document API endpoints
- [ ] Train team on usage

### Production Deployment

- [ ] Add Redis adapter for scaling
- [ ] Update CORS to production domains
- [ ] Implement rate limiting
- [ ] Add proper error logging
- [ ] Set up monitoring
- [ ] Create database backups
- [ ] Test failover scenarios
- [ ] Set up SSL/TLS
- [ ] Document deployment process

---

## 📞 Support

For issues or questions:
1. Check the `REALTIME_REPORTS_GUIDE.md` for detailed documentation
2. Review example components for implementation patterns
3. Check Socket.IO docs: https://socket.io/docs/
4. Check browser console for error messages

---

## 📊 Architecture Overview

```
Frontend (React)
├── Components
│   ├── ReportsListExample.jsx (joins reports-list room)
│   └── ReportDetailExample.jsx (joins report:{id} room)
├── Hooks
│   └── useReportSocket.js (manages socket lifecycle)
└── Services
    └── socketService.js (singleton socket instance)
          ↓
    Socket.IO Client
          ↓
   Network (WebSocket/Polling)
          ↓
Backend (Express + Node.js)
├── Socket.IO Server
│   ├── /reports namespace
│   ├── reports-list room
│   └── report:{id} rooms
├── Routes (/api/reports)
├── Controllers
└── Database (MySQL + Prisma)
```

---

## 🎯 Next Steps

1. **Install dependencies** (see Getting Started)
2. **Start servers** (backend on 3000, frontend on 5173)
3. **Test manual scenarios** (see Testing section)
4. **Integrate components** into your app
5. **Customize** as needed for your requirements
6. **Deploy** to production

Happy coding! 🚀
