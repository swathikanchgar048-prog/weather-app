/**
 * Weatherstack API - https://weatherstack.com/documentation
 * Free plan: current weather (includes air quality in response).
 * Forecast & historical are on paid plans.
 */
const API_KEY = import.meta.env.VITE_WEATHERSTACK_API_KEY;
const BASE = 'https://api.weatherstack.com';

export async function getCurrentWeather(query, units = 'm') {
  const url = `${BASE}/current?access_key=${encodeURIComponent(API_KEY)}&query=${encodeURIComponent(query)}&units=${units}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.info || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  if (data.success === false && data.error) {
    throw new Error(data.error.info || data.error.type || 'API error');
  }
  return data;
}

/** US-EPA AQI labels (1–6) from Weatherstack */
export const EPA_AQI_LABELS = {
  1: { label: 'Good', color: '#00e400' },
  2: { label: 'Moderate', color: '#ffff00' },
  3: { label: 'Unhealthy for sensitive', color: '#ff7e00' },
  4: { label: 'Unhealthy', color: '#ff0000' },
  5: { label: 'Very Unhealthy', color: '#99004c' },
  6: { label: 'Hazardous', color: '#7e0023' },
};
