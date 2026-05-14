import { useMutation } from "@tanstack/react-query";
import axiosInstance from "../../lib/axios";

export const useReportSubmit = () => {
  return useMutation({
    mutationFn: async ({ reportData, photoFiles }) => {
      let photoPaths = [];
      console.log('useReportSubmit: Starting submission', { reportData, photoFilesCount: photoFiles?.length });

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
        console.log('useReportSubmit: Upload response', uploadResponse.data);
        photoPaths = uploadResponse.data.paths || [];
      }

      // Create report with photo paths (userId will be extracted from authenticated user on backend)
            const reportPayload = {
              title: reportData.title.trim(),
              description: reportData.description.trim(),
              category: reportData.category,
              photos: photoPaths.length > 0 ? JSON.stringify(photoPaths) : null,
            };
            console.log('useReportSubmit: Sending report payload', reportPayload);

      const response = await axiosInstance.post("/reports", {
        ...reportPayload,
      });

      return response.data;
    },
  });
};
