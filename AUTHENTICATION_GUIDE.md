# Authentication Implementation - Best Practices Guide

## Overview

This application implements secure, best-practice authentication for both admin and regular users using JWT tokens and httpOnly cookies.

## Backend Architecture

### Security Features

**1. httpOnly Cookies**
```javascript
// In generateToken.js
res.cookie('jwt', token, {
    httpOnly: true,              // Cannot be accessed by JavaScript
    secure: true,                // Only sent over HTTPS in production
    sameSite: 'lax',            // CSRF protection
    maxAge: 24 * 60 * 60 * 1000 // 24-hour expiration
});
```

**2. JWT Token Management**
- Tokens issued with 24-hour expiration
- Stored exclusively in httpOnly cookies
- Automatically sent with all authenticated requests
- Validated on every protected route

### Authentication Endpoints

```
POST   /auth/login              - Admin login
POST   /auth/user-login         - User login
POST   /auth/user-register      - User registration
DELETE /auth/user-logout        - User logout
DELETE /auth/logout             - Admin logout
GET    /auth/check-auth         - Validate session (works for admin & user)
GET    /auth/check-username     - Check username availability
```

### Middleware

**protectRoutes** - Admin authentication
```javascript
// Validates JWT token and checks if user is admin
router.get('/check', protectRoutes, checkAuth);
```

**protectUserRoutes** - User authentication
```javascript
// Validates JWT token and checks if user exists
// Sets req.userId and req.user
```

**protectAdminOrUser** - Dual authentication
```javascript
// Validates JWT token for both admins and users
// Used by /auth/check-auth for universal session validation
```

## Frontend Architecture

### AuthContext Structure

The `AuthContext` provides centralized authentication state management:

```javascript
{
  user: {
    id: string,
    username: string,
    fullname?: string,
    role: 'admin' | 'user'
  },
  loading: boolean,
  error: string | null,
  isAuthenticated: boolean,
  isAdmin: boolean,
  isRegularUser: boolean,
  login: (username, password) => Promise,
  register: (fullname, username, password, confirmPassword) => Promise,
  logout: () => Promise,
  checkAuth: () => Promise,
  setError: (error: string | null) => void
}
```

### Session Management

**On App Mount:**
1. AuthProvider calls `checkAuth()` to validate existing session
2. Checks if JWT cookie is valid with backend
3. Restores user data if session is valid
4. Clears auth state if session is invalid or expired

**Login Flow:**
1. User submits credentials
2. Backend validates and issues JWT cookie
3. Backend returns user object with role
4. AuthContext stores user data in React state
5. User can access protected routes

**Logout Flow:**
1. Frontend calls logout endpoint
2. Backend clears JWT cookie
3. Frontend clears user state
4. User redirected to login page

## Usage in Components

### Using useAuth Hook

```javascript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, login, logout, error, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;

  return <div>Welcome, {user.fullname}!</div>;
}
```

### Protected Routes

```javascript
<Route
  path="/Dashboard"
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminLayout />
    </ProtectedRoute>
  }
/>
```

### Role-Based Access

```javascript
function MyComponent() {
  const { isAdmin, isRegularUser } = useAuth();

  return (
    <>
      {isAdmin && <AdminPanel />}
      {isRegularUser && <UserPanel />}
    </>
  );
}
```

## Security Best Practices Implemented

✅ **XSS Protection**
- Tokens in httpOnly cookies (not accessible to JavaScript)
- User data stored only in React state (not localStorage)
- Sanitized inputs validated server-side

✅ **CSRF Protection**
- SameSite cookies prevent cross-site requests
- Credentials explicitly sent with withCredentials: true

✅ **Session Security**
- 24-hour token expiration
- Automatic session validation on app load
- Session automatically refreshed on each authenticated request

✅ **Password Security**
- Passwords hashed with bcrypt (10 salt rounds)
- Never stored or transmitted in plain text
- Validated server-side only

✅ **Error Handling**
- Generic error messages prevent information leakage
- 401 errors properly handled
- Error boundary catches unexpected auth errors

## Authentication Flow Diagram

```
┌─────────────┐
│ User Login  │
└──────┬──────┘
       │
       v
┌─────────────────────────┐
│ POST /auth/user-login   │
│ { username, password }  │
└────────────┬────────────┘
             │
             v
    ┌───────────────────┐
    │ Validate Creds    │
    │ Hash & Compare    │
    └────────┬──────────┘
             │
             v
    ┌──────────────────────┐
    │ Generate JWT Token   │
    │ Set httpOnly Cookie  │
    │ Return user object   │
    └────────┬─────────────┘
             │
             v
    ┌────────────────────────┐
    │ Store user in Context  │
    │ React State (in-memory)│
    └────────┬───────────────┘
             │
             v
    ┌──────────────────┐
    │ User Logged In   │
    └──────────────────┘
```

## API Requests with Authentication

All requests automatically include the JWT cookie:

```javascript
// Frontend (using axiosInstance with withCredentials: true)
const response = await axiosInstance.get('/reports/user/my-reports', {
  withCredentials: true  // Automatically includes JWT cookie
});

// Backend receives:
// req.cookies.jwt = "eyJhbGc..."
// req.userId = "user-id" (set by protectUserRoutes middleware)
```

## Environment Variables

**Backend (.env)**
```
JWT_SECRET=your-secret-key
NODE_ENV=development|production
DATABASE_URL=your-database-url
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:3000/api
```

## Troubleshooting

### Session expires after page refresh
- Normal behavior if token expired (24 hours)
- User must log in again
- AuthProvider handles this gracefully

### CORS errors with credentials
- Ensure `withCredentials: true` in axios config
- Backend CORS must include `credentials: true`
- Frontend and backend must be on compatible origins

### 401 Unauthorized errors
- Token may be invalid or expired
- Check that httpOnly cookie is being sent
- Verify JWT_SECRET matches between token generation and validation

## Migration from localStorage

If migrating from localStorage:

1. Remove all `localStorage.getItem('userId')`
2. Use `const { user } = useAuth()` instead
3. Remove `localStorage.setItem()` calls - AuthContext handles it
4. Update components to access `user.id` instead of separate stored values
5. Replace logout with `await logout()` from useAuth hook

## Further Enhancements

Consider adding:
- Token refresh mechanism (refresh tokens in separate cookies)
- 2FA/MFA for sensitive accounts
- Rate limiting on login attempts
- Audit logging for authentication events
- Session management (device tracking, sign out from all devices)
