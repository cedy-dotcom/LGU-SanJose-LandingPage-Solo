
// Use an environment variable if you want, fallback to localhost
export const getImageUrl = (path) => {
  if (!path) return ""; // handle empty path
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
  return `${baseUrl}${path}`;
};