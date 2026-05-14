import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../../lib/axios";

export const useSignIn = () => {
  return useMutation({
    mutationFn: async (credentials) => {
      // credentials = { username, password }
      const res = await axiosInstance.post("/auth/login", credentials, {
        withCredentials: true, // important for JWT cookies
      });
      return res.data;
    },
  });
};

export const useSignout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post("/auth/logout", {}, {
        withCredentials: true,
      });
      return res.data;
    },
    onSuccess: () => {
      // remove auth cache
      queryClient.removeQueries({ queryKey: ["checkAuth"] });
    },
  });
};

export const useCheckAuth = () => {
    return useQuery({
        queryKey: ['checkAuth'],
        queryFn: async () => {
      const response = await axiosInstance.get('/auth/check-admin-auth');
            return response.data;
        },
    })
}

