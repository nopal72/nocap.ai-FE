import axios from "axios";
import { env } from "@/config/env";
import { attachErrorInterceptor } from "./api-error";
import { getAuthToken } from "./auth-token";

export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_BASE_URL || undefined,
  withCredentials: true,
});

// Interceptor untuk menambahkan token Authorization ke setiap permintaan secara otomatis
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

attachErrorInterceptor(apiClient);
