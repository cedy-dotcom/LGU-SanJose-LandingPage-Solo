import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import { X } from "lucide-react";
import L from "leaflet";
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

function CentralSector() {
  const navigate = useNavigate();
  const [barangays, setBarangays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedMap, setExpandedMap] = useState(null);

  // Fetch barangays from API
  useEffect(() => {
    const fetchBarangays = async () => {
      try {
        const { data } = await axiosInstance.get("/public/barangay/sectors/central");
        setBarangays(data.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching barangays:", error);
        setLoading(false);
      }
    };
    fetchBarangays();
  }, []);

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center min-h-screen">
        <p className="text-gray-600">Loading barangays...</p>
      </div>
    );
  }

  if (barangays.length === 0) {
    return (
      <div className="w-full flex justify-center items-center min-h-screen">
        <p className="text-gray-600">No barangays found</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full flex justify-center mt-6 sm:mt-8 md:mt-10 px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 text-center">
          Central Sector
        </h1>
      </div>

      <section className="py-6 px-4 sm:px-6 md:px-6 grid grid-cols-1 gap-12 max-w-6xl mx-auto">
        {barangays.map((barangay) => (
          <div key={barangay.id} className="flex flex-col lg:flex-row bg-white shadow-md hover:shadow-xl rounded-2xl overflow-hidden gap-6">
            
            {/* LEFT SIDE - IMAGE AND INFO */}
            <div className="flex flex-col md:flex-row md:w-1/2 p-6 gap-6">
              <figure className="flex flex-col items-center text-center shrink-0">
                {barangay.photo ? (
                  <img 
                    src={getImageUrl(barangay.photo)}
                    alt={barangay.name}
                    className="
                      w-40 h-40 
                      sm:w-52 sm:h-52 
                      md:w-60 md:h-60 
                      object-cover rounded-xl
                    "
                  />
                ) : (
                  <div className="w-40 h-40 sm:w-52 sm:h-52 md:w-60 md:h-60 bg-gray-200 rounded-xl flex items-center justify-center">
                    <span className="text-gray-400">No Image</span>
                  </div>
                )}

                <figcaption className="mt-3 text-center px-2 sm:px-0 flex-1 flex flex-col justify-end">
                  {/* Name */}
                  <p className="font-semibold text-base sm:text-lg md:text-xl text-gray-700 leading-tight">
                    {barangay.name || "N/A"}
                  </p>
                  
                  {/* Address */}
                  {barangay.address && (
                    <p className="text-gray-500 text-xs sm:text-sm mt-1">
                      {barangay.address}
                    </p>
                  )}
                </figcaption>
              </figure>

              <div className="flex flex-col flex-1 w-full">         
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center md:text-left mb-4">
                  {barangay.name}
                </h2>
                
                {/* Description */}
                {barangay.description ? (
                  <p className="text-gray-600 text-sm sm:text-base mb-4 flex-1">
                    {barangay.description}
                  </p>
                ) : null}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  {barangay.population && (
                    <div>
                      <p className="text-gray-500 font-semibold">Population</p>
                      <p className="text-gray-800">{barangay.population?.toLocaleString() || "N/A"}</p>
                    </div>
                  )}
                  {barangay.households && (
                    <div>
                      <p className="text-gray-500 font-semibold">Households</p>
                      <p className="text-gray-800">{barangay.households?.toLocaleString() || "N/A"}</p>
                    </div>
                  )}
                  {barangay.landArea && (
                    <div>
                      <p className="text-gray-500 font-semibold">Land Area</p>
                      <p className="text-gray-800">{barangay.landArea} km²</p>
                    </div>
                  )}
                  {barangay.density && (
                    <div>
                      <p className="text-gray-500 font-semibold">Density</p>
                      <p className="text-gray-800">{barangay.density}/km²</p>
                    </div>
                  )}
                </div>

                {/* Contact Info */}
                <div className="space-y-1 mb-4 text-sm">
                  {barangay.email && (
                    <p className="text-gray-600">
                      <span className="font-semibold">Email:</span> {barangay.email}
                    </p>
                  )}
                  {barangay.facebookPage && (
                    <a
                      href={barangay.facebookPage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 transition"
                    >
                      <span className="font-semibold">Facebook:</span> Visit Page
                    </a>
                  )}
                </div>

                <div className="mt-auto flex justify-center md:justify-end">
                  <button
                    onClick={() => navigate(`/CentralSector/CentralOfficials/${barangay.id}`)}
                    className="
                      px-5 py-2 
                      text-sm sm:text-base
                      bg-blue-600 text-white 
                      rounded-lg 
                      hover:bg-blue-700 
                      transition
                    "
                  >
                    Officials
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - MAP PREVIEW */}
            <div className="w-full lg:w-1/2 p-6">
              {barangay.latitude && barangay.longitude ? (
                <div className="space-y-4">
                  {/* Location Table Preview */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-3">Location</h3>
                    <table className="w-full text-sm">
                      <tbody className="space-y-2">
                        <tr>
                          <td className="font-semibold text-gray-600 py-1">Latitude:</td>
                          <td className="text-gray-800 py-1">{barangay.latitude}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold text-gray-600 py-1">Longitude:</td>
                          <td className="text-gray-800 py-1">{barangay.longitude}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* View Map Button */}
                  <button
                    onClick={() => setExpandedMap(barangay)}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                  >
                    View on Map
                  </button>

                  {/* External Map Link */}
                  {barangay.googleMapsLink && (
                    <a
                      href={barangay.googleMapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-2 px-4 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition text-sm font-semibold text-center"
                    >
                      View Location
                    </a>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 text-center">
                  <p className="text-gray-500">Location data not available</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* EXPANDED MAP MODAL */}
      {expandedMap && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-2 sm:p-4"
          onClick={() => setExpandedMap(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden w-full max-w-2xl md:max-w-5xl lg:max-w-6xl h-125 md:h-137.5 lg:h-175 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center p-3 sm:p-4 border-b border-gray-200">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 truncate">{expandedMap.name}</h2>
              <button
                onClick={() => setExpandedMap(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            {/* Map Container */}
            <div className="flex-1 w-full overflow-hidden">
              <MapContainer
                key={expandedMap.id}
                center={[expandedMap.latitude, expandedMap.longitude]}
                zoom={16}
                scrollWheelZoom={true}
                className="w-full h-full"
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
                <Marker position={[expandedMap.latitude, expandedMap.longitude]}>
                  <Popup>
                    <div className="text-center">
                      <h3 className="font-semibold">{expandedMap.name}</h3>
                      {expandedMap.address && <p className="text-sm">{expandedMap.address}</p>}
                      <p className="text-xs text-gray-600 mt-1">
                        {expandedMap.latitude}, {expandedMap.longitude}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CentralSector;