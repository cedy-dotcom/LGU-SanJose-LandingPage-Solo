import axios from 'axios'

// Determine the API base URL dynamically based on the frontend's hostname
const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  return `${protocol}//${hostname}:3000/api`;
};

export const axiosInstance = axios.create({
    baseURL: getApiBaseUrl(),
    withCredentials: true
})

// Add request interceptor to debug cookie sending
axiosInstance.interceptors.request.use(
  (config) => {
    // Log the request being made
    console.log(`[Axios] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`, {
      withCredentials: config.withCredentials,
      cookies: document.cookie.split(';').map(c => c.trim().split('=')[0])
    });
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle 401 errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('[Axios] Received 401 - Token may be invalid or expired');
      // You can dispatch a global action here if using Redux/Context
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;