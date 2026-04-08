import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const ExecutivesAdmin = () => {
  const [open, setOpen] = useState(false);

  // Form state
  const [form, setForm] = useState({
    fullname: "",
    photo: null,
    term: "",
    position: "VICE_MAYOR",
    status: "CURRENT",
  });
  const [editingId, setEditingId] = useState(null);

  // Notifications
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");
  const showNotif = (msg, type = "success") => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(""), 3000);
  };

  // Image Upload
  const [preview, setPreview] = useState(null);
  const [_fileName, setFileName] = useState("");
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
  const removeImage = () => {
    setPreview(null);
    setFileName("");
    setForm((prev) => ({ ...prev, photo: null }));
  };

  // ---------------- Fetch Executives ----------------
  const [currentVM, setCurrentVM] = useState([]);
  const [pastVM, setPastVM] = useState([]);
  const [currentMC, setCurrentMC] = useState([]);
  const [pastMC, setPastMC] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExecutives = async () => {
    setLoading(true);
    let currentVMData = [], pastVMData = [], currentMCData = [], pastMCData = [];

    try {
      const { data: currentRes } = await axiosInstance.get("/executives/current/vicemayor");
      if (currentRes?.data) currentVMData = [currentRes.data];
    } catch { console.warn("No current vice mayor found"); }

    try {
      const { data: pastRes } = await axiosInstance.get("/executives/past/vicemayor");
      if (Array.isArray(pastRes?.data)) pastVMData = pastRes.data;
    } catch { console.warn("No past vice mayors found"); }

    try {
      const { data: currentMCRes } = await axiosInstance.get("/executives/current/councilor");
      if (Array.isArray(currentMCRes?.data)) currentMCData = currentMCRes.data;
    } catch { console.warn("No current councilors found"); }

    try {
      const { data: pastMCRes } = await axiosInstance.get("/executives/past/councilor");
      if (Array.isArray(pastMCRes?.data)) pastMCData = pastMCRes.data;
    } catch { console.warn("No past councilors found"); }

    setCurrentVM(currentVMData);
    setPastVM(pastVMData);
    setCurrentMC(currentMCData);
    setPastMC(pastMCData);
    setLoading(false);
  };

  useEffect(() => { fetchExecutives(); }, []);

  // ---------------- CRUD ----------------
  const handleSubmit = async () => {
    if (!form.fullname || !form.term || !form.position) {
      alert("All fields are required!");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("fullname", form.fullname);
      formData.append("term", form.term);
      formData.append("position", form.position);
      formData.append("status", form.status);
      if (form.photo) formData.append("photo", form.photo);

      if (editingId) {
        await axiosInstance.patch(`/executives/update/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showNotif(`${form.position.replace("_", " ")} updated!`, "success");
      } else {
        await axiosInstance.post("/executives/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showNotif(`${form.position.replace("_", " ")} added!`, "success");
      }

      await fetchExecutives();
      resetForm();
      setOpen(false);
    } catch (err) {
      console.error("Submit Error:", err.response || err);
      showNotif("Failed to submit", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await axiosInstance.delete(`/executives/delete/${id}`);
      showNotif("Deleted successfully!", "success");
      await fetchExecutives();
    } catch (err) {
      console.error("Delete Error:", err.response || err);
      showNotif("Failed to delete", "error");
    }
  };

  const openEditModal = (exec) => {
    setForm({
      fullname: exec.fullname,
      term: exec.term,
      position: exec.position,
      status: exec.status,
      photo: null,
    });
    setPreview(exec.photo ? getImageUrl(exec.photo) : null);
    setEditingId(exec.id);
    setOpen(true);
  };

  const resetForm = () => {
    setForm({ fullname: "", photo: null, term: "", position: "VICE_MAYOR", status: "CURRENT" });
    setPreview(null);
    setFileName("");
    setEditingId(null);
  };

  // ---------------- Table ----------------
  const Table = ({ data }) => (
    <div className="overflow-x-auto -mx-4 sm:mx-0">
      <table className="w-full border border-gray-200 rounded-md overflow-hidden">
        <thead className="bg-base-200 sticky top-0">
          <tr>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Photo</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Full Name</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Term</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Status</th>
            <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="5" className="p-4 text-center text-gray-500 text-xs sm:text-sm">No data</td>
            </tr>
          ) : (
            data.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50 transition">
                <td className="p-2 sm:p-3 md:p-4 border text-center">
                  {e.photo ? <img src={getImageUrl(e.photo)} alt="" className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full mx-auto" /> : "-"}
                </td>
                <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{e.fullname}</td>
                <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">{e.term}</td>
                <td className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${e.status === "CURRENT" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                    {e.status === "CURRENT" ? "Current" : "Past"}
                  </span>
                </td>
                <td className="p-2 sm:p-3 md:p-4 border">
                  <div className="flex flex-col gap-1">
                    <button onClick={() => openEditModal(e)} className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition">Edit</button>
                    <button onClick={() => handleDelete(e.id)} className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white px-2 sm:px-3 py-1 rounded text-xs md:text-sm transition">Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ---------------- Collapsible ----------------
  const Collapsible = ({ title, children }) => {
    const [openCollapse, setOpenCollapse] = useState(false);
    return (
      <div className="mb-6 border rounded-lg">
        <button
          onClick={() => setOpenCollapse(!openCollapse)}
          className="w-full text-left px-4 py-3 bg-gray-100 font-medium flex justify-between items-center"
        >
          {title} <span className="text-2xl">{openCollapse ? "−" : "+"}</span>
        </button>
        {openCollapse && <div className="p-4 space-y-4">{children}</div>}
      </div>
    );
  };

  if (loading) return <p className="p-6">Loading executives...</p>;

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg border shadow-lg
          ${notificationType === "success" ? "bg-green-100 text-green-700 border-green-300" : "bg-red-100 text-red-700 border-red-300"}`}>
          {notification}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Executives</h1>
        <button onClick={() => { resetForm(); setOpen(true); }} className="bg-blue-800 text-white px-4 py-2 rounded-md">
          + Add Executive
        </button>
      </div>

      {/* Current Tables */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <span className="px-2 py-1 rounded-full text-white text-sm bg-green-600">Vice Mayor</span>
          Current
        </h2>
        <Table data={currentVM} />
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <span className="px-2 py-1 rounded-full text-white text-sm bg-blue-600">Councilors</span>
          Current
        </h2>
        <Table data={currentMC} />
      </div>

      {/* Past Executives (Unified Collapsible) */}
      <Collapsible title="Past Executives">
        <div className="mb-4">
          <h3 className="text-md font-medium mb-2 flex items-center gap-2">
            <span className="px-2 py-1 rounded-full text-white text-xs bg-green-600">Vice Mayor</span>
            Past
          </h3>
          <Table data={pastVM} />
        </div>
        <div>
          <h3 className="text-md font-medium mb-2 flex items-center gap-2">
            <span className="px-2 py-1 rounded-full text-white text-xs bg-blue-600">Councilors</span>
            Past
          </h3>
          <Table data={pastMC} />
        </div>
      </Collapsible>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-lg space-y-4 animate-fadeIn">
            <h2 className="text-xl font-semibold">{editingId ? `Edit ${form.position.replace("_", " ")}` : `Add ${form.position.replace("_", " ")}`}</h2>

            {/* Image Upload */}
            <div className="border border-gray-300 p-3 rounded-md text-center">
              {!preview ? (
                <input type="file" onChange={(e) => handleImageUpload(e.target.files[0])} className="w-full" />
              ) : (
                <>
                  <img src={preview} className="h-40 mx-auto mb-2 rounded-md object-cover" />
                  <button onClick={removeImage} className="bg-red-500 text-white px-3 py-1 rounded">Remove</button>
                </>
              )}
            </div>

            <input type="text" placeholder="Full Name" value={form.fullname} onChange={(e) => setForm({ ...form, fullname: e.target.value })} className="w-full border p-2 rounded-md" />
            <input type="text" placeholder="Term" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} className="w-full border p-2 rounded-md" />

            <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full border p-2 rounded-md">
              <option value="VICE_MAYOR">Vice Mayor</option>
              <option value="MUNICIPAL_COUNCILOR">Councilor</option>
            </select>

            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border p-2 rounded-md">
              <option value="CURRENT">Current</option>
              <option value="PAST">Past</option>
            </select>

            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 border rounded-md">Cancel</button>
              <button onClick={handleSubmit} className="px-4 py-2 bg-blue-800 text-white rounded-md">{editingId ? "Update" : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExecutivesAdmin;