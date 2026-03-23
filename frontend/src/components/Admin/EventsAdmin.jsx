import { useState } from "react";
import { NavLink } from "react-router";
import { CircleChevronLeft } from "lucide-react";

const EventsAdmin = () => {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const resetForm = () => {
    setTitle("");
    setDate("");
    setPreview(null);
    setEditIndex(null);
  };

  const handleImageUpload = (file) => {
    if (!file) return;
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
  const removeImage = () => setPreview(null);

  const handleSave = () => {
    if (!title.trim() || !date.trim()) {
      alert("Title and Date are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    const newEntry = {
      title,
      date,
      image: preview,
    };

    if (editIndex !== null) {
      const updated = [...data];
      updated[editIndex] = newEntry;
      setData(updated);
      setNotification("Successfully Updated!");
    } else {
      setData([...data, newEntry]);
      setNotification("Successfully Added!");
    }

    setNotificationType("success");
    resetForm();
    setOpen(false);
    setTimeout(() => setNotification(""), 3000);
  };

  const handleEdit = (index) => {
    const item = data[index];
    setTitle(item.title);
    setDate(item.date);
    setPreview(item.image);
    setEditIndex(index);
    setOpen(true);
  };

  const handleDelete = (index) => {
    if (!window.confirm("Delete this record?")) return;

    setData((prev) => prev.filter((_, i) => i !== index));
    setNotification("Successfully Deleted!");
    setNotificationType("error");
    setTimeout(() => setNotification(""), 3000);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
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
        <div className="flex items-center gap-2">
          <NavLink to="/Dashboard/homepage">
            <CircleChevronLeft className="size-7 cursor-pointer hover:text-blue-800 transition-colors duration-200" />
          </NavLink>
          <h2 className="text-2xl font-bold">Events</h2>
        </div>
        
          <button
            onClick={() => { resetForm(); setOpen(true); }}
            className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
          >
            + Add
          </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border">
          <thead className="bg-base-200">
            <tr>
              <th className="p-3 border">Picture</th>
              <th className="p-3 border">Title</th>
              <th className="p-3 border">Date</th>
              <th className="p-3 border text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No data yet
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr key={index}>
                  <td className="p-3 border text-center">
                    {item.image && (
                      <img
                        src={item.image}
                        alt="uploaded"
                        className="w-16 h-16 object-cover rounded mx-auto"
                      />
                    )}
                  </td>

                  <td className="p-3 border text-center">{item.title}</td>
                  <td className="p-3 border text-center">{formatDate(item.date)}</td>

                  <td className="p-3 border">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(index)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(index)}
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
              {editIndex !== null ? "Edit Item" : "Add Item"}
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

            <label className="block mb-2 text-gray-700">Event Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border p-2 rounded mb-4"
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

export default EventsAdmin;