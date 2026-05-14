import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import { EVENT_CATEGORIES } from "../../constants/eventConstants.js";

const EventsAdmin = () => {
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [venue, setVenue] = useState("");
  const [eventStatus, setEventStatus] = useState("UPCOMING");
  const [category, setCategory] = useState("");
  const [featured, setFeatured] = useState(false);
  const [link, setLink] = useState("");
  const [publishAt, setPublishAt] = useState("");
  const [removeAt, setRemoveAt] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");
  const [loading, setLoading] = useState(true);

  // Fetch Events Data
  const fetchEvents = async () => {
    try {
      const res = await axiosInstance.get("/events");
      setData(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching events:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvents();
    
    // Calculate time until next UTC minute boundary
    const now = new Date();
    const utcNow = now.getTime();
    const nextMinute = Math.ceil(utcNow / 60000) * 60000; // Next minute in UTC
    const timeUntilNextMinute = nextMinute - utcNow;
    
    // Set up refresh at UTC minute boundaries
    const initialTimeout = setTimeout(() => {
      fetchEvents();
      // Set up recurring refresh every 1 minute (60000 milliseconds)
      const interval = setInterval(fetchEvents, 60000);
      
      // Cleanup interval when component unmounts
      return () => clearInterval(interval);
    }, timeUntilNextMinute);
    
    // Cleanup timeout when component unmounts
    return () => clearTimeout(initialTimeout);
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDate("");
    setEndDate("");
    setVenue("");
    setEventStatus("UPCOMING");
    setCategory("");
    setFeatured(false);
    setLink("");
    setPublishAt("");
    setRemoveAt("");
    setLatitude("");
    setLongitude("");
    setFile(null);
    setPreview(null);
    setEditId(null);
    setViewMode(false);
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

  // Convert local datetime to UTC string format for backend
  const toUTCISOString = (dateTimeStr) => {
    if (!dateTimeStr) return "";
    
    // Create Date from the form input (interpreted as local time)
    const date = new Date(dateTimeStr);
    
    // toISOString() automatically gives us the UTC equivalent WITH Z suffix
    return date.toISOString().slice(0, 19) + 'Z';
  };

  // Convert UTC string from database back to local datetime string
  const toLocalString = (utcStr) => {
    if (!utcStr) return "";
    
    // Parse as UTC
    const dateStr = utcStr.includes('Z') ? utcStr : utcStr + 'Z';
    const utcDate = new Date(dateStr);
    
    if (isNaN(utcDate.getTime())) {
      return "";
    }
    
    // Get local offset in minutes  
    const offsetMs = new Date().getTimezoneOffset() * 60 * 1000;
    
    // Add offset to convert from UTC to local
    const localDate = new Date(utcDate.getTime() - offsetMs);
    
    return localDate.toISOString().slice(0, 19);
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!title.trim() || !date.trim() || !venue.trim() || !endDate.trim()) {
      alert("Title, Date, Venue, and End Date are required!");
      return;
    }

    if (!latitude.trim() || !longitude.trim()) {
      alert("Latitude and Longitude are required!");
      return;
    }

    // Validate that end date is not before start date
    const startDate = new Date(date);
    const endDateObj = new Date(endDate);
    
    if (endDateObj < startDate) {
      alert("End Date & Time must be after Start Date & Time!");
      return;
    }

    if (removeAt) {
      const removeAtObj = new Date(removeAt);
      if (removeAtObj <= endDateObj) {
        alert("Remove At must be after the event ends!");
        return;
      }
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const utcDate = toUTCISOString(date);
      const utcEndDate = toUTCISOString(endDate);
      const utcPublishAt = publishAt ? toUTCISOString(publishAt) : "";
      
      // Auto-calculate removeAt to 1 day after endDate if not provided
      let utcRemoveAt = "";
      if (removeAt) {
        utcRemoveAt = toUTCISOString(removeAt);
      } else {
        const autoRemoveAt = new Date(endDateObj);
        autoRemoveAt.setDate(autoRemoveAt.getDate() + 1);
        utcRemoveAt = toUTCISOString(autoRemoveAt.toISOString().slice(0, 19));
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description || "");
      formData.append("date", utcDate);
      formData.append("endDate", utcEndDate);
      formData.append("venue", venue);
      formData.append("eventStatus", eventStatus);
      formData.append("category", category || "");
      formData.append("featured", featured ? "true" : "false");
      formData.append("link", link || "");
      formData.append("publishAt", utcPublishAt);
      formData.append("removeAt", utcRemoveAt);
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);
      if (file) formData.append("photo", file);

      if (editId) {
        await axiosInstance.patch(`/events/update/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        await axiosInstance.post("/events/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);
      fetchEvents();
    } catch (error) {
      console.error(error);
      setNotification("Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  // View
  const handleView = (item) => {
    const localDate = toLocalString(item.date);
    const localEndDate = toLocalString(item.endDate || "");
    const localPublishAt = toLocalString(item.publishAt || "");
    const localRemoveAt = toLocalString(item.removeAt || "");
    
    setTitle(item.title);
    setDescription(item.description || "");
    setDate(localDate);
    setEndDate(localEndDate);
    setVenue(item.venue);
    setEventStatus(item.eventStatus || "UPCOMING");
    setCategory(item.category || "");
    setFeatured(item.featured || false);
    setLink(item.link || "");
    setPublishAt(localPublishAt);
    setRemoveAt(localRemoveAt);
    setLatitude(item.latitude || "");
    setLongitude(item.longitude || "");
    setFile(null);
    setPreview(item.photo ? getImageUrl(item.photo) : null);
    setEditId(item.id);
    setViewMode(true);
    setOpen(true);
  };

  // Edit
  const handleEdit = (item) => {
    const localDate = toLocalString(item.date);
    const localEndDate = toLocalString(item.endDate || "");
    const localPublishAt = toLocalString(item.publishAt || "");
    const localRemoveAt = toLocalString(item.removeAt || "");
    
    setTitle(item.title);
    setDescription(item.description || "");
    setDate(localDate);
    setEndDate(localEndDate);
    setVenue(item.venue);
    setEventStatus(item.eventStatus || "UPCOMING");
    setCategory(item.category || "");
    setFeatured(item.featured || false);
    setLink(item.link || "");
    setPublishAt(localPublishAt);
    setRemoveAt(localRemoveAt);
    setLatitude(item.latitude || "");
    setLongitude(item.longitude || "");
    setFile(null);
    setPreview(item.photo ? getImageUrl(item.photo) : null);
    setEditId(item.id);
    setViewMode(false);
    setOpen(true);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;

    try {
      await axiosInstance.delete(`/events/delete/${id}`);
      setNotification("Successfully Deleted!");
      setNotificationType("error");
      fetchEvents();
    } catch (error) {
      console.error(error);
      setNotification("Failed to delete!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const options = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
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
          <h2 className="text-xl sm:text-2xl font-bold">Events</h2>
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
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Title</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Venue</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Date</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Category</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Status</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Featured</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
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
                        alt="event"
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded mx-auto"
                      />
                    )}
                  </td>

                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{item.title}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{item.venue}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{formatDate(item.date)}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                    <span className="text-xs font-medium text-gray-600">
                      {item.category || "—"}
                    </span>
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center">
                    <span className={`text-xs font-bold px-2 py-1 rounded inline-block whitespace-nowrap ${
                      item.eventStatus === "UPCOMING" ? "bg-blue-100 text-blue-700" :
                      item.eventStatus === "ONGOING" ? "bg-green-100 text-green-700" :
                      item.eventStatus === "COMPLETED" ? "bg-gray-100 text-gray-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {item.eventStatus}
                    </span>
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                    {item.featured ? (
                      <span className="inline-block bg-green-100 text-green-700 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold">✓</span>
                    ) : (
                      <span className="inline-block bg-gray-100 text-gray-700 px-2 sm:px-3 py-1 rounded-full text-xs">✗</span>
                    )}
                  </td>

                  <td className="p-2 sm:p-3 md:p-4 border">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleView(item)}
                        className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        View
                      </button>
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
          <div className={`bg-white ${viewMode ? "w-full sm:w-2xl" : "w-full max-w-2xl"} p-4 sm:p-6 rounded-lg shadow max-h-[90vh] overflow-y-auto`}>

            <h2 className="text-lg font-semibold mb-4">
              {viewMode ? "View Details" : (editId ? "Edit Event" : "Add Event")}
            </h2>

            {viewMode ? (
              <>
                {/* View Mode */}
                {preview && (
                  <div className="mb-4">
                    <label className="text-xs md:text-sm font-medium block mb-2">Image</label>
                    <img src={preview} alt="preview" className="w-full h-40 md:h-52 object-cover rounded-lg" />
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Title</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{title || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Venue</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{venue || "N/A"}</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Description</label>
                    <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                      {description || "N/A"}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Start Date</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{formatDate(date) || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">End Date</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{formatDate(endDate) || "N/A"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Category</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{category || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Status</label>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{eventStatus || "N/A"}</p>
                    </div>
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

                  {link && (
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase">Link</label>
                      <a href={link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 bg-gray-50 p-2 rounded block break-all hover:underline">{link}</a>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase">Featured</label>
                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                      {featured ? (
                        <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">✓</span>
                      ) : (
                        <span className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">✗</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                  <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded text-sm">Close</button>
                </div>
              </>
            ) : (
              <>
                {/* Edit/Add Mode */}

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
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-3 h-20"
            />

            <input
              type="text"
              placeholder="Venue *"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <label className="block mb-2 text-gray-700">Location (Coordinates)</label>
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

            <label className="block mb-2 text-gray-700">Event Date & Time: *</label>
            <div className="flex gap-2 mb-3">
              <input
                type="date"
                value={date.split('T')[0] || ''}
                onChange={(e) => {
                  const existingTime = date.includes('T') ? date.split('T')[1] : '00:00:00';
                  setDate(`${e.target.value}T${existingTime}`);
                }}
                className="flex-1 border p-2 rounded"
              />
              <input
                type="time"
                value={date.includes('T') ? date.split('T')[1]?.slice(0, 5) : '00:00'}
                onChange={(e) => {
                  const datePart = date.split('T')[0] || date;
                  setDate(`${datePart}T${e.target.value}`);
                }}
                className="flex-1 border p-2 rounded"
              />
            </div>

            <label className="block mb-2 text-gray-700">End Date & Time: *</label>
            <div className="flex gap-2 mb-3">
              <input
                type="date"
                value={endDate.split('T')[0] || ''}
                onChange={(e) => {
                  const existingTime = endDate.includes('T') ? endDate.split('T')[1] : '00:00:00';
                  setEndDate(`${e.target.value}T${existingTime}`);
                }}
                className="flex-1 border p-2 rounded"
                required
              />
              <input
                type="time"
                value={endDate.includes('T') ? endDate.split('T')[1]?.slice(0, 5) : '00:00'}
                onChange={(e) => {
                  const datePart = endDate.split('T')[0] || endDate;
                  setEndDate(`${datePart}T${e.target.value}`);
                }}
                className="flex-1 border p-2 rounded"
              />
            </div>

            <label className="block mb-2 text-gray-700">Event Status: (Auto-Updated)</label>
            <select
              value={eventStatus}
              onChange={(e) => setEventStatus(e.target.value)}
              className="w-full border p-2 rounded mb-3 bg-gray-100"
              disabled
            >
              <option value="UPCOMING">Upcoming</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <p className="text-xs text-gray-500 mb-3">Status updates automatically: UPCOMING → ONGOING → COMPLETED</p>

            <label className="block mb-2 text-gray-700">Category:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            >
              <option value="">None</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            <input
              type="url"
              placeholder="Link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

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

            <label className="block mb-2 text-gray-700">Remove At (Optional):</label>
            <div className="flex gap-2 mb-3">
              <input
                type="date"
                value={removeAt.split('T')[0] || ''}
                onChange={(e) => {
                  const existingTime = removeAt.includes('T') ? removeAt.split('T')[1] : '00:00:00';
                  setRemoveAt(`${e.target.value}T${existingTime}`);
                }}
                className="flex-1 border p-2 rounded"
              />
              <input
                type="time"
                value={removeAt.includes('T') ? removeAt.split('T')[1]?.slice(0, 5) : '00:00'}
                onChange={(e) => {
                  const datePart = removeAt.split('T')[0] || removeAt;
                  setRemoveAt(`${datePart}T${e.target.value}`);
                }}
                className="flex-1 border p-2 rounded"
              />
            </div>

            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-gray-700">Featured Event</span>
            </label>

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
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default EventsAdmin;