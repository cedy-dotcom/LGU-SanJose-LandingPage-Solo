import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const HomepageAdmin = () => {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomepage = async () => {
      try {
        const res = await axiosInstance.get("/homepage");
        setData(res.data.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching homepage:", error);
        setLoading(false);
      }
    };

    fetchHomepage();
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setFile(null);
    setPreview(null);
    setEditId(null);
  };

  // Image handling
  const handleImageUpload = (file) => {
    if (!file) return;
    setFile(file);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => handleImageUpload(e.target.files[0]);
  const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleImageUpload(e.dataTransfer.files[0]);
  };
  const removeImage = () => {
    setPreview(null);
    setFile(null);
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!title || !description) {
      alert("Title and Description are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      if (file) formData.append("photo", file);

      if (editId) {
        await axiosInstance.patch(`/homepage/update/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        await axiosInstance.post("/homepage/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);
      
      // Refetch data
      const res = await axiosInstance.get("/homepage");
      setData(res.data.data);
    } catch (error) {
      console.error(error);
      setNotification("Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  // Edit
  const handleEdit = (item) => {
    setTitle(item.title);
    setDescription(item.description);
    setPreview(getImageUrl(item.photo));
    setEditId(item.id);
    setOpen(true);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this homepage item?")) return;

    try {
      await axiosInstance.delete(`/homepage/delete/${id}`);
      setNotification("Successfully Deleted!");
      setNotificationType("error");
      
      // Refetch data
      const res = await axiosInstance.get("/homepage");
      setData(res.data.data);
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
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg border shadow-lg
          ${notificationType === "success"
              ? "bg-green-100 text-green-700 border-green-300"
              : "bg-red-100 text-red-700 border-red-300"
            }`}
        >
          {notification}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Homepage</h1>
        <div className="flex gap-2">
          <button
            onClick={() => { resetForm(); setOpen(true); }}
            className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border">
          <thead className="bg-base-200">
            <tr>
              <th className="p-3 border">Picture</th>
              <th className="p-3 border">Title</th>
              <th className="p-3 border">Description</th>
              <th className="p-3 border text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No data yet
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id}>
                  <td className="p-3 border text-center">
                    {item.photo && (
                      <img
                        src={getImageUrl(item.photo)}
                        alt="homepage"
                        className="w-16 h-16 object-cover rounded mx-auto"
                      />
                    )}
                  </td>

                  <td className="p-3 border text-center">{item.title}</td>
                  <td className="p-3 border">{item.description}</td>

                  <td className="p-3 border">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded"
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-96 p-6 rounded-lg shadow">

            <h2 className="text-lg font-semibold mb-4">
              {editId ? "Edit Item" : "Add Item"}
            </h2>

            {/* Image Upload */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer mb-3 transition 
                ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
            >
              {!preview ? (
                <>
                  <p className="text-gray-500 mb-2">Drag & Drop image</p>
                  <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </>
              ) : (
                <div className="relative group">
                  <img
                    src={preview}
                    alt="preview"
                    className="w-full h-44 object-cover rounded"
                  />

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2">
                    <label className="bg-white px-3 py-1 rounded cursor-pointer text-sm">
                      Replace
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    <button
                      onClick={removeImage}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-4 h-24"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setOpen(false); resetForm(); }}
                className="px-3 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-3 py-2 bg-green-600 text-white rounded"
              >
                Save
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default HomepageAdmin;