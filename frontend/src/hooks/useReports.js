import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axios';

// Fetch all reports with pagination and filtering
export const useReports = (page = 1, limit = 10, status = null, category = null) => {
  const queryParams = new URLSearchParams();
  queryParams.append('page', page);
  queryParams.append('limit', limit);
  if (status) queryParams.append('status', status);
  if (category) queryParams.append('category', category);

  return useQuery({
    queryKey: ['reports', { page, limit, status, category }],
    queryFn: async () => {
      const response = await axiosInstance.get(`/reports?${queryParams}`);
      return response.data.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });
};

// Fetch reports with pagination details
export const useReportsPaginated = (page = 1, limit = 10, status = null, category = null) => {
  const queryParams = new URLSearchParams();
  queryParams.append('page', page);
  queryParams.append('limit', limit);
  if (status) queryParams.append('status', status);
  if (category) queryParams.append('category', category);

  return useQuery({
    queryKey: ['reportsPaginated', { page, limit, status, category }],
    queryFn: async () => {
      const response = await axiosInstance.get(`/reports?${queryParams}`);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

// Fetch single report by ID
export const useReportById = (id) => {
  return useQuery({
    queryKey: ['report', id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/reports/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

// Fetch only the authenticated user's reports
export const useMyReports = () => {
  return useQuery({
    queryKey: ['myReports'],
    queryFn: async () => {
      const response = await axiosInstance.get('/reports/user/my-reports');
      return response.data.data;
    },
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
};

// Create a new report
export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      // Check if payload is FormData or plain object
      const isFormData = payload instanceof FormData;
      
      const config = isFormData 
        ? {} // Let axios auto-detect FormData and set proper Content-Type with boundary
        : { headers: { 'Content-Type': 'application/json' } };
      
      const response = await axiosInstance.post('/reports', payload, config);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myReports'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
    },
  });
};

// Update report status
export const useUpdateReportStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reportId, status }) => {
      const response = await axiosInstance.put(`/reports/${reportId}`, { status });
      return response.data.data;
    },
    onSuccess: (data) => {
      // Invalidate reports queries
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
      queryClient.invalidateQueries({ queryKey: ['report', data.id] });
    },
  });
};

// Add comment to report
export const useAddComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reportId, message }) => {
      const response = await axiosInstance.post(`/reports/${reportId}/comments`, { message });
      return response.data.data;
    },
    onSuccess: (data, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report', reportId] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

// Delete comment
export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reportId, commentId }) => {
      await axiosInstance.delete(`/reports/${reportId}/comments/${commentId}`);
    },
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: ['report', reportId] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

// Delete report
export const useDeleteReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reportId) => {
      await axiosInstance.delete(`/reports/${reportId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
    },
  });
};
