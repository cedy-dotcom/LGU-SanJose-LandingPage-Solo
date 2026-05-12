import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const BlogAdmin = () => {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [featured, setFeatured] = useState(false);
  const [publishAt, setPublishAt] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");
  const [loading, setLoading] = useState(true);

  // Fetch Blog Data
  const fetchBlogs = async () => {
    try {
      const res = await axiosInstance.get("/blogs");
      setData(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBlogs();
    
    const now = new Date();
    const utcNow = now.getTime();
    const nextMinute = Math.ceil(utcNow / 60000) * 60000;
    const timeUntilNextMinute = nextMinute - utcNow;
    
    const initialTimeout = setTimeout(() => {
      fetchBlogs();
      const interval = setInterval(fetchBlogs, 60000);
      
      return () => clearInterval(interval);
    }, timeUntilNextMinute);
    
    return () => clearTimeout(initialTimeout);
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setContent("");
    setDate("");
    setCategory("");
    setFeatured(false);
    setPublishAt("");
    setFile(null);
    setPreview(null);
    setEditId(null);
  };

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

  const toUTCISOString = (dateTimeStr) => {
    if (!dateTimeStr) return "";
    const date = new Date(dateTimeStr);
    return date.toISOString().slice(0, 19) + 'Z';
  };

  const toLocalString = (utcStr) => {
    if (!utcStr) return "";
    const dateStr = utcStr.includes('Z') ? utcStr : utcStr + 'Z';
    const utcDate = new Date(dateStr);
    
    if (isNaN(utcDate.getTime())) {
      return "";
    }
    
    const offsetMs = new Date().getTimezoneOffset() * 60 * 1000;
    const localDate = new Date(utcDate.getTime() - offsetMs);
    
    return localDate.toISOString().slice(0, 19);
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!title.trim() || !description.trim() || !date.trim()) {
      alert("Title, Description, and Date are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const utcDate = toUTCISOString(date);
      const utcPublishAt = publishAt ? toUTCISOString(publishAt) : "";

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("content", content || "");
      formData.append("date", utcDate);
      formData.append("category", category || "");
      formData.append("featured", featured ? "true" : "false");
      formData.append("publishAt", utcPublishAt);
      if (file) formData.append("photo", file);

      if (editId) {
        await axiosInstance.patch(`/blogs/update/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        await axiosInstance.post("/blogs/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);
      fetchBlogs();
    } catch (error) {
      console.error(error);
      setNotification("Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  // Edit
  const handleEdit = (item) => {
    const localDate = toLocalString(item.date);
    const localPublishAt = item.publishAt ? toLocalString(item.publishAt) : "";
    
    setTitle(item.title);
    setDescription(item.description || "");
    setContent(item.content || "");
    setDate(localDate);
    setCategory(item.category || "");
    setFeatured(item.featured || false);
    setPublishAt(localPublishAt);
    setFile(null);
    setPreview(item.photo ? getImageUrl(item.photo) : null);
    setEditId(item.id);
    setOpen(true);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;

    try {
      await axiosInstance.delete(`/blogs/delete/${id}`);
      setNotification("Successfully Deleted!");
      setNotificationType("error");
      fetchBlogs();
    } catch (error) {
      console.error(error);
      setNotification("Failed to delete!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const options = { year: "numeric", month: "2-digit", day: "2-digit" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const truncateText = (text, maxLength) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  return (
    <div className="p-4 sm:p-6 bg-white rounded-xl shadow">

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-2xl font-bold">Blog Posts</h2>
        </div>
        
        <button
          onClick={() => { resetForm(); setOpen(true); }}
          className="w-full sm:w-auto bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full border">
          <thead className="bg-base-200 sticky top-0">
            <tr>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Picture</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Date</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Description</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  No data yet
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="p-2 sm:p-3 md:p-4 border text-center">
                    {item.photo && (
                      <img
                        src={getImageUrl(item.photo)}
                        alt="blog"
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded mx-auto"
                      />
                    )}
                  </td>

                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                    {formatDate(item.date)}
                  </td>

                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base">
                    {truncateText(item.description, 60)}
                  </td>

                  <td className="p-2 sm:p-3 md:p-4 border">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleEdit(item)}
                        className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-2xl p-4 sm:p-6 rounded-lg shadow max-h-[90vh] overflow-y-auto">

            <h2 className="text-lg font-semibold mb-4">
              {editId ? "Edit Blog Post" : "Add Blog Post"}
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
                    className="w-full h-32 sm:h-44 object-cover rounded"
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
              placeholder="Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <textarea
              placeholder="Short Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-3 h-16"
            />

            <textarea
              placeholder="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full border p-2 rounded mb-3 h-24"
            />

            <label className="block mb-2 text-gray-700">Date: *</label>
            <input
              type="date"
              value={date.split('T')[0] || ''}
              onChange={(e) => {
                const existingTime = date.includes('T') ? date.split('T')[1] : '00:00:00';
                setDate(`${e.target.value}T${existingTime}`);
              }}
              className="w-full border p-2 rounded mb-3"
              required
            />

            <label className="block mb-2 text-gray-700">Category:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            >
              <option value="">Select Category</option>
              <option value="NEWS">News</option>
              <option value="TOURISM">Tourism</option>
              <option value="ENVIRONMENT">Environment</option>
              <option value="EVENTS">Events</option>
              <option value="DEVELOPMENT">Development</option>
              <option value="OTHER">Other</option>
            </select>

            <label className="block mb-2 text-gray-700">Publish At:</label>
            <div className="flex gap-2 mb-3">
              <input
                type="date"
                value={publishAt.split('T')[0] || ''}
                onChange={(e) => {
                  const existingTime = publishAt.includes('T') ? publishAt.split('T')[1] : '00:00:00';
                  setPublishAt(`${e.target.value}T${existingTime}`);
                }}
                className="flex-1 border p-2 rounded"
              />
              <input
                type="time"
                value={publishAt.includes('T') ? publishAt.split('T')[1]?.slice(0, 5) : '00:00'}
                onChange={(e) => {
                  const datePart = publishAt.split('T')[0] || publishAt;
                  setPublishAt(`${datePart}T${e.target.value}`);
                }}
                className="flex-1 border p-2 rounded"
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2">
              <button
                onClick={() => { setOpen(false); resetForm(); }}
                className="px-3 py-2 bg-gray-300 rounded order-2 sm:order-1"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-3 py-2 bg-green-600 text-white rounded order-1 sm:order-2"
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

export default BlogAdmin;
