import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { CircleChevronLeft } from "lucide-react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const positionOptions = [
  { label: "Barangay Captain", value: "CAPTAIN" },
  { label: "Barangay Councilor", value: "COUNCILOR" },
  { label: "Barangay Secretary", value: "SECRETARY" },
  { label: "Barangay Treasurer", value: "TREASURER" },
  { label: "SK Chairperson", value: "SK_CHAIRMAN" },
];

const CentralOfficials = () => {
  const [barangays, setBarangays] = useState([]);
  const [selectedBarangayId, setSelectedBarangayId] = useState("");
  const [selectedBarangayName, setSelectedBarangayName] = useState("");

  // Officials by status
  const [currentOfficials, setCurrentOfficials] = useState([]);
  const [pastOfficials, setPastOfficials] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    fullname: "",
    position: "CAPTAIN",
    term: "",
    status: "CURRENT",
    photo: null,
  });
  const [preview, setPreview] = useState(null);

  // Notification
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const showNotif = (msg, type = "success") => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(""), 3000);
  };

  // Fetch CENTRAL sector barangays
  useEffect(() => {
    const fetchBarangays = async () => {
      try {
        const { data: response } = await axiosInstance.get("/barangays/central");
        setBarangays(response.data || []);
        if (response.data && response.data.length > 0) {
          setSelectedBarangayId(response.data[0].id);
          setSelectedBarangayName(response.data[0].name);
        }
      } catch (err) {
        console.error("Error fetching barangays:", err);
      }
    };
    fetchBarangays();
  }, []);

  // Fetch officials for selected barangay
  useEffect(() => {
    if (!selectedBarangayId) return;
    
    const fetchOfficials = async () => {
      setLoading(true);
      try {
        const { data } = await axiosInstance.get(`/barangays/officials/${selectedBarangayId}`);
        const officials = data.data || [];
        setCurrentOfficials(officials.filter((o) => o.status === "CURRENT"));
        setPastOfficials(officials.filter((o) => o.status === "PAST"));
      } catch (err) {
        console.error("Error fetching officials:", err);
        setCurrentOfficials([]);
        setPastOfficials([]);
      }
      setLoading(false);
    };
    fetchOfficials();
  }, [selectedBarangayId]);

  // Handle barangay selection
  const handleBarangayChange = (e) => {
    const barangayId = e.target.value;
    const barangay = barangays.find((b) => b.id === barangayId);
    setSelectedBarangayId(barangayId);
    setSelectedBarangayName(barangay?.name || "");
  };

  // Image upload handler
  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setForm((prev) => ({ ...prev, photo: file }));
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setPreview(null);
    setForm((prev) => ({ ...prev, photo: null }));
  };

  // Reset form
  const resetForm = () => {
    setForm({ fullname: "", position: "CAPTAIN", term: "", status: "CURRENT", photo: null });
    setPreview(null);
    setEditingId(null);
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!form.fullname || !form.position || !form.term) {
      alert("Name, Position, and Term are required!");
      return;
    }

    if (!selectedBarangayId) {
      alert("Please select a barangay!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("fullname", form.fullname);
      formData.append("position", form.position);
      formData.append("term", form.term);
      formData.append("status", form.status);
      formData.append("barangayId", selectedBarangayId);
      if (form.photo) formData.append("photo", form.photo);

      if (editingId) {
        await axiosInstance.patch(`/barangays/officials/update/${editingId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showNotif("Official updated successfully!", "success");
      } else {
        await axiosInstance.post("/barangays/officials/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showNotif("Official added successfully!", "success");
      }

      // Refresh officials
      const { data } = await axiosInstance.get(`/barangays/officials/${selectedBarangayId}`);
      const officials = data.data || [];
      setCurrentOfficials(officials.filter((o) => o.status === "CURRENT"));
      setPastOfficials(officials.filter((o) => o.status === "PAST"));

      resetForm();
      setOpen(false);
    } catch (err) {
      console.error("Error saving official:", err);
      showNotif(err.response?.data?.message || "Failed to save official", "error");
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this official?")) return;

    try {
      await axiosInstance.delete(`/barangays/officials/delete/${id}`);
      showNotif("Official deleted successfully!", "success");

      // Refresh officials
      const { data } = await axiosInstance.get(`/barangays/officials/${selectedBarangayId}`);
      const officials = data.data || [];
      setCurrentOfficials(officials.filter((o) => o.status === "CURRENT"));
      setPastOfficials(officials.filter((o) => o.status === "PAST"));
    } catch (err) {
      console.error("Error deleting official:", err);
      showNotif("Failed to delete official", "error");
    }
  };

  // Handle edit
  const handleEdit = (official) => {
    setForm({
      fullname: official.fullname,
      position: official.position,
      term: official.term,
      status: official.status,
      photo: null,
    });
    if (official.photo) {
      setPreview(getImageUrl(official.photo));
    }
    setEditingId(official.id);
    setOpen(true);
  };

  // UI Components
  const OfficialCard = ({ official }) => (
    <div className="flex items-center justify-between p-3 border rounded-md bg-gray-50 hover:shadow-md transition">
      <div className="flex items-center gap-3">
        {official.photo && (
          <img
            src={getImageUrl(official.photo)}
            alt={official.fullname}
            className="w-12 h-12 rounded-full object-cover"
          />
        )}
        <div>
          <p className="font-semibold text-sm">{official.fullname}</p>
          <p className="text-xs text-gray-600">{official.position.replace("_", " ")} • {official.term}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => handleEdit(official)}
          className="bg-yellow-500 text-white px-3 py-1 rounded text-xs hover:bg-yellow-600"
        >
          Edit
        </button>
        <button
          onClick={() => handleDelete(official.id)}
          className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );

  const Collapsible = ({ title, children }) => {
    const [openCollapse, setOpenCollapse] = useState(false);
    return (
      <div className="border rounded-md">
        <button
          onClick={() => setOpenCollapse(!openCollapse)}
          className="w-full p-3 bg-gray-100 text-left font-semibold flex justify-between items-center hover:bg-gray-200"
        >
          {title} <span className="text-2xl">{openCollapse ? "−" : "+"}</span>
        </button>
        {openCollapse && <div className="p-4 space-y-3">{children}</div>}
      </div>
    );
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      {/* NOTIFICATION */}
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
        <div className="flex items-center gap-2">
          <NavLink to="/Dashboard/central-sector">
            <CircleChevronLeft className="size-7 cursor-pointer hover:text-blue-800 transition-colors duration-200" />
          </NavLink>
          <h2 className="text-2xl font-bold">Barangay Officials</h2>
        </div>

        <button
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-blue-900"
          disabled={!selectedBarangayId}
        >
          + Add Official
        </button>
      </div>

      {/* BARANGAY SELECT */}
      {barangays.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p>No barangays found. Please add barangays first in Central Sector.</p>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Select Barangay</label>
            <select
              value={selectedBarangayId}
              onChange={handleBarangayChange}
              className="w-full border p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {barangays.map((brgy) => (
                <option key={brgy.id} value={brgy.id}>
                  {brgy.name}
                </option>
              ))}
            </select>
          </div>

          {/* CURRENT OFFICIALS */}
          {!loading && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-white text-sm bg-green-600">Current</span>
                  Officials
                </h3>
                {currentOfficials.length === 0 ? (
                  <p className="text-gray-500 text-sm">No current officials yet</p>
                ) : (
                  <div className="space-y-3">
                    {currentOfficials.map((official) => (
                      <OfficialCard key={official.id} official={official} />
                    ))}
                  </div>
                )}
              </div>

              {/* PAST OFFICIALS */}
              {pastOfficials.length > 0 && (
                <Collapsible title="Past Officials">
                  <div className="space-y-3">
                    {pastOfficials.map((official) => (
                      <OfficialCard key={official.id} official={official} />
                    ))}
                  </div>
                </Collapsible>
              )}
            </div>
          )}

          {loading && <p className="text-gray-500">Loading officials...</p>}
        </>
      )}

      {/* MODAL FORM */}
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-lg space-y-4">
            <h2 className="text-xl font-semibold">
              {editingId ? `Edit ${form.position.replace("_", " ")}` : "Add Official"}
            </h2>

            {/* BARANGAY INFO */}
            <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
              <p className="text-sm text-gray-600">Selected Barangay:</p>
              <p className="font-semibold text-lg">{selectedBarangayName}</p>
            </div>

            {/* IMAGE UPLOAD */}
            <div className="border border-gray-300 p-3 rounded-md text-center">
              {!preview ? (
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                  className="w-full text-sm"
                />
              ) : (
                <>
                  <img src={preview} className="h-40 mx-auto mb-2 rounded-md object-cover" />
                  <button
                    onClick={removeImage}
                    className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                  >
                    Remove Photo
                  </button>
                </>
              )}
            </div>

            {/* FORM FIELDS */}
            <input
              type="text"
              placeholder="Full Name"
              value={form.fullname}
              onChange={(e) => setForm({ ...form, fullname: e.target.value })}
              className="w-full border p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full border p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {positionOptions.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Term (e.g., 2022-2025)"
              value={form.term}
              onChange={(e) => setForm({ ...form, term: e.target.value })}
              className="w-full border p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full border p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="CURRENT">Current</option>
              <option value="PAST">Past</option>
            </select>

            {/* BUTTONS */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  resetForm();
                  setOpen(false);
                }}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-900"
              >
                {editingId ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralOfficials;