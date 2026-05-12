import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const availableBarangays = [
  "Danlog",
  "Del Carmen",
  "San Antonio",
  "San Juan",
  "San Vicente",
  "Santa Cruz",
  "Soledad",
];

const CentralSectorAdmin = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [selectedBarangay, setSelectedBarangay] = useState("");
  const [selectedBarangayId, setSelectedBarangayId] = useState(null);
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [population, setPopulation] = useState("");
  const [households, setHouseholds] = useState("");
  const [landArea, setLandArea] = useState("");
  const [density, setDensity] = useState("");
  const [email, setEmail] = useState("");
  const [facebookPage, setFacebookPage] = useState("");
  const [featured, setFeatured] = useState(false);

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [viewMode, setViewMode] = useState(false);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  // Fetch CENTRAL sector barangays on mount
  useEffect(() => {
    const fetchBarangays = async () => {
      try {
        const { data: response } = await axiosInstance.get("/barangays/central");
        setData(response.data || []);
      } catch (err) {
        console.error("Error fetching barangays:", err);
        setNotification("Failed to load barangays");
        setNotificationType("error");
        setTimeout(() => setNotification(""), 3000);
      }
    };
    fetchBarangays();
  }, []);

  const isBarangayUsed = (barangayName) => {
    return data.some(
      (item) => item.name === barangayName && item.id !== selectedBarangayId
    );
  };

  const resetForm = () => {
    setSelectedBarangay("");
    setSelectedBarangayId(null);
    setAddress("");
    setDescription("");
    setLocation("");
    setLatitude("");
    setLongitude("");
    setPopulation("");
    setHouseholds("");
    setLandArea("");
    setDensity("");
    setEmail("");
    setFacebookPage("");
    setFeatured(false);
    setPreview(null);
    setFileName("");
    setFile(null);
    setStep(1);
    setEditIndex(null);
    setViewMode(false);
  };

  const handleImageUpload = (file) => {
    if (!file) return;
    setFile(file);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => handleImageUpload(e.target.files[0]);
  const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);
  const handleDrop = (e) => { e.preventDefault(); setDragActive(false); handleImageUpload(e.dataTransfer.files[0]); };
  const removeImage = () => { setPreview(null); setFileName(""); setFile(null); };

  const handleSave = async () => {
    // Validate required fields
    if (!selectedBarangay || !address || !description) {
      alert("Barangay, Address, and Description are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const formData = new FormData();
      formData.append("name", selectedBarangay);
      formData.append("address", address);
      formData.append("description", description);
      formData.append("googleMapsLink", location);
      formData.append("sector", "CENTRAL");
      if (latitude) formData.append("latitude", parseFloat(latitude));
      if (longitude) formData.append("longitude", parseFloat(longitude));
      if (population) formData.append("population", parseInt(population));
      if (households) formData.append("households", parseInt(households));
      if (landArea) formData.append("landArea", parseFloat(landArea));
      if (density) formData.append("density", parseFloat(density));
      if (email) formData.append("email", email);
      if (facebookPage) formData.append("facebookPage", facebookPage);      formData.append("featured", featured ? "true" : "false");      if (file) formData.append("photo", file);

      if (editIndex !== null) {
        // Update existing barangay
        const barangayId = data[editIndex].id;
        await axiosInstance.patch(`/barangays/update/${barangayId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        // Add new barangay
        await axiosInstance.post("/barangays/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);

      // Refresh data from backend
      const { data: response } = await axiosInstance.get("/barangays/central");
      setData(response.data || []);
    } catch (error) {
      console.error("Error saving barangay:", error);
      setNotification(error.response?.data?.message || "Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  const handleView = (index) => {
    const item = data[index];
    setSelectedBarangay(item.name);
    setSelectedBarangayId(item.id);
    setAddress(item.address || "");
    setDescription(item.description || "");
    setLocation(item.googleMapsLink || "");
    setLatitude(item.latitude || "");
    setLongitude(item.longitude || "");
    setPopulation(item.population || "");
    setHouseholds(item.households || "");
    setLandArea(item.landArea || "");
    setDensity(item.density || "");
    setEmail(item.email || "");
    setFacebookPage(item.facebookPage || "");
    setFeatured(item.featured || false);
    setPreview(item.photo ? getImageUrl(item.photo) : null);
    setFile(null);
    setEditIndex(index);
    setViewMode(true);
    setStep(3);
    setOpen(true);
  };

  const handleEdit = (index) => {
    const item = data[index];
    setSelectedBarangay(item.name);
    setSelectedBarangayId(item.id);
    setAddress(item.address || "");
    setDescription(item.description || "");
    setLocation(item.googleMapsLink || "");
    setLatitude(item.latitude || "");
    setLongitude(item.longitude || "");
    setPopulation(item.population || "");
    setHouseholds(item.households || "");
    setLandArea(item.landArea || "");
    setDensity(item.density || "");
    setEmail(item.email || "");
    setFacebookPage(item.facebookPage || "");
    setFeatured(item.featured || false);
    setPreview(item.photo ? getImageUrl(item.photo) : null);
    setFile(null);
    setEditIndex(index);
    setViewMode(false);
    setStep(2);
    setOpen(true);
  };

  const handleDelete = async (index) => {
    if (!window.confirm("Delete this record?")) return;

    try {
      const barangayId = data[index].id;
      await axiosInstance.delete(`/barangays/delete/${barangayId}`);

      // Refresh data from backend
      const { data: response } = await axiosInstance.get("/barangays/central");
      setData(response.data || []);

      setNotification("Successfully Deleted!");
      setNotificationType("success");
    } catch (error) {
      console.error("Error deleting barangay:", error);
      setNotification(error.response?.data?.message || "Failed to delete!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  return (
    <div className="p-3 md:p-6 bg-white rounded-xl shadow">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-50 px-4 md:px-6 py-3 rounded-lg text-center border shadow-lg transition-all duration-300 mx-2 max-w-xs md:max-w-sm
            ${
              notificationType === "success"
                ? "bg-green-100 text-green-700 border-green-300"
                : "bg-red-100 text-red-700 border-red-300"
            }`}
        >
          {notification}
        </div>
      )}
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-0 mb-6">
        <h1 className="text-xl md:text-2xl font-bold">Central Sector</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            onClick={() => { resetForm(); setOpen(true); }}
            className="bg-blue-800 text-white px-3 md:px-4 py-2 rounded-md hover:bg-primary/80 text-sm md:text-base whitespace-nowrap"
          >
            + Add
          </button>

          <NavLink
            to="/Dashboard/CentralOfficials"
            className={({ isActive }) =>
              isActive
                ? "inline-block bg-blue-700 text-white px-3 md:px-4 py-2 rounded-md text-sm md:text-base whitespace-nowrap shadow-md border-2 border-blue-900 transition-colors"
                : "inline-block bg-primary text-white px-3 md:px-4 py-2 rounded-md hover:bg-primary/80 text-sm md:text-base whitespace-nowrap transition-colors"
            }
          >
            Barangay officials
          </NavLink>
        </div>
      </div>

      {/* Barangay Table - Responsive */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
      <table className="w-full border table-auto">
        <thead className="bg-base-200 sticky top-0">
          <tr>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Barangay</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Image</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Address</th>
            <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Featured</th>
            <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center p-4 text-gray-500 text-sm">
                No data yet
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={item.id} className="hover:bg-gray-50 transition">
                <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base">{item.name}</td>
                <td className="p-2 sm:p-3 md:p-4 border">
                  {item.photo && (
                    <img src={getImageUrl(item.photo)} alt="uploaded" className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded" />
                  )}
                </td>
                <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base truncate max-w-xs">{item.address || "N/A"}</td>
                <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                  {item.featured ? (
                    <span className="inline-block bg-green-100 text-green-700 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold">✓</span>
                  ) : (
                    <span className="inline-block bg-gray-100 text-gray-700 px-2 sm:px-3 py-1 rounded-full text-xs">✗</span>
                  )}
                </td>
                <td className="p-2 sm:p-3 md:p-4 border">
                  <div className="flex flex-col gap-1">
                    <button onClick={() => handleView(index)} className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition">View</button>
                    <button onClick={() => handleEdit(index)} className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition">Edit</button>
                    <button onClick={() => handleDelete(index)} className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition">Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>
     

      {/*Barangay Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-40">
          <div className={`bg-white max-h-[90vh] overflow-y-auto p-4 md:p-6 rounded-lg shadow ${
            viewMode ? "w-full sm:w-2xl" : "w-full sm:w-96"
          }`}>
            {step === 1 && (
              <>
                <h2 className="text-lg md:text-xl font-semibold mb-4">Select Barangay</h2>
                <select
                  value={selectedBarangay}
                  onChange={(e) => setSelectedBarangay(e.target.value)}
                  className="w-full border p-2 rounded mb-4 text-sm"
                >
                  <option value="">Choose Barangay --</option>
                  {availableBarangays.map((barangay) => {
                    const used = isBarangayUsed(barangay);
                    return <option key={barangay} value={barangay} disabled={used}>{barangay} {used ? "(Already Added)" : ""}</option>;
                  })}
                </select>
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                  <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded text-sm">Cancel</button>
                  <button disabled={!selectedBarangay} onClick={() => setStep(2)} className="px-3 py-2 bg-primary text-white rounded text-sm disabled:opacity-50">Next</button>
                </div>
              </>
            )}

            {step === 2 && !viewMode && (
              <>
                <h2 className="text-lg md:text-xl font-semibold mb-4">{editIndex !== null ? "Edit Information" : "Add Information"}</h2>
                <p className="text-xs md:text-sm mb-3">Barangay: <b>{selectedBarangay}</b></p>
                <p className="text-xs md:text-sm mb-3">Sector: <b>CENTRAL</b></p>

                {/* Image Uploader */}
                <div className="mb-4">
                  <label className="text-xs md:text-sm font-medium block mb-2">Upload Image</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-4 md:p-6 text-center cursor-pointer mb-3 transition 
                      ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
                  >
                    {!preview ? (
                      <>
                        <p className="text-gray-500 mb-2 text-xs md:text-sm">Drag & Drop image here</p>
                        <p className="text-xs text-gray-400 mb-3">or click to upload</p>
                        <label className="bg-blue-600 text-white px-3 md:px-4 py-2 rounded cursor-pointer hover:bg-blue-500 transition text-xs md:text-sm inline-block">
                          Choose Image
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                      </>
                    ) : (
                      <div className="relative group">
                        <img src={preview} alt="preview" className="w-full h-32 md:h-44 object-cover rounded-lg" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 md:gap-3 rounded-lg">
                          <label className="bg-white text-black px-2 md:px-3 py-1 rounded cursor-pointer text-xs md:text-sm">
                            Replace
                            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                          </label>
                          <button onClick={removeImage} className="bg-red-500 text-white px-2 md:px-3 py-1 rounded text-xs md:text-sm">Remove</button>
                        </div>
                        {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
                      </div>
                    )}
                  </div>
                </div>

                <input type="text" placeholder="Address (Required)" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border p-2 rounded mb-3 text-sm" />

                <input
                  type="text"
                  placeholder="Location (Google Maps link or coordinates)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full border p-2 rounded mb-3 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <input
                    type="number"
                    placeholder="Latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                    step="any"
                  />
                  <input
                    type="number"
                    placeholder="Longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                    step="any"
                  />
                </div>

                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border p-2 rounded mb-3 text-sm"
                />

                <input
                  type="text"
                  placeholder="Facebook Page"
                  value={facebookPage}
                  onChange={(e) => setFacebookPage(e.target.value)}
                  className="w-full border p-2 rounded mb-3 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <input
                    type="number"
                    placeholder="Population"
                    value={population}
                    onChange={(e) => setPopulation(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Households"
                    value={households}
                    onChange={(e) => setHouseholds(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <input
                    type="number"
                    placeholder="Land Area (sq km)"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                    step="any"
                  />
                  <input
                    type="number"
                    placeholder="Density (per sq km)"
                    value={density}
                    onChange={(e) => setDensity(e.target.value)}
                    className="w-full border p-2 rounded text-sm"
                    step="any"
                  />
                </div>

                <p className="text-xs md:text-sm text-gray-500 mb-1">Enter each bullet on a new line</p>
                <textarea placeholder="Description bullets" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded mb-4 h-24 md:h-28 text-sm" />

                <div className="flex items-center gap-2 mb-4">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="featured" className="text-sm font-medium cursor-pointer">
                    Featured on Homepage
                  </label>
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-between gap-2">
                  {editIndex === null && <button onClick={() => setStep(1)} className="px-3 py-2 bg-gray-300 rounded text-sm">Back</button>}
                  {editIndex !== null && <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded text-sm">Cancel</button>}
                  <button onClick={handleSave} className="px-3 py-2 bg-green-600 text-white rounded text-sm">Save</button>
                </div>
              </>
            )}

            {step === 3 && viewMode && (
              <>
                <h2 className="text-lg md:text-xl font-semibold mb-4">View Details</h2>
                <p className="text-xs md:text-sm mb-3">Barangay: <b>{selectedBarangay}</b></p>
                <p className="text-xs md:text-sm mb-3">Sector: <b>CENTRAL</b></p>

                {/* Image Preview */}
                {preview && (
                  <div className="mb-4">
                    <label className="text-xs md:text-sm font-medium block mb-2">Image</label>
                    <img src={preview} alt="preview" className="w-full h-40 md:h-52 object-cover rounded-lg" />
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Address</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{address || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Location</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded truncate">{location || "N/A"}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Latitude</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{latitude || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Longitude</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{longitude || "N/A"}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Email</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded truncate">{email || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Facebook Page</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded truncate">{facebookPage || "N/A"}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Population</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{population || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Households</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{households || "N/A"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Land Area (sq km)</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{landArea || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Density</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{density || "N/A"}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Description</label>
                    <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                      {description ? (
                        description.split("\n").map((line, i) => <p key={i}>{line || "\u00A0"}</p>)
                      ) : (
                        "N/A"
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Featured</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                      {featured ? (
                        <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">Yes</span>
                      ) : (
                        <span className="inline-block bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">No</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                  <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded text-sm">Close</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}   
    </div>
  );
};

export default CentralSectorAdmin;