import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import axiosInstance from '../../lib/axios';
import { Button } from '../ui/button';
import { Loader2, Upload, X } from 'lucide-react';

const CreateReport = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('INFRASTRUCTURE');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [notification, setNotification] = useState('');
  const [notificationType, setNotificationType] = useState('success');

  const createReportMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      
      // Append all photos
      files.forEach((file) => {
        formData.append('photos', file);
      });

      const response = await axiosInstance.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: () => {
      showNotification('Report submitted successfully!', 'success');
      resetForm();
    },
    onError: (error) => {
      showNotification(
        error.response?.data?.message || 'Failed to submit report',
        'error'
      );
    },
  });

  const showNotification = (message, type) => {
    setNotification(message);
    setNotificationType(type);
    setTimeout(() => setNotification(''), 3000);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('INFRASTRUCTURE');
    setPreviews([]);
    setFiles([]);
  };

  const handleImageUpload = (uploadedFiles) => {
    if (!uploadedFiles || uploadedFiles.length === 0) return;
    
    const newFiles = Array.from(uploadedFiles);
    const maxPhotos = 5;
    
    // Limit to 5 photos total
    const combinedFiles = [...files, ...newFiles].slice(0, maxPhotos);
    setFiles(combinedFiles);
    
    // Generate previews for new files
    const newPreviews = [];
    const filesToProcess = combinedFiles.slice(files.length);
    
    filesToProcess.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        if (newPreviews.length === filesToProcess.length) {
          setPreviews([...previews, ...newPreviews].slice(0, maxPhotos));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (e) => handleImageUpload(e.target.files);
  
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };
  
  const handleDragLeave = () => setDragActive(false);
  
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleImageUpload(e.dataTransfer.files);
  };

  const removePhoto = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showNotification('Title and description are required', 'error');
      return;
    }
    createReportMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent mb-2">
            Submit a Report
          </h1>
          <p className="text-muted-foreground">
            Help us improve by reporting issues in your community
          </p>
        </div>

        {/* Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              notificationType === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {notification}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Report Title *
              </label>
              <input
                type="text"
                placeholder="Brief title of the issue"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description *
              </label>
              <textarea
                placeholder="Provide detailed information about the issue"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none"
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category *
              </label>
              <select
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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

            {/* Photo Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Upload Photos (Optional - up to 5)
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition ${
                  dragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-slate-300 bg-slate-50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="photo-upload"
                  multiple
                  disabled={files.length >= 5}
                />
                <label htmlFor="photo-upload" className={`cursor-pointer ${files.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-700">
                    Drag and drop or click to upload
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    PNG, JPG, GIF up to 10MB each • {files.length}/5 selected
                  </p>
                </label>
              </div>

              {/* Photo Previews Grid */}
              {previews.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg shadow-md"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-slate-500 mt-1 text-center">
                        {(files[index].size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={createReportMutation.isPending}
                className="flex-1 gap-2"
              >
                {createReportMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Report
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={createReportMutation.isPending}
              >
                Clear
              </Button>
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Your report will be reviewed by our team. You can track the status in your dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateReport;
