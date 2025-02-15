import { backendConfig } from "@/config/config";
import { useState, useEffect, useCallback } from "react";


export const fetchAPI = async (url: string, options?: RequestInit) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};

export const useFetch = <T>(url: string, initialOptions?: RequestInit) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (newOptions?: RequestInit) => {
    setLoading(true);
    setError(null);

    try {
      const finalOptions = newOptions || initialOptions;
      const result = await fetchAPI(`${backendConfig.backendUrl}${url}`, finalOptions);
      setData(result.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url, initialOptions]);

  return { data, loading, error, fetchData };
};
