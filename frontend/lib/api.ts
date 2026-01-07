import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost";

export const userAPI = axios.create({
  baseURL: `${API_BASE_URL}:3001/api`,
});

export const routeAPI = axios.create({
  baseURL: `${API_BASE_URL}:3002/api`,
});

export const bookingAPI = axios.create({
  baseURL: `${API_BASE_URL}:3003/api`,
});

// Flag to prevent multiple redirects
let isRedirecting = false;

// Add token to requests
[userAPI, routeAPI, bookingAPI].forEach((api) => {
  api.interceptors.request.use(
    (config) => {
      // Only access localStorage in browser environment
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log(
            `[API] Request to ${config.url} with token: ${token.substring(
              0,
              20
            )}...`
          );
        } else {
          console.warn(`[API] Request to ${config.url} WITHOUT token`);
        }
      }
      return config;
    },
    (error) => {
      console.error("[API] Request error:", error);
      return Promise.reject(error);
    }
  );

  // Add response interceptor to handle 401 errors
  api.interceptors.response.use(
    (response) => {
      console.log(
        `[API] Response from ${response.config.url}:`,
        response.status
      );
      return response;
    },
    (error) => {
      console.error(
        "[API] Response error:",
        error.response?.status,
        error.response?.data
      );

      // Only handle 401 for protected endpoints (not login/register)
      if (error.response?.status === 401 && typeof window !== "undefined") {
        const url = error.config?.url || "";
        const isAuthEndpoint =
          url.includes("/login") || url.includes("/register");

        if (!isAuthEndpoint && !isRedirecting) {
          console.error("[API] 401 Unauthorized - Token invalid or expired");
          isRedirecting = true;

          // Clear localStorage
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          // Show message and redirect
          setTimeout(() => {
            alert("Sesi Anda telah berakhir. Silakan login kembali.");
            window.location.href = "/login";
            isRedirecting = false;
          }, 100);
        }
      }
      return Promise.reject(error);
    }
  );
});

export default { userAPI, routeAPI, bookingAPI };
