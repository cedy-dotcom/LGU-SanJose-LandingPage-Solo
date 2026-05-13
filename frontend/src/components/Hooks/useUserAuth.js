import { useMutation } from "@tanstack/react-query";
import axiosInstance from "../../lib/axios";

export const useUserRegister = () => {
  return useMutation({
    mutationFn: async (data) => {
      // data = { fullname, username, password, confirmPassword }
      const res = await axiosInstance.post("/auth/user-register", data, {
        withCredentials: true,
      });
      return res.data;
    },
  });
};

export const useUserLogin = () => {
  return useMutation({
    mutationFn: async (credentials) => {
      // credentials = { username, password }
      const res = await axiosInstance.post("/auth/user-login", credentials, {
        withCredentials: true,
      });
      return res.data;
    },
  });
};

export const useUserLogout = () => {
  return useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.delete("/auth/user-logout", {
        withCredentials: true,
      });
      return res.data;
    },
  });
};
