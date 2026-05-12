import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap, Polyline } from "react-leaflet";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import { X } from "lucide-react";
import L from "leaflet";
import boundaryData from "../../data/Sanjose-Boundary.geojson?raw";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom Icon Definitions
const iconConfigs = {
  barangay: {
    color: "#3B82F6",
    icon: "🏘️",
  },
  tourism: {
    color: "#10B981",
    icon: "🌴",
  },
  event: {
    color: "#F59E0B",
    icon: "📅",
  },
  user: {
    color: "#3B82F6",
    icon: "👤",
  },
  BANK: {
    color: "#8B5CF6",
    icon: "🏦",
  },
  GOVERNMENT: {
    color: "#EF4444",
    icon: "🏛",
  },
  HOSPITAL: {
    color: "#EC4899",
    icon: "🏥",
  },
  FIRE_STATION: {
    color: "#FF6B6B",
    icon: "🚒",
  },
  POLICE_STATION: {
    color: "#1F2937",
    icon: "🚔",
  },
  SCHOOL: {
    color: "#06B6D4",
    icon: "🏫",
  },
  CHURCH: {
    color: "#A855F7",
    icon: "⛪",
  },
  RESTAURANT: {
    color: "#DC2626",
    icon: "🍽️",
  },
  GAS_STATION: {
    color: "#F59E0B",
    icon: "⛽",
  },
  CEMETERY: {
    color: "#6366F1",
    icon: "⛪",
  },
  PHARMACY: {
    color: "#14B8A6",
    icon: "💊",
  },
  MARKET: {
    color: "#F97316",
    icon: "🛒",
  },
  LIBRARY: {
    color: "#8B5CF6",
    icon: "📚",
  },
  PARK: {
    color: "#22C55E",
    icon: "🌳",
  },
  OTHER: {
    color: "#6B7280",
    icon: "📍",
  },
};

// Custom Icon Creator
const createCustomIcon = (type, size = 32) => {
  const config = iconConfigs[type] || iconConfigs.OTHER;
  
  return L.divIcon({
    className: `custom-marker-icon`,
    html: `<div style="
      background-color: ${config.color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: ${size * 0.6}px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      border: 3px solid white;
      cursor: pointer;
    ">${config.icon}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

// User Location Tracker Component
function UserLocationTracker() {
  const map = useMap();
  const [tracking, setTracking] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const markerRef = useRef(null);

  const handleTrackMe = () => {
    if (isTracking) {
      // Turn off tracking - remove marker
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
      setIsTracking(false);
      return;
    }

    // Turn on tracking
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setTracking(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        // Remove old marker if exists
        if (markerRef.current) {
          map.removeLayer(markerRef.current);
        }

        // Create user location marker using custom icon
        const userIcon = createCustomIcon("user", 40);

        const marker = L.marker([latitude, longitude], { icon: userIcon })
          .bindPopup("<div className='font-semibold text-sm'>Your Location</div>")
          .addTo(map);

        markerRef.current = marker;

        // Animate to user location
        map.setView([latitude, longitude], 15, {
          animate: true,
          duration: 0.8,
        });

        setTracking(false);
        setIsTracking(true);
      },
      (error) => {
        console.error("Error getting geolocation:", error);
        setTracking(false);
        alert("Unable to get your location. Please enable location services.");
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <button
      onClick={handleTrackMe}
      disabled={tracking}
      className={`absolute bottom-16 right-4 p-2 px-3 rounded-lg shadow-lg hover:shadow-xl transition-all z-9999 text-lg font-semibold border ${
        tracking 
          ? "opacity-50 cursor-not-allowed bg-gray-300 border-gray-400" 
          : isTracking 
          ? "bg-blue-600 text-white border-blue-700 hover:bg-blue-700" 
          : "bg-white text-gray-800 border-gray-300 hover:bg-gray-50"
      }`}
      title={isTracking ? "Turn off location tracking" : "Track my location"}
    >
      {tracking ? "⏳" : isTracking ? "✕" : "👤"}
    </button>
  );
}

// Map Layer Switcher Component
function MapLayerSwitcher({ satelliteMode, setSatelliteMode }) {
  const map = useMap();
  const [tileLayer, setTileLayer] = useState(null);

  const toggleLayer = () => {
    if (!satelliteMode) {
      // Switch to satellite
      if (tileLayer) map.removeLayer(tileLayer);
      const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri",
          maxZoom: 18,
        }
      ).addTo(map);
      setTileLayer(satelliteLayer);
      setSatelliteMode(true);
    } else {
      // Switch back to standard
      if (tileLayer) map.removeLayer(tileLayer);
      const standardLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }
      ).addTo(map);
      setTileLayer(standardLayer);
      setSatelliteMode(false);
    }
  };

  return (
    <button
      onClick={toggleLayer}
      className="absolute bottom-4 right-4 bg-white p-2 px-3 rounded-lg shadow-lg hover:shadow-xl transition-all z-9999 text-sm font-semibold border border-gray-300"
    >
      {satelliteMode ? "🗺️ Standard" : "🛰️ Satellite"}
    </button>
  );
}

// Clear Navigation Button Component
function ClearNavigationButton({ navigationRoute, onClear }) {
  if (!navigationRoute) return null;

  return (
    <button
      onClick={onClear}
      className="absolute bottom-28 right-4 bg-red-500 text-white p-2 px-3 rounded-lg shadow-lg hover:shadow-xl hover:bg-red-600 transition-all z-9999 text-sm font-semibold border border-red-600"
      title="Clear navigation"
    >
      ✕ Clear Route
    </button>
  );
}

// Route Preference Button Component
function RoutePreferenceButton({ navigationRoute, routePreference, setRoutePreference }) {
  const [showMenu, setShowMenu] = useState(false);

  if (!navigationRoute) return null;

  return (
    <div className="absolute bottom-40 right-4 z-9999">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="bg-white p-2 px-3 rounded-lg shadow-lg hover:shadow-xl transition-all text-sm font-semibold border border-gray-300 hover:bg-gray-50"
        title="Route preference"
      >
        🛣️ Route
      </button>

      {showMenu && (
        <div className="absolute bottom-full right-0 mb-2 bg-white border border-gray-300 rounded-lg shadow-lg w-48 overflow-hidden">
          {/* Route Preference Options */}
          <div className="p-2">
            <label className="block text-xs font-semibold text-gray-700 mb-2">Route Type:</label>
            <select
              value={routePreference}
              onChange={(e) => {
                setRoutePreference(e.target.value);
                setShowMenu(false);
              }}
              className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="shortest">Shortest Route</option>
              <option value="mainroads">Main Roads First</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// Boundary Layer Component - Renders GeoJSON boundary
function BoundaryLayer() {
  const map = useMap();

  useEffect(() => {
    if (!boundaryData) return;

    try {
      const geoJsonData = JSON.parse(boundaryData);
      
      // Create GeoJSON layer
      L.geoJSON(geoJsonData, {
        style: {
          color: "#2563EB",
          weight: 3,
          opacity: 0.7,
          dashArray: "5, 5",
          fillOpacity: 0.05,
        },
      }).addTo(map);

      // Calculate bounds from GeoJSON
      const bounds = L.geoJSON(geoJsonData).getBounds();
      
      // Set max bounds to restrict panning
      map.setMaxBounds(bounds);
    } catch (error) {
      console.error("Error rendering boundary:", error);
    }
  }, [map]);

  return null;
}

// Map Controller Component - Handles zoom to selected marker
function MapController({ selectedMarker }) {
  const map = useMap();

  useEffect(() => {
    if (selectedMarker && selectedMarker.latitude && selectedMarker.longitude) {
      // Zoom to the selected location with a nice animation
      map.setView([selectedMarker.latitude, selectedMarker.longitude], 15, {
        animate: true,
        duration: 0.8,
      });
    }
  }, [selectedMarker, map]);

  return null;
}

// Map Resizer Component - Recalculates map size when sidebar changes
function MapResizer({ sidebarOpen }) {
  const map = useMap();

  useEffect(() => {
    // Invalidate size and redraw the map when sidebar opens/closes
    setTimeout(() => {
      map.invalidateSize();
    }, 300); // Wait for transition to complete
  }, [sidebarOpen, map]);

  return null;
}

// Route Navigation Component - Shows user location and draws route polyline
function RouteNavigation({ navigationRoute, navigationUserLocation }) {
  return (
    <>
      {/* Draw red polyline route */}
      {navigationRoute && navigationRoute.length >= 2 && (
        <Polyline
          positions={navigationRoute}
          color="#EF4444"
          weight={4}
          opacity={0.8}
          dashArray="5, 5"
        />
      )}
      
      {/* Show user location marker during navigation */}
      {navigationUserLocation && (
        <Marker
          position={[navigationUserLocation.latitude, navigationUserLocation.longitude]}
          icon={createCustomIcon("user", 40)}
        >
          <Popup>
            <div className="font-semibold text-sm">Your Location</div>
          </Popup>
        </Marker>
      )}
    </>
  );
}

function CityMap() {
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filteredData, setFilteredData] = useState(null);
  const [satelliteMode, setSatelliteMode] = useState(false);
  const [navigationRoute, setNavigationRoute] = useState(null);
  const [navigationUserLocation, setNavigationUserLocation] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routePreference, setRoutePreference] = useState("shortest"); // shortest, mainroads
  const sectionRef = useRef(null);

  // Scroll to section on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Fetch Map Data
  useEffect(() => {
    const fetchMapData = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/map/data");
        console.log("Map data:", data.data);
        setMapData(data.data);
        setFilteredData(data.data);
      } catch (error) {
        console.error("Error fetching map data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMapData();
  }, []);

  // Handle Category Filter
  useEffect(() => {
    if (!mapData) return;

    let filtered = {
      barangays: mapData.barangays || [],
      tourism: mapData.tourism || [],
      utilityLocations: mapData.utilityLocations || [],
    };

    if (selectedCategory !== "all") {
      if (selectedCategory === "barangay") {
        filtered = { barangays: filtered.barangays, tourism: [], utilityLocations: [] };
      } else if (selectedCategory === "tourism") {
        filtered = { barangays: [], tourism: filtered.tourism, utilityLocations: [] };
      } else {
        // Utility locations by type
        filtered = { 
          barangays: [], 
          tourism: [], 
          utilityLocations: filtered.utilityLocations.filter(u => u.type === selectedCategory) 
        };
      }
    }

    setFilteredData(filtered);
    setSelectedMarker(null);
  }, [selectedCategory, mapData]);

  // Re-fetch route when preference changes during active navigation
  useEffect(() => {
    if (!navigationUserLocation || !selectedMarker) return;

    const refetchRoute = async () => {
      const { latitude, longitude } = navigationUserLocation;
      const { latitude: destLat, longitude: destLng } = selectedMarker;

      try {
        let osrmUrl;

        if (routePreference === "shortest") {
          // Fetch shortest/direct route
          osrmUrl = `https://router.project-osrm.org/route/v1/driving/${longitude},${latitude};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
        } else if (routePreference === "mainroads") {
          // Fetch route via waypoint to force alternative path
          const midLat = (latitude + destLat) / 2;
          const midLng = (longitude + destLng) / 2;
          const offsetLat = midLat + 0.005;
          
          osrmUrl = `https://router.project-osrm.org/route/v1/driving/${longitude},${latitude};${midLng},${offsetLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
        }

        const response = await fetch(osrmUrl);
        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          const distance = (route.distance / 1000).toFixed(2);
          const duration = Math.round(route.duration / 60);

          setNavigationRoute(coordinates);
          console.log(`Route updated: ${distance}km, ${duration}min (${routePreference})`);
        }
      } catch (error) {
        console.error("Error refetching route:", error);
      }
    };

    refetchRoute();
  }, [routePreference, navigationUserLocation, selectedMarker]);

  // Handle Search
  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (value.trim() === "") {
      setShowSearchResults(false);
      setSearchResults([]);
      return;
    }

    try {
      const { data } = await axiosInstance.get(`/map/search?query=${value}`);
      setSearchResults(data.results || []);
      setShowSearchResults(true);
    } catch (error) {
      console.error("Error searching:", error);
    }
  };

  // Handle Navigate - Get user location and create route via OSRM
  const handleNavigate = (destination) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setRouteLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Store user location
        setNavigationUserLocation({
          latitude,
          longitude,
        });

        // Fetch route from OSRM (Open Source Routing Machine)
        if (destination.latitude && destination.longitude) {
          try {
            // OSRM API expects longitude first, then latitude
            let osrmUrl;

            if (routePreference === "shortest") {
              // Fetch shortest/direct route
              osrmUrl = `https://router.project-osrm.org/route/v1/driving/${longitude},${latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson&steps=true`;
            } else if (routePreference === "mainroads") {
              // Fetch route via waypoint to force alternative path (usually main roads)
              const midLat = (latitude + destination.latitude) / 2;
              const midLng = (longitude + destination.longitude) / 2;
              const offsetLat = midLat + 0.005; // Small offset to force different route
              
              osrmUrl = `https://router.project-osrm.org/route/v1/driving/${longitude},${latitude};${midLng},${offsetLat};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson&steps=true`;
            }

            const response = await fetch(osrmUrl);
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
              // Get the first route from the response
              const route = data.routes[0];
              const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
              const distance = (route.distance / 1000).toFixed(2); // km
              const duration = Math.round(route.duration / 60); // minutes

              setNavigationRoute(coordinates);

              console.log(`Route: ${distance}km, ${duration}min (${routePreference})`);
            } else {
              throw new Error("No route found");
            }
          } catch (error) {
            console.error("Error fetching OSRM route:", error);
            // Fallback to straight line if OSRM fails
            const straightRoute = [
              [latitude, longitude],
              [destination.latitude, destination.longitude],
            ];
            setNavigationRoute(straightRoute);
            alert("Could not fetch optimal route. Showing direct path.");
          }
        }

        // Close sidebar after navigation starts
        setSidebarOpen(false);
        setRouteLoading(false);
      },
      (error) => {
        console.error("Error getting geolocation:", error);
        setRouteLoading(false);
        alert("Unable to get your location. Please enable location services.");
      },
      { enableHighAccuracy: true }
    );
  };

  // Clear navigation route
  const clearNavigation = () => {
    setNavigationRoute(null);
    setNavigationUserLocation(null);
  };

  // Get all locations flattened for sidebar
  const getAllLocations = () => {
    if (!filteredData) return [];

    const locations = [
      ...(filteredData.barangays || []).map((b) => ({ ...b, type: "barangay" })),
      ...(filteredData.tourism || []).map((t) => ({ ...t, type: "tourism" })),
      ...(filteredData.utilityLocations || []).map((u) => ({ ...u, type: "utility" })),
    ];

    return locations;
  };

  if (loading) {
    return (
      <div ref={sectionRef} className="w-full h-screen flex relative bg-white">
        {/* Show map immediately even while loading */}
        <MapContainer
          center={[13.6, 123.4]}
          zoom={13}
          style={{ width: "100%", height: "100%", zIndex: 1 }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <BoundaryLayer />
          <MapController selectedMarker={selectedMarker} />
          <UserLocationTracker />
          <RouteNavigation navigationRoute={navigationRoute} navigationUserLocation={navigationUserLocation} />
          <MapLayerSwitcher satelliteMode={satelliteMode} setSatelliteMode={setSatelliteMode} />
          <ClearNavigationButton navigationRoute={navigationRoute} onClear={clearNavigation} />
        </MapContainer>

        {/* Loading Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-50 rounded">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading map data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="w-full h-screen flex relative bg-white">
      {/* SIDEBAR - Search + Filters + Locations List */}
      <div
        className={`absolute left-0 top-0 h-screen transition-all duration-300 shadow-xl overflow-hidden flex flex-col ${
          sidebarOpen ? "w-80" : "w-0"
        } ${!satelliteMode ? "bg-gray-900" : "bg-white"}`}
        style={{ zIndex: 30 }}
      >
        {/* Sidebar Content */}
        <div className="h-full flex flex-col">
          {/* Search Bar + Filters - Horizontal Layout */}
          <div className={`p-4 ${
            !satelliteMode ? "border-b border-gray-700" : "border-b border-gray-200"
          }`}>
            <div className="relative mb-3">
              <input
                type="text"
                placeholder="Search locations..."
                value={searchQuery}
                onChange={handleSearch}
                className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${
                  !satelliteMode
                    ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                }`}
              />
              
              {/* Search Results Dropdown */}
              {showSearchResults && searchResults.length > 0 && (
                <div className={`absolute top-full left-0 right-0 rounded-lg mt-2 shadow-lg max-h-48 overflow-y-auto z-50 ${
                  !satelliteMode
                    ? "bg-gray-800 border border-gray-700"
                    : "bg-white border border-gray-300"
                }`}>
                  {searchResults.map((result, idx) => (
                    <div
                      key={`${result.id}-${idx}`}
                      onClick={() => {
                        setSelectedMarker(result);
                        setShowSearchResults(false);
                        setSearchQuery("");
                      }}
                      className={`px-4 py-2 cursor-pointer last:border-b-0 transition-all ${
                        !satelliteMode
                          ? "hover:bg-gray-700 border-b border-gray-700"
                          : "hover:bg-gray-100 border-b border-gray-200"
                      }`}
                    >
                      <p className={`font-semibold text-sm ${
                        !satelliteMode ? "text-white" : "text-gray-800"
                      }`}>
                        {result.name || result.title}
                      </p>
                      <p className={`text-xs mt-0.5 ${
                        !satelliteMode ? "text-gray-400" : "text-gray-500"
                      }`}>
                        {result.address || result.venue || result.synopsis || ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Filter Buttons - Horizontal */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All" },
                { id: "barangay", label: "Barangays" },
                { id: "tourism", label: "Tourism" },
                { id: "event", label: "Events" },
                { id: "BANK", label: "Banks" },
                { id: "GOVERNMENT", label: "Government" },
                { id: "HOSPITAL", label: "Hospital" },
                { id: "FIRE_STATION", label: "Fire Station" },
                { id: "POLICE_STATION", label: "Police" },
                { id: "SCHOOL", label: "School" },
                { id: "CHURCH", label: "Church" },
                { id: "RESTAURANT", label: "Restaurant" },
                { id: "GAS_STATION", label: "Gas Station" },
                { id: "PHARMACY", label: "Pharmacy" },
                { id: "CEMETERY", label: "Cemetery" },
                { id: "MARKET", label: "Market" },
                { id: "LIBRARY", label: "Library" },
                { id: "PARK", label: "Park" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                    selectedCategory === cat.id
                      ? "bg-blue-800 text-white"
                      : !satelliteMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Header */}
          <div className={`px-4 py-3 border-b ${
            !satelliteMode
              ? "border-gray-700 bg-gray-800"
              : "border-gray-200 bg-blue-50"
          }`}>
            <h3 className={`font-semibold ${
              !satelliteMode ? "text-white" : "text-gray-800"
            }`}>Results</h3>
          </div>

          {/* Locations List or Selected Details */}
          <div className="flex-1 overflow-y-auto">
            {selectedMarker ? (
              /* Selected Marker Details in Sidebar */
              <div className="p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h2 className={`text-lg font-bold flex-1 ${
                    !satelliteMode ? "text-white" : "text-gray-800"
                  }`}>
                    {selectedMarker.name || selectedMarker.title}
                  </h2>
                  <button
                    onClick={() => setSelectedMarker(null)}
                    className={`shrink-0 ml-2 ${
                      !satelliteMode
                        ? "text-gray-500 hover:text-gray-300"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <X size={20} />
                  </button>
                </div>

                {selectedMarker.photo && (
                  <img
                    src={getImageUrl(selectedMarker.photo)}
                    alt={selectedMarker.name || selectedMarker.title}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                )}

                <div className={`space-y-3 text-sm ${
                  !satelliteMode ? "text-gray-300" : "text-gray-700"
                }`}>
                  {selectedMarker.address && (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0">📍</span>
                      <span>{selectedMarker.address}</span>
                    </div>
                  )}
                  {selectedMarker.venue && (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0">📍</span>
                      <span>{selectedMarker.venue}</span>
                    </div>
                  )}
                  {selectedMarker.phone && (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0">📞</span>
                      <a href={`tel:${selectedMarker.phone}`} className={`hover:underline ${
                        !satelliteMode ? "text-blue-400" : "text-blue-600"
                      }`}>
                        {selectedMarker.phone}
                      </a>
                    </div>
                  )}
                  {selectedMarker.email && (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0">✉️</span>
                      <a href={`mailto:${selectedMarker.email}`} className={`hover:underline break-all ${
                        !satelliteMode ? "text-blue-400" : "text-blue-600"
                      }`}>
                        {selectedMarker.email}
                      </a>
                    </div>
                  )}
                  {selectedMarker.synopsis && (
                    <p className={`pt-2 ${
                      !satelliteMode ? "text-gray-400" : "text-gray-600"
                    }`}>{selectedMarker.synopsis}</p>
                  )}
                  {selectedMarker.description && (
                    <p className={`pt-2 ${
                      !satelliteMode ? "text-gray-400" : "text-gray-600"
                    }`}>{selectedMarker.description}</p>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-all text-sm font-semibold">
                    Details
                  </button>
                  <button 
                    onClick={() => handleNavigate(selectedMarker)}
                    disabled={routeLoading}
                    className={`flex-1 py-2 rounded-lg transition-all text-sm font-semibold ${
                      routeLoading
                        ? "opacity-50 cursor-not-allowed bg-gray-400 text-white"
                        : !satelliteMode
                        ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                  >
                    {routeLoading ? "⏳ Routing..." : "Navigate"}
                  </button>
                </div>
              </div>
            ) : (
              /* Locations List */
              <>
                {getAllLocations().length === 0 ? (
                  <div className={`p-4 text-center ${
                    !satelliteMode ? "text-gray-400" : "text-gray-500"
                  }`}>
                    <p className="text-sm">No locations found</p>
                  </div>
                ) : (
                  <div className="p-2">
                    {getAllLocations().map((location) => (
                      <div
                        key={location.id}
                        onClick={() => setSelectedMarker(location)}
                        className={`p-3 mb-2 rounded-lg cursor-pointer transition-all border-l-4 ${
                          selectedMarker?.id === location.id
                            ? !satelliteMode
                              ? "bg-gray-700 border-l-blue-400"
                              : "bg-blue-50 border-l-blue-500"
                            : !satelliteMode
                            ? "bg-gray-800 border-l-transparent hover:bg-gray-700"
                            : "bg-gray-50 border-l-transparent hover:bg-gray-100"
                        }`}
                      >
                        <p className={`font-semibold text-sm ${
                          !satelliteMode ? "text-white" : "text-gray-800"
                        }`}>
                          {location.name || location.title}
                        </p>
                        <p className={`text-xs mt-1 line-clamp-2 ${
                          !satelliteMode ? "text-gray-400" : "text-gray-500"
                        }`}>
                          {location.address || location.venue || location.synopsis || ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Toggle Sidebar Button - Moves with sidebar, positioned at middle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className={`absolute top-1/2 -translate-y-1/2 bg-white p-2.5 rounded-r-lg shadow-lg hover:shadow-xl transition-all z-50 border border-l-0 border-gray-300 ${
          sidebarOpen ? "left-80" : "left-0"
        }`}
        title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
      >
        {sidebarOpen ? "◀" : "▶"}
      </button>

      {/* Map Container - Always display map with boundary, add markers when data is available */}
      <div 
        className="flex-1 relative w-full h-full transition-all duration-300 overflow-hidden" 
        style={{ 
          marginLeft: sidebarOpen ? '320px' : '0px',
          zIndex: 0 
        }}
      >
        <MapContainer
          center={[13.70, 123.59]}
          zoom={13}
          minZoom={13}
          maxZoom={18}
          scrollWheelZoom={true}
          className="w-full h-full"
          style={{ zIndex: 0 }}
          whenCreated={(map) => {
            setTimeout(() => {
              map.invalidateSize();
            }, 100);
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Map Controller - Handles zoom to selected location */}
          <MapController selectedMarker={selectedMarker} />
          
          {/* Map Resizer - Recalculates size when sidebar changes */}
          <MapResizer sidebarOpen={sidebarOpen} />
          
          {/* User Location Tracker */}
          <UserLocationTracker />
          
          {/* Route Navigation - Shows user location and draws polyline */}
          <RouteNavigation navigationRoute={navigationRoute} navigationUserLocation={navigationUserLocation} />
          
          {/* Map Layer Switcher */}
          <MapLayerSwitcher satelliteMode={satelliteMode} setSatelliteMode={setSatelliteMode} />
          
          {/* Route Preference Button */}
          <RoutePreferenceButton 
            navigationRoute={navigationRoute} 
            routePreference={routePreference}
            setRoutePreference={setRoutePreference}
          />
          
          {/* Clear Navigation Button */}
          <ClearNavigationButton navigationRoute={navigationRoute} onClear={clearNavigation} />
          
          {/* Boundary Layer - Always shown */}
          <BoundaryLayer />

          {/* Barangay Markers - Only when data available */}
          {filteredData && (filteredData.barangays || []).map((location) => 
            location.latitude && location.longitude ? (
              <Marker
                key={`barangay-${location.id}`}
                position={[location.latitude, location.longitude]}
                icon={createCustomIcon("barangay", 40)}
                eventHandlers={{
                  click: () => {
                    setSelectedMarker({ ...location, type: "barangay" });
                    setSidebarOpen(true);
                  },
                }}
              >
                <Tooltip permanent direction="right" offset={[15, 0]} className="location-label">
                  <div className="font-semibold text-xs">{location.name}</div>
                </Tooltip>
              </Marker>
            ) : null
          )}

          {/* Tourism Markers - Only when data available */}
          {filteredData && (filteredData.tourism || []).map((location) => 
            location.latitude && location.longitude ? (
              <Marker
                key={`tourism-${location.id}`}
                position={[location.latitude, location.longitude]}
                icon={createCustomIcon("tourism", 40)}
                eventHandlers={{
                  click: () => {
                    setSelectedMarker({ ...location, type: "tourism" });
                    setSidebarOpen(true);
                  },
                }}
              >
                <Tooltip permanent direction="right" offset={[15, 0]} className="location-label">
                  <div className="font-semibold text-xs">{location.title || location.name}</div>
                </Tooltip>
              </Marker>
            ) : null
          )}

          {/* Utility Location Markers - Only when data available */}
          {filteredData && (filteredData.utilityLocations || []).map((location) => 
            location.latitude && location.longitude ? (
              <Marker
                key={`utility-${location.id}`}
                position={[location.latitude, location.longitude]}
                icon={createCustomIcon(location.type || "OTHER", 40)}
                eventHandlers={{
                  click: () => {
                    setSelectedMarker({ ...location, type: "utility" });
                    setSidebarOpen(true);
                  },
                }}
              >
                <Tooltip permanent direction="right" offset={[15, 0]} className="location-label">
                  <div className="font-semibold text-xs">{location.name}</div>
                </Tooltip>
              </Marker>
            ) : null
          )}
        </MapContainer>
      </div>

      <style>{`
        .custom-marker-icon:hover {
          filter: brightness(1.1);
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .leaflet-control {
          z-index: 10 !important;
        }
        .leaflet-top {
          z-index: 10 !important;
        }
        .leaflet-bottom {
          z-index: 10 !important;
        }
        .leaflet-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .leaflet-tooltip-left::before {
          border-left-color: transparent !important;
        }
        .location-label {
          color: white !important;
          font-weight: 600 !important;
          font-size: 12px !important;
          text-shadow: 0 1px 3px rgba(0,0,0,0.5);
        }
      `}</style>
    </div>
  );
}

export default CityMap;
