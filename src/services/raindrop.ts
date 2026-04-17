import axios, { AxiosError } from "axios";
import { API_BASE_URL } from "../constants.js";

const getToken = () => {
  const token = process.env.RAINDROP_TOKEN;
  if (!token) {
    throw new Error("RAINDROP_TOKEN environment variable is not set");
  }
  return token;
};

export async function makeRaindropRequest<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  data?: any,
  params?: any
): Promise<T> {
  const token = getToken();
  try {
    const response = await axios({
      method,
      url: `${API_BASE_URL}/${endpoint}`,
      data,
      params,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export function handleApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          return "Error: Unauthorized. Please check if your RAINDROP_TOKEN is valid.";
        case 404:
          return "Error: Resource not found.";
        case 429:
          return "Error: Rate limit exceeded. Please wait before making more requests.";
        default:
          return `Error: API request failed with status ${error.response.status} - ${error.response.data?.errorMessage || error.message}`;
      }
    } else if (error.code === "ECONNABORTED") {
      return "Error: Request timed out. Please try again.";
    }
  }
  return `Error: Unexpected error occurred: ${error instanceof Error ? error.message : String(error)}`;
}
