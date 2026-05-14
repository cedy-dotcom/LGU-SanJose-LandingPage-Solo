import React, { useState } from "react";
import { X } from "lucide-react";
import { useReportSubmit } from "./Hooks/useReportSubmit";

export default function ReportForm({ onBack, onSubmitSuccess }) {
  const [reportTitle, setReportTitle] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportCategory, setReportCategory] = useState("INFRASTRUCTURE");
  const [reportPhotos, setReportPhotos] = useState([]);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  
  const reportMutation = useReportSubmit();

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const newPhotos = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setReportPhotos([...reportPhotos, ...newPhotos]);
  };

  const handleRemovePhoto = (index) => {
    const updatedPhotos = reportPhotos.filter((_, i) => i !== index);
    if (reportPhotos[index].preview) {
      URL.revokeObjectURL(reportPhotos[index].preview);
    }
    setReportPhotos(updatedPhotos);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmitMessage("");
    setSubmitError("");

    if (!reportTitle.trim() || !reportDescription.trim()) {
      setSubmitError("Please fill in all required fields");
      return;
    }

    try {
      // Extract file objects from photo objects
      const photoFiles = reportPhotos.map((photo) => photo.file);
      
      await reportMutation.mutateAsync({
        reportData: {
          title: reportTitle,
          description: reportDescription,
          category: reportCategory,
        },
        photoFiles: photoFiles,
      });

      setSubmitMessage("Report submitted successfully!");
      setReportTitle("");
      setReportDescription("");
      setReportCategory("INFRASTRUCTURE");
      setReportPhotos([]);
      
      setTimeout(() => {
        onSubmitSuccess();
      }, 1500);
    } catch (err) {
      // Handle field-specific validation errors
      const errors = err.response?.data?.errors;
      if (errors && typeof errors === 'object') {
        const errorMessages = Object.entries(errors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('\n');
        setSubmitError(errorMessages);
      } else if (err.response?.data?.receivedData) {
        setSubmitError(`Validation failed. Received: ${JSON.stringify(err.response.data.receivedData)}`);
      } else {
        setSubmitError("Error submitting report: " + (err.response?.data?.message || err.message));
      }
    }
  };

  return (
    <div className="p-4 space-y-3 h-full flex flex-col">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-teal-700 hover:text-teal-900 font-medium text-sm"
      >
        ← Back
      </button>

      <h3 className="text-base font-bold text-gray-800">Submit a Report</h3>

      {submitError && (
        <div className="p-2 bg-red-100 text-red-700 rounded text-xs">
          {submitError}
        </div>
      )}
      {submitMessage && (
        <div className="p-2 bg-green-100 text-green-700 rounded text-xs">
          {submitMessage}
        </div>
      )}

      <form onSubmit={handleReportSubmit} className="flex flex-col space-y-2 flex-1 overflow-y-auto">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            placeholder="Report title"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            placeholder="Describe the issue in detail"
            value={reportDescription}
            onChange={(e) => setReportDescription(e.target.value)}
            rows="3"
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm resize-none box-border"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Category
          </label>
          <select
            value={reportCategory}
            onChange={(e) => setReportCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
          >
            <option value="INFRASTRUCTURE">Infrastructure</option>
            <option value="UTILITIES">Utilities</option>
            <option value="SANITATION">Sanitation</option>
            <option value="PUBLIC_SAFETY">Public Safety</option>
            <option value="HUMAN_SERVICES">Human Services</option>
            <option value="ENVIRONMENT">Environment</option>
            <option value="TRANSPORTATION">Transportation</option>
            <option value="GOVERNMENT_SERVICES">Government Services</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Upload Photos (Optional)
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handlePhotoUpload}
            className="w-full text-xs text-gray-700 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
          />
        </div>

        {/* Photo Preview */}
        {reportPhotos.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-2">
              Photos ({reportPhotos.length})
            </p>
            <div className="grid grid-cols-3 gap-2">
              {reportPhotos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo.preview}
                    alt={`Preview ${index}`}
                    className="w-full h-16 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-center mt-2">
          <button
            type="submit"
            disabled={reportMutation.isPending}
            className="px-6 py-2 rounded-full bg-linear-to-r from-teal-700 to-cyan-400 text-white font-semibold text-sm hover:shadow-lg hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {reportMutation.isPending ? "Submitting..." : "Submit Report"}
          </button>
        </div>
      </form>
    </div>
  );
}
