import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const TouristSpotsAdmin = () => {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  // Fetch Tourist Spots
  const fetchTouristSpots = async () => {
    try {
      const res = await axiosInstance.get("/tourism/spot");
      setData(res.data.data);
    } catch (error) {
      console.error("Error fetching tourist spots:", error);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchTouristSpots();
    }
    load();
  }, []);


  const resetForm = () => {
    setTitle("");
    setSynopsis("");
    setDescription("");
    setFeatured(false);
    setLatitude("");
    setLongitude("");
    setFile(null);
    setPreview(null);
    setFileName("");
    setEditId(null);
  };

  // Image handling
  const handleImageUpload = (file) => {
    if (!file) return;
    setFile(file);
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
    setFile(null);
  };

  // Save (Add or Edit)
  const handleSave = async () => {
    if (!title || !synopsis || !description) {
      alert("Title, Synopsis, and Description are required!");
      return;
    }

    if (!window.confirm("Are you sure you want to save this?")) return;

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("synopsis", synopsis);
      formData.append("description", description);
      formData.append("type", "TOURIST_SPOT");
      formData.append("featured", featured ? "true" : "false");
      if (latitude) formData.append("latitude", latitude);
      if (longitude) formData.append("longitude", longitude);
      if (file) formData.append("photo", file);

      if (editId) {
        await axiosInstance.patch(`/tourism/update/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Updated!");
      } else {
        await axiosInstance.post("/tourism/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setNotification("Successfully Added!");
      }

      setNotificationType("success");
      resetForm();
      setOpen(false);
      fetchTouristSpots();
    } catch (error) {
      console.error(error);
      setNotification("Failed to save!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  // Edit
  const handleEdit = (spot) => {
    setTitle(spot.title);
    setSynopsis(spot.synopsis);
    setDescription(spot.description);
    setFeatured(spot.featured || false);
    setPreview(getImageUrl(spot.photo));
    setEditId(spot.id);
    setOpen(true);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tourist spot?")) return;

    try {
      await axiosInstance.delete(`/tourism/delete/${id}`);
      setNotification("Successfully Deleted!");
      setNotificationType("error");
      fetchTouristSpots();
    } catch (error) {
      console.error(error);
      setNotification("Failed to delete!");
      setNotificationType("error");
    }

    setTimeout(() => setNotification(""), 3000);
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      {notification && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg text-center border shadow-lg transition-all duration-300
            ${notificationType === "success"
              ? "bg-green-100 text-green-700 border-green-300"
              : "bg-red-100 text-red-700 border-red-300"
            }`}
        >
          {notification}
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tourist Spots</h1>
        <button
          onClick={() => { resetForm(); setOpen(true); }}
          className="bg-blue-800 text-white px-4 py-2 rounded-md hover:bg-primary/80"
        >
          + Add Tourist Spot
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full border">
          <thead className="bg-base-200 sticky top-0">
            <tr>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Image</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Title</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Synopsis</th>
              <th className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Description</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Featured</th>
              <th className="p-2 sm:p-3 md:p-4 border text-center text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-4 text-gray-500 text-xs sm:text-sm">
                  No tourist spots yet
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="p-2 sm:p-3 md:p-4 border">
                    {item.photo && (
                      <img
                        src={getImageUrl(item.photo)}
                        alt="tourist spot"
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base">{item.title}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base whitespace-normal line-clamp-2">{item.synopsis}</td>
                  <td className="p-2 sm:p-3 md:p-4 border text-xs sm:text-sm md:text-base whitespace-normal line-clamp-2">{item.description}</td>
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

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-96 p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">
              {editId ? "Edit Tourist Spot" : "Add Tourist Spot"}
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
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden"/>
                    </label>
                  </>
                ) : (
                  <div className="relative group">
                    <img src={preview} alt="preview" className="w-full h-44 object-cover rounded-lg"/>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 rounded-lg">
                      <label className="bg-white px-3 py-1 rounded cursor-pointer text-sm">
                        Replace
                        <input type="file" onChange={handleFileChange} className="hidden"/>
                      </label>
                      <button onClick={removeImage} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Remove</button>
                    </div>
                    {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
                  </div>
                )}
              </div>
            </div>

            {/* INPUTS */}
            <input
              type="text"
              placeholder="Tourist Spot Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />
            <input
              type="text"
              placeholder="Synopsis"
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-4 h-28"
            />

            <label className="block mb-2 text-gray-700">Location (Coordinates)</label>
            <div className="grid grid-cols-2 gap-2 mb-4">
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

            <div className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="featured" className="text-sm font-medium cursor-pointer">
                Featured on Homepage
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => { setOpen(false); resetForm(); }} className="px-3 py-2 bg-gray-300 rounded">Cancel</button>
              <button onClick={handleSave} className="px-3 py-2 bg-green-600 text-white rounded">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TouristSpotsAdmin;