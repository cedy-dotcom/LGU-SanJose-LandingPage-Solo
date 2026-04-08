import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const MayorAdmin = () => {
  const [open, setOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const [name, setName] = useState("");
  const [term, setTerm] = useState("");
  const [type, setType] = useState("current");
  const [startedAt, setStartedAt] = useState("");

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState(null);

  const [currentMayor, setCurrentMayor] = useState([]);
  const [pastMayors, setPastMayors] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingMayorId, setEditingMayorId] = useState(null);

  // ---------------- Helpers ----------------
  const resetForm = () => {
    setName("");
    setTerm("");
    setType("current");
    setStartedAt("");
    setPreview(null);
    setFileName("");
    setFile(null);
    setEditingMayorId(null);
  };

  const handleImageUpload = (selectedFile) => {
    if (!selectedFile) return;

    setFile(selectedFile);
    setFileName(selectedFile.name);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const removeImage = () => {
    setPreview(null);
    setFileName("");
    setFile(null);
  };

  // ---------------- CRUD Functions ----------------
  const handleSubmit = async () => {
    if (!name.trim() || !term.trim() || !startedAt.trim()) {
      alert("Name, Term, and Start Date are required!");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("fullname", name);
      formData.append("term", term);
      formData.append("status", type === "current" ? "CURRENT" : "PAST");
      formData.append("startedAt", startedAt);

      // Only append file if user selected a new one
      if (file) {
        formData.append("photo", file);
      }

      if (editingMayorId) {
        console.log("Updating mayor id:", editingMayorId);
        await axiosInstance.patch(`/mayor/update/${editingMayorId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
          setNotification("Successfully updated!");
          setNotificationType("success");
      } else {
        console.log("Adding new mayor");
        await axiosInstance.post("/mayor/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
          setNotification("Successfully added!");
          setNotificationType("success");
      }

      fetchMayors();
      resetForm();
      setTimeout(() => setNotification(""), 3000);
      setOpen(false);
    } catch (err) {
      console.error("Failed to submit mayor:", err.response || err);
      alert("Failed to submit mayor. Check console for details.");
        setNotification("Failed to submit mayor!");
        setNotificationType("error");

        setTimeout(() => setNotification(""), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return alert("Mayor ID not found");
    if (!window.confirm("Are you sure you want to delete this mayor?")) return;

    try {
      console.log("Deleting mayor id:", id);
      await axiosInstance.delete(`/mayor/delete/${id}`);
      setNotification("Successfully deleted!");
      setNotificationType("error");
      setTimeout(() => setNotification(""), 3000);
      fetchMayors();
    } catch (err) {
      console.error("Failed to delete mayor:", err.response || err);
      alert("Failed to delete mayor. Check console for details.");
      setNotification("Failed to delete mayor!");
      setNotificationType("error");
      setTimeout(() => setNotification(""), 3000);
    }
  };

  const openEditModal = (mayor) => {
    setName(mayor.fullname);
    setTerm(mayor.term);
    setType(mayor.status === "CURRENT" ? "current" : "former");
    setStartedAt(mayor.startedAt.split("T")[0]);
    setPreview(getImageUrl(mayor.photo));
    setFileName(mayor.photo);
    setFile(null); // user can replace file if needed
    setEditingMayorId(mayor.id);
    setOpen(true);
  };

  // ---------------- Fetch Mayors ----------------
  const fetchMayors = async () => {
    setLoading(true);

    let currentData = [];
    let pastData = [];

    try {
      const currentRes = await axiosInstance.get("/mayor/current");
      if (currentRes.data?.data) currentData = [currentRes.data.data];
    } catch {
      console.warn("No current mayor found");
    }

    try {
      const pastRes = await axiosInstance.get("/mayor/past");
      if (Array.isArray(pastRes.data?.data)) pastData = pastRes.data.data;
    } catch {
      console.warn("No past mayors found");
    }

    setCurrentMayor(currentData);
    setPastMayors(pastData);
    setLoading(false);
  };

  useEffect(() => {
    fetchMayors();
  }, []);

  // ---------------- Reusable Table ----------------
  const renderTable = (title, data, emptyText) => (
    <div className="mb-10">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>

      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full border">
          <thead className="bg-base-200 sticky top-0">
            <tr>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Photo</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Name</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Term</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold hidden sm:table-cell whitespace-nowrap">StartedAt</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((mayor) => (
                <tr key={mayor.id} className="hover:bg-gray-50 transition">
                  <td className="p-2 sm:p-3 md:p-4 border text-center">
                    <img
                      src={
                        mayor.photo
                          ? getImageUrl(mayor.photo)
                          : "/default-avatar.png"
                      }
                      alt={mayor.fullname}
                      className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded-full mx-auto"
                    />
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{mayor.fullname}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{mayor.term}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                    {new Date(mayor.startedAt).toLocaleDateString()}
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => openEditModal(mayor)}
                        className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(mayor.id)}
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
    </div>
  );

  // ---------------- UI ----------------
  if (loading) return <p className="p-6">Loading mayors...</p>;

  return (
    <> 
    {/* Notification */}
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

    <div className="p-6 bg-white rounded-xl shadow">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Office of the Mayor</h1>
        <button
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add Mayor
        </button>
      </div>

      {renderTable("Current Mayor", currentMayor, "No current mayor")}
      {renderTable("Former Mayors", pastMayors, "No former mayors")}

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-96 p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">
              {editingMayorId ? "Edit Mayor" : "Add Mayor"}
            </h2>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            >
              <option value="current">Current Mayor</option>
              <option value="former">Past Mayor</option>
            </select>

            {/* Upload */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleImageUpload(e.dataTransfer.files[0]);
              }}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer mb-3 transition
                  ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
            >
              {!preview ? (
                <>
                  <p className="text-gray-500 mb-2">
                    Drag & Drop Mayor's image here
                  </p>

                  <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">
                    Choose Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                </>
              ) : (
                <div>
                  <img
                    src={preview}
                    alt="preview"
                    className="w-full h-44 object-cover rounded-lg"
                  />
                  <button
                    onClick={removeImage}
                    className="mt-2 bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Remove
                  </button>
                  {fileName && (
                    <p className="text-xs text-gray-500 mt-2">{fileName}</p>
                  )}
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Mayor Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <input
              type="text"
              placeholder="Term (ex. 2022 - 2025)"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <label>Enauguration Date:</label>
            <input
              type="date"
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              className="w-full border p-2 rounded mb-4"
            />

            <div className="flex justify-between">
              <button
                onClick={() => setOpen(false)}
                className="bg-gray-300 px-3 py-2 rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-green-600 text-white px-3 py-2 rounded disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default MayorAdmin;