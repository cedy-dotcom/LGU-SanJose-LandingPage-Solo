import { useState } from "react";

const FestivalsAdmin = () => {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  // Reset form
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPreview(null);
    setFileName("");
    setEditIndex(null);
  };

  // Handle image upload
  const handleImageUpload = (file) => {
    if (!file) return;
    setFileName(file.name);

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
    setFileName("");
  };

  // SAVE (Add or Edit)
  const handleSave = () => {
    if (!title || !description) {
      alert("Title and Description are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    const newEntry = {
      title,
      description,
      image: preview,
    };

    if (editIndex !== null) {
      const updated = [...data];
      updated[editIndex] = newEntry;
      setData(updated);

      setNotification("Successfully Updated!");
      setNotificationType("success");
    } else {
      setData([...data, newEntry]);

      setNotification("Successfully Added!");
      setNotificationType("success");
    }

    resetForm();
    setOpen(false);
    setTimeout(() => setNotification(""), 3000);
  };

  // EDIT
  const handleEdit = (index) => {
    const item = data[index];
    setTitle(item.title);
    setDescription(item.description);
    setPreview(item.image);
    setEditIndex(index);
    setOpen(true);
  };

  // DELETE
  const handleDelete = (index) => {
    if (!window.confirm("Delete this festival?")) return;

    setData((prev) => prev.filter((_, i) => i !== index));

    setNotification("Successfully Deleted!");
    setNotificationType("error");

    setTimeout(() => setNotification(""), 3000);
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow">

      {/* 🔔 Notification (same style as yours) */}
      {notification && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg text-center border shadow-lg transition-all duration-300
            ${
              notificationType === "success"
                ? "bg-green-100 text-green-700 border-green-300"
                : "bg-red-100 text-red-700 border-red-300"
            }`}
        >
          {notification}
        </div>
      )}

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Festivals</h1>

        <button
          onClick={() => { resetForm(); setOpen(true); }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add Festival
        </button>
      </div>

      {/* TABLE */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr className="bg-base-200">
            <th className="p-3 border">Image</th>
            <th className="p-3 border">Title</th>
            <th className="p-3 border">Description</th>
            <th className="p-3 border text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center p-4 text-gray-500">
                No festivals yet
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={index}>
                <td className="p-3 border">
                  {item.image && (
                    <img
                      src={item.image}
                      alt="festival"
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                </td>

                <td className="p-3 border">{item.title}</td>

                <td className="p-3 border whitespace-pre-line">
                  {item.description}
                </td>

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

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-96 p-6 rounded-lg shadow">

            <h2 className="text-lg font-semibold mb-4">
              {editIndex !== null ? "Edit Festival" : "Add Festival"}
            </h2>

            {/* IMAGE UPLOAD */}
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
                      className="w-full h-44 object-cover rounded-lg"
                    />

                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 rounded-lg">
                      <label className="bg-white px-3 py-1 rounded cursor-pointer text-sm">
                        Replace
                        <input type="file" onChange={handleFileChange} className="hidden" />
                      </label>

                      <button
                        onClick={removeImage}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                      >
                        Remove
                      </button>
                    </div>

                    {fileName && (
                      <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* INPUTS */}
            <input
              type="text"
              placeholder="Festival Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-4 h-28"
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

export default FestivalsAdmin;