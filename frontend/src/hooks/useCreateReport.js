import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import axiosInstance from '../lib/axios';

// Create report
export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData) => {
      const response = await axiosInstance.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['reportsPaginated'] });
    },
  });
};

// Get user's reports
export const useUserReports = () => {
  return useQuery({
    queryKey: ['userReports'],
    queryFn: async () => {
      const response = await axiosInstance.get('/reports/user/my-reports');
      return response.data.data;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};
