import { useState } from "react";
import { NavLink } from "react-router";

const barangays = [
  "Danlog",
  "Del Carmen",
  "San Antonio",
  "San Juan",
  "San Vicente",
  "Santa Cruz",
  "Soledad",
];

const CentralSectorAdmin = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [selectedBarangay, setSelectedBarangay] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(""); 

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const isBarangayUsed = (barangay) => {
    return data.some(
      (item, index) => item.barangay === barangay && index !== editIndex
    );
  };

  const resetForm = () => {
    setSelectedBarangay("");
    setTitle("");
    setDescription("");
    setLocation("");
    setPreview(null);
    setFileName("");
    setStep(1);
    setEditIndex(null);
  };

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
  const handleDrop = (e) => { e.preventDefault(); setDragActive(false); handleImageUpload(e.dataTransfer.files[0]); };
  const removeImage = () => { setPreview(null); setFileName(""); };

  const handleSave = () => {
    if (!window.confirm("Are you sure you want to save this?")) return;

    const newEntry = {
      barangay: selectedBarangay,
      title,
      description,
      location, 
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

  const handleEdit = (index) => {
    const item = data[index];
    setSelectedBarangay(item.barangay);
    setTitle(item.title);
    setDescription(item.description);
    setLocation(item.location);
    setPreview(item.image);
    setEditIndex(index);
    setStep(2);
    setOpen(true);
  };

 const handleDelete = (index) => {
  if (!window.confirm("Delete this record?")) return;

  setData((prevData) => prevData.filter((_, i) => i !== index));

  setNotification("Successfully Deleted!");
  setNotificationType("error");

  setTimeout(() => setNotification(""), 3000);
};

  return (
    <div className="p-6 bg-white rounded-xl shadow">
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
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Central Sector</h1>
        <div className="flex gap-2">
          <button
            onClick={() => { resetForm(); setOpen(true); }}
            className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
          >
            + Add
          </button>

          <button
            className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/80"
          >
            <NavLink to="/Dashboard/CentralOfficials">
            Barangay officials
            </NavLink>
          </button>
        </div>
      </div>

      {/* Barangay Table */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr className="bg-base-200">
            <th className="p-3 border">Barangay</th>
            <th className="p-3 border">Image</th>
            <th className="p-3 border">Title</th>
            <th className="p-3 border">Description</th>
            <th className="p-3 border">Location</th>
            <th className="p-3 border text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center p-4 text-gray-500">
                No data yet
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={index}>
                <td className="p-3 border">{item.barangay}</td>
                <td className="p-3 border">
                  {item.image && (
                    <img src={item.image} alt="uploaded" className="w-16 h-16 object-cover rounded" />
                  )}
                </td>
                <td className="p-3 border">{item.title}</td>
                <td className="p-3 border">
                  <ul className="list-disc pl-5">
                    {item.description.split("\n").map((line, i) => <li key={i}>{line}</li>)}
                  </ul>
                </td>
                <td className="p-3 border">
                  {item.location ? item.location : "N/A"}
                </td>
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
     

      {/*Barangay Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-96 p-6 rounded-lg shadow">
            {step === 1 && (
              <>
                <h2 className="text-lg font-semibold mb-4">Select Barangay</h2>
                <select
                  value={selectedBarangay}
                  onChange={(e) => setSelectedBarangay(e.target.value)}
                  className="w-full border p-2 rounded mb-4"
                >
                  <option value="">Choose Barangay --</option>
                  {barangays.map((b, i) => {
                    const used = isBarangayUsed(b);
                    return <option key={i} value={b} disabled={used}>{b} {used ? "(Already Added)" : ""}</option>;
                  })}
                </select>
                <div className="flex justify-end gap-2">
                  <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded">Cancel</button>
                  <button disabled={!selectedBarangay} onClick={() => setStep(2)} className="px-3 py-2 bg-primary text-white rounded">Next</button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-lg font-semibold mb-4">{editIndex !== null ? "Edit Information" : "Add Information"}</h2>
                <p className="text-sm mb-3">Barangay: <b>{selectedBarangay}</b></p>

                {/* Image Uploader */}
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
                        <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-500 transition">
                          Choose Image
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                      </>
                    ) : (
                      <div className="relative group">
                        <img src={preview} alt="preview" className="w-full h-44 object-cover rounded-lg" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 rounded-lg">
                          <label className="bg-white text-black px-3 py-1 rounded cursor-pointer text-sm">
                            Replace
                            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                          </label>
                          <button onClick={removeImage} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Remove</button>
                        </div>
                        {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
                      </div>
                    )}
                  </div>
                </div>

                <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded mb-3" />

                <input
                  type="text"
                  placeholder="Location (Google Maps link or coordinates)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full border p-2 rounded mb-3"
                />

                <p className="text-sm text-gray-500 mb-1">Enter each bullet on a new line</p>
                <textarea placeholder="Description bullets" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded mb-4 h-28" />

                <div className="flex justify-between">
                  <button onClick={() => setStep(1)} className="px-3 py-2 bg-gray-300 rounded">Back</button>
                  <button onClick={handleSave} className="px-3 py-2 bg-green-600 text-white rounded">Save</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}   
    </div>
  );
};

export default CentralSectorAdmin;