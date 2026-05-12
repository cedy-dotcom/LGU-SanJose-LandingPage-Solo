import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import { UTILITY_LOCATION_TYPES } from "../../constants/eventConstants.js";

const UtilityLocationAdmin = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [viewMode, setViewMode] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("GOVERNMENT");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [featured, setFeatured] = useState(false);
  const [photo, setPhoto] = useState(null);
  
  const [editId, setEditId] = useState(null);
  const [data, setData] = useState([]);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");



  // Fetch Utility Locations
  const fetchUtilities = async () => {
    try {
      const res = await axiosInstance.get("/utility-locations");
      setData(res.data.data || []);
    } catch (error) {
      console.error("Error fetching utility locations:", error);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchUtilities();
    };
    load();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setType("GOVERNMENT");
    setAddress("");
    setLatitude("");
    setLongitude("");
    setEmail("");
    setWebsite("");
    setFeatured(false);
    setPhoto(null);
    setPreview(null);
    setFileName("");
    setEditId(null);
    setStep(1);
    setViewMode(false);
  };

  // Image handling
  const handleImageUpload = (file) => {
    if (!file) return;
    setFileName(file.name);
    setPhoto(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => handleImageUpload(e.target.files[0]);
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };
  const handleDragLeave = () => setDragActive(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleImageUpload(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setPreview(null);
    setFileName("");
    setPhoto(null);
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!name || !type || !address || !latitude || !longitude) {
      alert("Name, Type, Address, Latitude, and Longitude are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("type", type);
      formData.append("address", address);
      formData.append("latitude", parseFloat(latitude));
      formData.append("longitude", parseFloat(longitude));
      formData.append("email", email);
      formData.append("website", website);
      formData.append("featured", featured ? "true" : "false");
      if (photo instanceof File) formData.append("photo", photo);

      if (editId) {
        await axiosInstance.patch(`/utility-locations/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        await axiosInstance.post("/utility-locations", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);
      await fetchUtilities();
    } catch (error) {
      console.error(error);
      setNotification("Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  // View
  const handleView = (utility) => {
    setName(utility.name);
    setDescription(utility.description || "");
    setType(utility.type);
    setAddress(utility.address);
    setLatitude(utility.latitude || "");
    setLongitude(utility.longitude || "");
    setEmail(utility.email || "");
    setWebsite(utility.website || "");
    setFeatured(utility.featured || false);
    setPreview(utility.photo ? getImageUrl(utility.photo) : null);
    setEditId(utility.id);
    setViewMode(true);
    setStep(2);
    setOpen(true);
  };

  // Edit
  const handleEdit = (utility) => {
    setName(utility.name);
    setDescription(utility.description || "");
    setType(utility.type);
    setAddress(utility.address);
    setLatitude(utility.latitude || "");
    setLongitude(utility.longitude || "");
    setEmail(utility.email || "");
    setWebsite(utility.website || "");
    setFeatured(utility.featured || false);
    setPhoto(null);
    setPreview(utility.photo ? getImageUrl(utility.photo) : null);
    setEditId(utility.id);
    setViewMode(false);
    setStep(1);
    setOpen(true);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this location?")) return;

    try {
      await axiosInstance.delete(`/utility-locations/${id}`);
      setNotification("Successfully Deleted!");
      setNotificationType("success");
      await fetchUtilities();
    } catch (error) {
      console.error(error);
      setNotification("Failed to delete!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg border shadow-lg ${
            notificationType === "success"
              ? "bg-green-100 text-green-700 border-green-300"
              : "bg-red-100 text-red-700 border-red-300"
          }`}
        >
          {notification}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Map Locations</h1>
        <button
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md"
        >
          + Add Location
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full border">
          <thead className="bg-base-200 sticky top-0">
            <tr>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Name</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Image</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Type</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Featured</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  No utility locations found
                </td>
              </tr>
            ) : (
              data.map((utility) => (
                <tr key={utility.id} className="hover:bg-gray-50 transition">
                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base">{utility.name}</td>
                  <td className="p-2 sm:p-3 md:p-4 border">
                    {utility.photo && (
                      <img
                        src={getImageUrl(utility.photo)}
                        alt={utility.name}
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base">
                    <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold">
                      {utility.type}
                    </span>
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                    {utility.featured ? (
                      <span className="inline-block bg-green-100 text-green-700 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold">✓</span>
                    ) : (
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 sm:px-3 py-1 rounded-full text-xs">✗</span>
                    )}
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleView(utility)}
                        className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleEdit(utility)}
                        className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(utility.id)}
                        className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-40">
          <div className={`bg-white max-h-[90vh] overflow-y-auto p-4 md:p-6 rounded-lg shadow ${
            viewMode ? "w-full sm:w-2xl" : "w-full sm:w-96"
          }`}>
            {step === 1 && !viewMode && (
              <>
                <h2 className="text-lg md:text-xl font-semibold mb-4">{editId ? "Edit Location" : "Add Location"}</h2>

                {/* Image Upload */}
                <div className="mb-4">
                  <label className="text-sm font-medium block mb-2">Upload Image</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer mb-3 transition
                      ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
                  >
                    {!preview ? (
                      <>
                        <p className="text-gray-500 mb-2">Drag & Drop image here</p>
                        <p className="text-sm text-gray-400 mb-3">or click to upload</p>
                        <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">
                          Choose Image
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden"/>
                        </label>
                      </>
                    ) : (
                      <div className="relative group">
                        <img src={preview} alt="preview" className="w-full h-44 object-cover rounded-lg"/>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 rounded-lg">
                          <label className="bg-white px-3 py-1 rounded cursor-pointer text-sm">
                            Replace
                            <input type="file" onChange={handleFileChange} className="hidden"/>
                          </label>
                          <button onClick={removeImage} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Remove</button>
                        </div>
                        {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border p-2 rounded mb-3"
                  />
                  
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full border p-2 rounded mb-3"
                  >
                    {UTILITY_LOCATION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border p-2 rounded mb-3"
                  />

                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <input
                      type="number"
                      placeholder="Latitude"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      className="border p-2 rounded"
                      step="any"
                    />
                    <input
                      type="number"
                      placeholder="Longitude"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      className="border p-2 rounded"
                      step="any"
                    />
                  </div>

                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border p-2 rounded mb-3"
                  />

                  <input
                    type="url"
                    placeholder="Website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full border p-2 rounded mb-3"
                  />

                  <textarea
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border p-2 rounded mb-3 h-24"
                  />

                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="featured" className="text-sm font-medium cursor-pointer">
                      Featured
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded text-sm">Cancel</button>
                  <button onClick={handleSave} className="px-3 py-2 bg-green-600 text-white rounded text-sm">Save</button>
                </div>
              </>
            )}

            {step === 2 && viewMode && (
              <>
                <h2 className="text-lg md:text-xl font-semibold mb-4">View Details</h2>

                {/* Image Preview */}
                {preview && (
                  <div className="mb-4">
                    <label className="text-xs md:text-sm font-medium block mb-2">Image</label>
                    <img src={preview} alt="preview" className="w-full h-40 md:h-52 object-cover rounded-lg" />
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Name</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{name || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Type</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{type || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Address</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{address || "N/A"}</p>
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
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{email || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Website</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{website || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Description</label>
                    <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                      {description || "N/A"}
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

export default UtilityLocationAdmin;
