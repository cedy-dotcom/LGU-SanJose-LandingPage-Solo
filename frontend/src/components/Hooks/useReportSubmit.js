import { useMutation } from "@tanstack/react-query";
import axiosInstance from "../../lib/axios";

export const useReportSubmit = () => {
  return useMutation({
    mutationFn: async ({ reportData, photoFiles }) => {
      let photoPaths = [];
      
      // Upload photos if provided
      if (photoFiles && photoFiles.length > 0) {
        const formData = new FormData();
        photoFiles.forEach((photoFile) => {
          formData.append("files", photoFile);
        });
        
        const uploadResponse = await axiosInstance.post("/upload", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        
        photoPaths = uploadResponse.data.paths || [];
      }
      
      // Create report with photo paths (userId will be extracted from authenticated user on backend)
      const response = await axiosInstance.post("/reports", {
        title: reportData.title.trim(),
        description: reportData.description.trim(),
        category: reportData.category,
        photos: photoPaths.length > 0 ? JSON.stringify(photoPaths) : null,
      });
      
      return response.data;
    },
  });
};
