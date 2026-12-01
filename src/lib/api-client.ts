import axios from "axios";
import { attachErrorInterceptor } from "./api-error";

export const apiClient = axios.create({
  baseURL: "/api/proxy",
  withCredentials: true,
});

attachErrorInterceptor(apiClient);
