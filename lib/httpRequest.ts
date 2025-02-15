import axios from "axios";
import { backendConfig } from "@/config/config";

const httpRequest = axios.create({
  baseURL: backendConfig.backendUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const get = async (path: string, config = {}) => {
  console.log("path", backendConfig.backendUrl);
  const response = await httpRequest.get(path, config);
  return response.data;
};

export const post = async (path: string, data: any, config = {}) => {
  const response = await httpRequest.post(path, data, config);
  return response.data;
};

export const put = async (path: string, data: any, config = {}) => {
  const response = await httpRequest.put(path, data, config);
  return response.data;
};

export default httpRequest;
