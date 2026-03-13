import { useState } from "react";

const MayorAdmin = () => {
  const [open, setOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [name, setName] = useState("");
  const [term, setTerm] = useState("");
  const [type, setType] = useState("current");

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");

  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  // ---------------- Helpers ----------------
  const resetForm = () => {
    setName("");
    setTerm("");
    setType("current");
    setPreview(null);
    setFileName("");
    setEditIndex(null);
  };

  const showNotification = (message, type = "success") => {
    setNotification(message);
    setNotificationType(type);
    setTimeout(() => setNotification(""), 3000);
  };

  const handleImageUpload = (file) => {
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setPreview(null);
    setFileName("");
  };

  // ---------------- Actions ----------------
  const handleSave = () => {
    if (!name.trim() || !term.trim()) {
      showNotification("Name and Term are required!", "error");
      return;
    }

    if (!window.confirm(editIndex !== null ? "Update this mayor?" : "Add this mayor?")) return;

    const newEntry = { name, term, type, image: preview };

    let updatedData = [...data];

    // Only one current mayor allowed
    if (type === "current") {
      updatedData = updatedData.map((m) =>
        m.type === "current" ? { ...m, type: "former" } : m
      );
    }

    if (editIndex !== null) {
      updatedData[editIndex] = newEntry;
      showNotification("Mayor Updated!");
    } else {
      updatedData.push(newEntry);
      showNotification("Mayor Added!");
    }

    setData(updatedData);
    resetForm();
    setOpen(false);
  };

  const handleEdit = (index) => {
    const item = data[index];
    setName(item.name);
    setTerm(item.term);
    setType(item.type);
    setPreview(item.image);
    setEditIndex(index);
    setOpen(true);
  };

  const handleDelete = (index) => {
    if (!window.confirm("Delete this mayor?")) return;
    setData((prev) => prev.filter((_, i) => i !== index));
    showNotification("Mayor Deleted!", "error");
  };

  // ---------------- Display Data ----------------
  const currentMayor = data.filter((m) => m.type === "current");
  const formerMayors = data
    .filter((m) => m.type === "former")
    .sort((a, b) => parseInt(b.term.split("-")[0]) - parseInt(a.term.split("-")[0]));

  // ---------------- JSX ----------------
  return (
    <div className="p-6 bg-white rounded-xl shadow relative">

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
        <h1 className="text-2xl font-bold">Office of the Mayor</h1>
        <button
          onClick={() => { resetForm(); setOpen(true); }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add Mayor
        </button>
      </div>

      {/* Current Mayor */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Current Mayor</h2>
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border">Photo</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Term</th>
              <th className="p-3 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentMayor.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">No current mayor</td>
              </tr>
            ) : (
              currentMayor.map((mayor, index) => (
                <tr key={index} className="text-center">
                  <td className="p-3 border">
                    {mayor.image && (
                      <img src={mayor.image} alt="" className="w-16 h-16 object-cover rounded-full mx-auto" />
                    )}
                  </td>
                  <td className="p-3 border">{mayor.name}</td>
                  <td className="p-3 border">{mayor.term}</td>
                  <td className="p-3 border">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEdit(index)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(index)} className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Former Mayors */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Former Mayors</h2>
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 border">Photo</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Term</th>
              <th className="p-3 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {formerMayors.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">No former mayors</td>
              </tr>
            ) : (
              formerMayors.map((mayor, index) => (
                <tr key={index} className="text-center">
                  <td className="p-3 border">
                    {mayor.image && (
                      <img src={mayor.image} alt="" className="w-16 h-16 object-cover rounded-full mx-auto" />
                    )}
                  </td>
                  <td className="p-3 border">{mayor.name}</td>
                  <td className="p-3 border">{mayor.term}</td>
                  <td className="p-3 border">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEdit(index)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(index)} className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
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

            <h2 className="text-lg font-semibold mb-4">{editIndex !== null ? "Edit Mayor" : "Add Mayor"}</h2>

            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border p-2 rounded mb-3">
              <option value="current">Current Mayor</option>
              <option value="former">Former Mayor</option>
            </select>

            {/* ---------- Drag & Drop Photo ---------- */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
              onDrop={(e) => { e.preventDefault(); setDragActive(false); handleImageUpload(e.dataTransfer.files[0]); }}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer mb-3 transition ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
            >
              {!preview ? (
                <>
                  <p className="text-gray-500 mb-2">Drag & Drop image here</p>
                  <p className="text-sm text-gray-400 mb-3">or click to upload</p>
                  <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-500 transition">
                    Choose Image
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files[0])} className="hidden" />
                  </label>
                </>
              ) : (
                <div className="relative group">
                  <img src={preview} alt="preview" className="w-full h-44 object-cover rounded-lg" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 rounded-lg transition">
                    <label className="bg-white text-black px-3 py-1 rounded cursor-pointer text-sm">
                      Replace
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files[0])} className="hidden" />
                    </label>
                    <button onClick={removeImage} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Remove</button>
                  </div>
                  {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
                </div>
              )}
            </div>

            <input type="text" placeholder="Mayor Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border p-2 rounded mb-3" />
            <input type="text" placeholder="Term (ex. 2022 - 2025)" value={term} onChange={(e) => setTerm(e.target.value)} className="w-full border p-2 rounded mb-4" />

            <div className="flex justify-between">
              <button onClick={() => setOpen(false)} className="bg-gray-300 px-3 py-2 rounded">Cancel</button>
              <button onClick={handleSave} className="bg-green-600 text-white px-3 py-2 rounded">Save</button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MayorAdmin;