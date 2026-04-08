# 🚀 Quick Start Guide - Municipality Map System

## ⚡ 5-Minute Setup

### 1. **Run Database Migration**
```bash
cd backend_mysql
npx prisma migrate dev --name add_utility_locations
```
This creates the `utilitylocation` table in your database.

### 2. **Seed Sample Data (Optional)**
```bash
cd backend_mysql
node seedUtilityLocations.js
```
This adds sample banks, government offices, hospitals, and schools.

### 3. **Start Backend**
```bash
cd backend_mysql
npm run dev
```
✅ Server running on `http://localhost:3000`

### 4. **Start Frontend**
```bash
cd frontend
npm run dev
```
✅ App running on `http://localhost:5173`

### 5. **View the Map**
Navigate to the Tourism section where the map is implemented.

---

## 📍 What You'll See

### On the Map:
- 🗺️ **Interactive Leaflet map** centered on San Jose
- 📌 **Color-coded markers** for different location types
- 🔍 **Search bar** to find locations
- 🎯 **Category filters** (All, Barangays, Tourism, Banks, etc.)
- 📋 **Sidebar list** of all visible locations
- 📸 **Popup cards** with location details
- 📍 **Locate Me button** to find your position (GPS)

---

## 🗂️ Files Created/Modified

### Backend Files
```
backend_mysql/
├── prisma/schema.prisma          ✏️ MODIFIED - Added utilitylocation model
├── src/
│   ├── controllers/
│   │   ├── mapController.js       ✨ NEW - Public map endpoints
│   │   └── utilityLocationController.js ✨ NEW - Admin CRUD
│   ├── routes/
│   │   ├── mapRoute.js            ✨ NEW - Map API routes
│   │   └── utilityLocationRoute.js ✨ NEW - Admin routes
│   └── server.js                  ✏️ MODIFIED - Added routes
└── seedUtilityLocations.js        ✨ NEW - Sample data
```

### Frontend Files
```
frontend/
└── src/components/Tourism/
    └── CityMap.jsx               ✨ NEW - Main map component (500+ lines)
```

---

## 🔧 API Endpoints Reference

### PUBLIC ENDPOINTS (No Auth)
```
GET  http://localhost:3000/api/map/data
     → Returns all map data (barangays, tourism, events, utility locations)

GET  http://localhost:3000/api/map/search?query=bank
     → Search across all locations

GET  http://localhost:3000/api/map/location/barangay/{id}
     → Get specific location with full details
```

### ADMIN ENDPOINTS (Auth Required)
```
POST   http://localhost:3000/api/utility-locations
       Body: { name, type, latitude, longitude, address, phone, email, photo, ... }

GET    http://localhost:3000/api/utility-locations
       → Get all utility locations

PUT    http://localhost:3000/api/utility-locations/{id}
       Body: { Updated fields... }

DELETE http://localhost:3000/api/utility-locations/{id}
```

---

## 🎨 Customization Quick Tips

### Change Map Center
Edit `CityMap.jsx` line ~87:
```jsx
const defaultCenter = [13.7938, 122.2338]; // [latitude, longitude]
```

### Change Map Zoom Level
```jsx
const defaultZoom = 12; // Higher = more zoomed in
```

### Modify Category Colors
Edit `iconConfigs` in `CityMap.jsx`:
```jsx
BANK: { color: "#8B5CF6", icon: "🏦" },  // Change hex color
GOVERNMENT: { color: "#EF4444", icon: "🏛" },
```

### Change OpenStreetMap Tile Source
Line ~102:
```jsx
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  // This is free. Other options: Mapbox, CartoDB, Stamen, etc.
})
```

---

## 📊 Data Structure

### Location Types Available
- `BANK` - Financial institutions
- `GOVERNMENT` - Government offices
- `HOSPITAL` - Health facilities
- `FIRE_STATION` - Emergency services
- `POLICE_STATION` - Law enforcement
- `SCHOOL` - Educational institutions
- `OTHER` - Miscellaneous

### Barangay Sectors
- CENTRAL
- GULF
- NORTH
- RANGAS

---

## ✅ Feature Checklist

- [x] Interactive map with zoom/pan
- [x] Database-driven markers
- [x] Custom icons per category
- [x] Real-time search
- [x] Category filtering
- [x] Sidebar location list
- [x] Popup detail cards
- [x] GPS locate button
- [x] Smooth animations
- [x] Boundary restrictions
- [x] Responsive design
- [x] Admin CRUD endpoints

---

## 🐛 Common Issues & Fixes

### Issue: "Map doesn't load"
**Solution**: Make sure backend is running on port 3000
```bash
cd backend_mysql
npm run dev
```

### Issue: "Markers don't show"
**Solution**: Check if barangays have latitude/longitude:
```bash
# Check database
npx prisma studio
# Look for barangay records with lat/lng values
```

### Issue: "Search gives no results"
**Solution**: Verify database has location data and API is responding:
```bash
curl http://localhost:3000/api/map/data
```

### Issue: "GPS button doesn't work"
**Solution**: 
- Must be HTTPS in production (localhost is OK)
- Grant browser permission for geolocation
- Check browser console for permission errors

---

## 🚀 Next Phase - Advanced Features

### Ready to Add:
1. **Marker Clustering**: `npm install leaflet.markercluster`
2. **Routing**: `npm install leaflet-routing-machine`
3. **Draw Tools**: `npm install leaflet-draw`
4. **Heat Maps**: `npm install leaflet-heat`
5. **GeoJSON Layers**: Upload boundary file to display municipality outline

---

## 📞 File Locations for Reference

| File | Purpose | Location |
|------|---------|----------|
| Map Component | Main UI | `frontend/src/components/Tourism/CityMap.jsx` |
| Configuration | Database setup | `backend_mysql/prisma/schema.prisma` |
| Sample Data | Test locations | `backend_mysql/seedUtilityLocations.js` |
| Public APIs | Map endpoints | `backend_mysql/src/controllers/mapController.js` |
| Admin APIs | Management | `backend_mysql/src/controllers/utilityLocationController.js` |

---

## 🎓 Learning Resources

- **Leaflet.js**: https://leafletjs.com/
- **Leaflet Plugins**: https://leafletjs.com/plugins.html
- **OpenStreetMap**: https://www.openstreetmap.org/
- **Prisma ORM**: https://www.prisma.io/docs/

---

**Status: ✅ Ready to Use!**

Next: Populate your database with actual location data and customize colors/icons to match your municipality branding.
