import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const UtilityLocationAdmin = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "GOVERNMENT",
    address: "",
    latitude: "",
    longitude: "",
    email: "",
    website: "",
    featured: false,
    photo: null,
  });
  const [editId, setEditId] = useState(null);
  const [data, setData] = useState([]);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const utilityTypes = [
    "BANK",
    "GOVERNMENT",
    "HOSPITAL",
    "FIRE_STATION",
    "POLICE_STATION",
    "SCHOOL",
    "CHURCH",
    "OTHER",
  ];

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
    setForm({
      name: "",
      description: "",
      type: "GOVERNMENT",
      address: "",
      latitude: "",
      longitude: "",
      email: "",
      website: "",
      featured: false,
      photo: null,
    });
    setPreview(null);
    setFileName("");
    setEditId(null);
  };

  // Image handling
  const handleImageUpload = (file) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setForm((prev) => ({ ...prev, photo: file }));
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
    setForm((prev) => ({ ...prev, photo: null }));
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!form.name || !form.type || !form.address || !form.latitude || !form.longitude) {
      alert("Name, Type, Address, Latitude, and Longitude are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("type", form.type);
      formData.append("address", form.address);
      formData.append("latitude", form.latitude);
      formData.append("longitude", form.longitude);
      formData.append("email", form.email);
      formData.append("website", form.website);
      formData.append("featured", form.featured ? "true" : "false");
      if (form.photo instanceof File) formData.append("photo", form.photo);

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

  // Edit
  const handleEdit = (utility) => {
    setForm({
      name: utility.name,
      description: utility.description || "",
      type: utility.type,
      address: utility.address,
      latitude: utility.latitude,
      longitude: utility.longitude,
      email: utility.email || "",
      website: utility.website || "",
      featured: utility.featured || false,
      photo: null,
    });
    setPreview(utility.photo ? getImageUrl(utility.photo) : null);
    setEditId(utility.id);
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
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-200 rounded-lg">
          <thead className="bg-base-200">
            <tr>
              <th className="p-3 border text-left font-semibold">Photo</th>
              <th className="p-3 border text-left font-semibold">Name</th>
              <th className="p-3 border text-left font-semibold">Type</th>
              <th className="p-3 border text-left font-semibold">Address</th>
              <th className="p-3 border text-left font-semibold">Featured</th>
              <th className="p-3 border text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-4 text-center text-gray-500">
                  No utility locations found
                </td>
              </tr>
            ) : (
              data.map((utility) => (
                <tr key={utility.id} className="hover:bg-gray-50 transition">
                  <td className="p-3 border text-center">
                    {utility.photo ? (
                      <img
                        src={getImageUrl(utility.photo)}
                        alt={utility.name}
                        className="w-12 h-12 rounded object-cover"
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="p-3 border">{utility.name}</td>
                  <td className="p-3 border">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {utility.type}
                    </span>
                  </td>
                  <td className="p-3 border text-sm">{utility.address}</td>
                  <td className="p-3 border text-center">
                    {utility.featured ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                        Yes
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        No
                      </span>
                    )}
                  </td>
                  <td className="p-3 border">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(utility)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(utility.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editId ? "Edit Location" : "Add Location"}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Image Upload */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-6 text-center transition ${
                  dragActive
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Preview"
                      className="h-40 w-auto mx-auto rounded mb-3"
                    />
                    <button
                      onClick={removeImage}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Remove Image
                    </button>
                  </>
                ) : (
                  <>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-input"
                      accept="image/*"
                    />
                    <label
                      htmlFor="file-input"
                      className="cursor-pointer text-gray-600"
                    >
                      <p className="mb-2">Drag image here or click to select</p>
                      <p className="text-sm text-gray-500">{fileName || "No file selected"}</p>
                    </label>
                  </>
                )}
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="e.g., Central Hospital"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full border rounded p-2"
                  >
                    {utilityTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Address *</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="Street address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Latitude *</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="13.70"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Longitude *</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="123.59"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">Website</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full border rounded p-2"
                    placeholder="Description"
                    rows="3"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="featured" className="text-sm font-semibold">
                    Featured
                  </label>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t">
                <button
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900"
                >
                  {editId ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UtilityLocationAdmin;
