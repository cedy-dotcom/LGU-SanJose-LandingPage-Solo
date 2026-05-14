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
export const useAddComment = (authRole = 'user') => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reportId, message }) => {
      const response = await axiosInstance.post(
        `/reports/${reportId}/comments`,
        { message },
        { headers: { 'x-auth-role': authRole } }
      );
      return response.data.data;
    },
    onSuccess: (data, { reportId }) => {
      // Update single report query and paginated reports cache so UI shows new comment immediately
      queryClient.invalidateQueries({ queryKey: ['report', reportId] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });

      // Also optimistically append the comment to the matching report in the paginated cache
      try {
        queryClient.setQueriesData({ queryKey: ['reportsPaginated'] }, (old) => {
          if (!old || !old.data) return old;
          const updated = {
            ...old,
            data: old.data.map((r) => {
              if (r.id === reportId) {
                const exists = (r.comments || []).some((c) => c.id === data.id);
                if (exists) return r;
                return { ...r, comments: [...(r.comments || []), data] };
              }
              return r;
            }),
          };
          return updated;
        });
      } catch (e) {
        // ignore cache update errors
        console.debug('useAddComment cache update failed', e);
      }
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
