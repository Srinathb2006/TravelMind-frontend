import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json'
  }
});

export async function predictTrip(data) {
  try {
    const response = await apiClient.post('/predict/all', data);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unable to predict trip details.';

    throw new Error(message);
  }
}

export async function fetchDestinationWeather(destination) {
  try {
    const response = await apiClient.get(`/weather/${encodeURIComponent(destination)}`);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unable to fetch destination weather.';

    throw new Error(message);
  }
}
