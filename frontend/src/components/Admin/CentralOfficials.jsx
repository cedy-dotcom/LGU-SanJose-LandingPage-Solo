import { useState } from "react";
import { NavLink } from "react-router-dom";
import { CircleChevronLeft } from "lucide-react";

const barangays = [
  "Danlog",
  "Del Carmen",
  "San Antonio",
  "San Juan",
  "San Vicente",
  "Santa Cruz",
  "Soledad",
];

const positionLimits = {
  "Punong Barangay": 1,
  "Sangguniang Barangay Member": 7,
  "SK Chairperson": 1,
  "Barangay Secretary": 1,
};

const CentalOfficials = () => {
  const [selectedBarangay, setSelectedBarangay] = useState(barangays[0]);
  const [officials, setOfficials] = useState(
    barangays.reduce((acc, brgy) => {
      acc[brgy] = [];
      return acc;
    }, {})
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [form, setForm] = useState({ name: "", position: "", image: null });
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success"); // success or danger

  const currentOfficials = officials[selectedBarangay];

  const positionOrder = {
    "Punong Barangay": 1,
    "Sangguniang Barangay Member": 2,
    "SK Chairperson": 3,
    "Barangay Secretary": 4,
  };

  const sortedOfficials = [...currentOfficials].sort(
    (a, b) => positionOrder[a.position] - positionOrder[b.position]
  );

  const punong = sortedOfficials.filter((o) => o.position === "Punong Barangay");
  const kagawads = sortedOfficials.filter((o) => o.position === "Sangguniang Barangay Member");
  const sk = sortedOfficials.filter((o) => o.position === "SK Chairperson");
  const secretary = sortedOfficials.filter((o) => o.position === "Barangay Secretary");

  const handleImage = (e) => {
    const file = e.target.files[0];
    const preview = URL.createObjectURL(file);
    setForm({ ...form, image: preview });
  };

  // SHOW TEMPORARY NOTIFICATION
  const showNotification = (msg, type = "success") => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(""), 3000);
  };

  const handleSave = () => {
    if (!form.name || !form.position || !form.image) {
      alert("All fields are required!");
      return;
    }

    const count = currentOfficials.filter((o) => o.position === form.position).length;

    if (editingIndex === null && count >= positionLimits[form.position]) {
      alert(`Only ${positionLimits[form.position]} allowed`);
      return;
    }

    let updated = [...currentOfficials];
    let message = "";
    if (editingIndex !== null) {
      updated[editingIndex] = form;
      message = "Successfully updated!";
    } else {
      updated.push(form);
      message = "Successfully added!";
    }

    setOfficials({ ...officials, [selectedBarangay]: updated });
    setForm({ name: "", position: "", image: null });
    setEditingIndex(null);
    setFormOpen(false);

    showNotification(message, "success");
  };

  const handleDelete = (index) => {
    if (!confirm("Are you sure you want to delete this?")) return;

    const updated = currentOfficials.filter((_, i) => i !== index);
    setOfficials({ ...officials, [selectedBarangay]: updated });

    showNotification("Successfully deleted!", "danger");
  };

  const handleEdit = (index) => {
    setForm(currentOfficials[index]);
    setEditingIndex(index);
    setFormOpen(true);
  };

  const handleDrop = (dropIndex) => {
    const kagawadList = [...kagawads];
    const dragged = kagawadList[dragIndex];
    kagawadList.splice(dragIndex, 1);
    kagawadList.splice(dropIndex, 0, dragged);
    const others = currentOfficials.filter((o) => o.position !== "Sangguniang Barangay Member");
    setOfficials({ ...officials, [selectedBarangay]: [...others, ...kagawadList] });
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
          onClick={() => setFormOpen(true)}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add
        </button>
      </div>

      {/* BARANGAY SELECT */}
      <div className="mb-6">
        <select
          value={selectedBarangay}
          onChange={(e) => setSelectedBarangay(e.target.value)}
          className="border p-2 rounded"
        >
          {barangays.map((brgy) => (
            <option key={brgy}>{brgy}</option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full border text-center text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Photo</th>
              <th>Name</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {/* PUNONG */}
            <tr className="bg-gray-50 font-semibold">
              <td colSpan="3" className="p-3 text-left">
                Punong Barangay
              </td>
            </tr>
            {punong.map((official, index) => (
              <tr key={index} className="border-t text-center">
                <td className="p-2">
                  <img
                    src={official.image}
                    className="w-12 h-12 rounded-full mx-auto object-cover"
                  />
                </td>
                <td className="align-middle">{official.name}</td>
                <td className="space-x-2">
                  <button
                    onClick={() => handleEdit(index)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {/* KAGAWADS */}
            <tr className="bg-gray-50 font-semibold">
              <td colSpan="3" className="p-3 text-left">
                Sangguniang Barangay Members
              </td>
            </tr>
            {kagawads.map((official, index) => (
              <tr
                key={index}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                className="border-t hover:bg-gray-50 cursor-move text-center"
              >
                <td className="p-2">
                  <img
                    src={official.image}
                    className="w-12 h-12 rounded-full mx-auto object-cover"
                  />
                </td>
                <td className="align-middle">{official.name}</td>
                <td className="space-x-2">
                  <button
                    onClick={() => handleEdit(index)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {/* SK */}
            <tr className="bg-gray-50 font-semibold">
              <td colSpan="3" className="p-3 text-left">
                SK Chairperson
              </td>
            </tr>
            {sk.map((official, index) => (
              <tr key={index} className="border-t text-center">
                <td className="p-2">
                  <img
                    src={official.image}
                    className="w-12 h-12 rounded-full mx-auto object-cover"
                  />
                </td>
                <td className="align-middle">{official.name}</td>
                <td className="space-x-2">
                  <button
                    onClick={() => handleEdit(index)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {/* SECRETARY */}
            <tr className="bg-gray-50 font-semibold">
              <td colSpan="3" className="p-3 text-left">
                Barangay Secretary
              </td>
            </tr>
            {secretary.map((official, index) => (
              <tr key={index} className="border-t text-center">
                <td className="p-2">
                  <img
                    src={official.image}
                    className="w-12 h-12 rounded-full mx-auto object-cover"
                  />
                </td>
                <td className="align-middle">{official.name}</td>
                <td className="space-x-2">
                  <button
                    onClick={() => handleEdit(index)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL FORM */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-lg font-semibold mb-4">
              {editingIndex !== null ? "Edit Official" : "Add Official"}
            </h2>
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            />
            <select
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            >
              <option value="">Select Position</option>
              {Object.keys(positionLimits).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <input type="file" accept="image/*" onChange={handleImage} className="mb-3" />
            {form.image && (
              <img
                src={form.image}
                className="w-20 h-20 rounded-full object-cover mb-3 mx-auto"
              />
            )}
            <div className="flex justify-end gap-2">
              <button onClick={() => setFormOpen(false)} className="px-4 py-2 border rounded">
                Cancel
              </button>
              <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentalOfficials;