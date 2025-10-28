// src/config/apiClient.ts
import axios from "axios";
const API_BASE_URL = "https://skillswap.company";
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiClient;