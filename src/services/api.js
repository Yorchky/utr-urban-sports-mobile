import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN;

export async function apiFetch(endpoint, options = {}) {
  const jwt = await AsyncStorage.getItem("token");

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-api-token": APP_TOKEN,
        ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) {
        await AsyncStorage.multiRemove(["token", "user"]);
      }
      const error = new Error(data?.message || `Error HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.status) throw error;
    throw new Error("No se pudo conectar con el servidor. Revisa tu conexión.");
  }
}

export function getArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.loans)) return data.loans;
  return [];
}
