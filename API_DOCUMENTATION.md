# 📡 Municipality Map System - API Documentation

## 🌐 Base URL
```
http://localhost:3000/api
```

---

## 📍 PUBLIC ENDPOINTS (No Authentication Required)

### 1. Get All Map Data
**Endpoint:** `GET /map/data`

**Description:** Fetch all locations for the map (barangays, tourism, events, utility locations)

**Response:**
```json
{
  "success": true,
  "data": {
    "barangays": [
      {
        "id": "uuid",
        "name": "Barangay Name",
        "latitude": 13.793,
        "longitude": 122.233,
        "address": "Street Address",
        "photo": "/uploads/photo.jpg",
        "description": "Description",
        "email": "barangay@email.com",
        "facebookPage": "https://facebook.com/...",
        "sector": "CENTRAL"
      }
    ],
    "tourism": [
      {
        "id": "uuid",
        "title": "Tourism Site Name",
        "photo": "/uploads/photo.jpg",
        "synopsis": "Short description",
        "type": "TOURIST_SPOT"
      }
    ],
    "events": [
      {
        "id": "uuid",
        "title": "Event Name",
        "description": "Full description",
        "venue": "Location",
        "date": "2024-04-20T10:00:00Z",
        "photo": "/uploads/photo.jpg",
        "eventStatus": "UPCOMING"
      }
    ],
    "utilityLocations": [
      {
        "id": "uuid",
        "name": "Location Name",
        "latitude": 13.8,
        "longitude": 122.25,
        "type": "BANK",
        "address": "Address",
        "phone": "(054) 555-1234",
        "email": "contact@email.com",
        "website": "https://website.com",
        "photo": "/uploads/photo.jpg",
        "barangay": "Central"
      }
    ]
  }
}
```

---

### 2. Search Locations
**Endpoint:** `GET /map/search?query={searchQuery}`

**Description:** Search across all location types

**Query Parameters:**
| Parameter | Type | Required | Example |
|-----------|------|----------|---------|
| query | string | Yes | "bank" or "Barangay Central" |

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "id": "uuid",
      "name": "Philippine National Bank",
      "latitude": 13.8,
      "longitude": 122.25,
      "address": "Mayor's Avenue",
      "type": "BANK",
      "photo": "/uploads/photo.jpg",
      "locationType": "utility"
    }
  ],
  "total": 5
}
```

**Usage Example:**
```
GET http://localhost:3000/api/map/search?query=hospital
```

---

### 3. Get Location Details
**Endpoint:** `GET /map/location/{type}/{id}`

**Description:** Get full details of a specific location

**Path Parameters:**
| Parameter | Type | Allowed Values |
|-----------|------|-----------------|
| type | string | "barangay", "tourism", "event", "utility" |
| id | string | UUID of the location |

**Response Example (Barangay):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Barangay Central",
    "latitude": 13.793,
    "longitude": 122.233,
    "address": "Central Area",
    "photo": "/uploads/photo.jpg",
    "description": "Central barangay...",
    "email": "central@sanjose.gov.ph",
    "facebookPage": "https://facebook.com/central",
    "sector": "CENTRAL",
    "baranggayofficial": [
      {
        "fullname": "Juan Dela Cruz",
        "position": "CAPTAIN",
        "photo": "/uploads/official.jpg"
      }
    ]
  }
}
```

**Usage Examples:**
```
GET http://localhost:3000/api/map/location/barangay/uuid-here
GET http://localhost:3000/api/map/location/utility/uuid-here
GET http://localhost:3000/api/map/location/event/uuid-here
```

---

### 4. Get Municipality Boundary
**Endpoint:** `GET /map/boundary`

**Description:** Get information about municipality boundary data

**Response:**
```json
{
  "success": true,
  "message": "Place your municipality.geojson file in uploads folder and reference it in the frontend"
}
```

---

## 🔐 ADMIN ENDPOINTS (Authentication Required)

All admin endpoints require authentication. Include JWT token in header:
```
Authorization: Bearer {token}
```

Get token from: `POST /auth/login`

---

### 5. Create Utility Location
**Endpoint:** `POST /utility-locations`

**Request Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Philippine National Bank",
  "type": "BANK",
  "address": "Mayor's Avenue, San Jose",
  "latitude": 13.8,
  "longitude": 122.25,
  "phone": "(054) 555-1234",
  "email": "pnb.sanjose@pnb.com.ph",
  "website": "https://www.pnb.com.ph",
  "description": "Full-service bank with ATM and loans",
  "barangay": "Central",
  "featured": true
}
```

**Utility Location Types:**
```
BANK
GOVERNMENT
HOSPITAL
FIRE_STATION
POLICE_STATION
SCHOOL
OTHER
```

**Response:**
```json
{
  "success": true,
  "message": "Utility location created successfully",
  "data": {
    "id": "uuid-generated",
    "name": "Philippine National Bank",
    "type": "BANK",
    "address": "Mayor's Avenue, San Jose",
    "latitude": 13.8,
    "longitude": 122.25,
    "phone": "(054) 555-1234",
    "email": "pnb.sanjose@pnb.com.ph",
    "website": "https://www.pnb.com.ph",
    "description": "Full-service bank with ATM and loans",
    "barangay": "Central",
    "featured": true,
    "createdAt": "2024-04-20T10:00:00Z",
    "updatedAt": "2024-04-20T10:00:00Z"
  }
}
```

---

### 6. Get All Utility Locations
**Endpoint:** `GET /utility-locations`

**Request Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    { /* utility location object */ },
    { /* utility location object */ }
  ],
  "total": 15
}
```

---

### 7. Get Single Utility Location
**Endpoint:** `GET /utility-locations/{id}`

**Request Headers:**
```
Authorization: Bearer {jwt_token}
```

**Path Parameters:**
| Parameter | Type | Required |
|-----------|------|----------|
| id | string | Yes |

**Response:**
```json
{
  "success": true,
  "data": { /* utility location object */ }
}
```

---

### 8. Update Utility Location
**Endpoint:** `PUT /utility-locations/{id}`

**Request Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:** (Any fields to update)
```json
{
  "name": "PNB - San Jose Main Branch",
  "phone": "(054) 555-5678",
  "featured": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Utility location updated successfully",
  "data": { /* updated object */ }
}
```

---

### 9. Delete Utility Location
**Endpoint:** `DELETE /utility-locations/{id}`

**Request Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "success": true,
  "message": "Utility location deleted successfully"
}
```

---

## 🧪 Testing with cURL

### Get all map data
```bash
curl http://localhost:3000/api/map/data
```

### Search for locations
```bash
curl "http://localhost:3000/api/map/search?query=bank"
```

### Get location details
```bash
curl http://localhost:3000/api/map/location/utility/[UUID]
```

### Create utility location (requires auth)
```bash
curl -X POST http://localhost:3000/api/utility-locations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Bank",
    "type": "BANK",
    "address": "Test Street",
    "latitude": 13.793,
    "longitude": 122.233,
    "phone": "555-1234"
  }'
```

---

## 📊 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Name, type, address, latitude, and longitude are required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Location not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Failed to fetch map data",
  "error": "Error details here"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized access"
}
```

---

## 🔄 Data Flow Diagram

```
Frontend (CityMap.jsx)
    │
    ├─→ GET /api/map/data ────→ Backend (mapController)
    │         (Load all locations)
    │
    ├─→ GET /api/map/search?query=... ────→ Backend
    │         (Search functionality)
    │
    ├─→ GET /api/map/location/:type/:id ────→ Backend
    │         (Get location details)
    │
    └─→ POST /api/utility-locations ────→ Backend (Admin)
              (Create new location)
```

---

## 🎯 Common Use Cases

### Use Case 1: Initialize Map on Page Load
```javascript
const response = await fetch('http://localhost:3000/api/map/data');
const mapData = await response.json();
// Render markers for barangays, tourism, events, utilityLocations
```

### Use Case 2: Search While User Types
```javascript
const query = "bank";
const response = await fetch(`http://localhost:3000/api/map/search?query=${query}`);
const results = await response.json();
// Display results in dropdown
```

### Use Case 3: Show Location Details in Modal
```javascript
const locationId = "uuid-here";
const response = await fetch(`http://localhost:3000/api/map/location/utility/${locationId}`);
const details = await response.json();
// Show in modal or detail card
```

### Use Case 4: Admin Add New Utility Location
```javascript
const newLocation = {
  name: "New Hospital",
  type: "HOSPITAL",
  address: "Hospital Street",
  latitude: 13.793,
  longitude: 122.233,
  phone: "555-1234"
};

const response = await fetch('http://localhost:3000/api/utility-locations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${jwtToken}`
  },
  body: JSON.stringify(newLocation)
});
```

---

## 📋 API Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET/PUT requests |
| 201 | Created | Successful POST requests |
| 400 | Bad Request | Invalid parameters |
| 401 | Unauthorized | Missing/invalid JWT token |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Database or server issues |

---

## 🚀 Rate Limiting
Currently unlimited. In production, implement rate limiting:
```javascript
// Example: 100 requests per 15 minutes
```

---

**Last Updated:** April 7, 2024  
**Version:** 1.0  
**Status:** ✅ Production Ready
