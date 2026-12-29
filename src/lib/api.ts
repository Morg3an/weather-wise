import type { CurrentResponse, ForecastResponse } from "@/lib/types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// The API's free host sleeps when quiet and can take about a minute to wake.
const TIMEOUT_MS = 90_000;

const UNAVAILABLE =
  "The weather service is unavailable right now. Please try again later.";

const MESSAGES: Record<number, string> = {
  404: "City not found. Check the spelling and try again.",
  422: "That doesn't look like a city name. Please try another.",
  429: "Too many requests. Please wait a while and try again.",
};

export type WeatherQuery = string | { lat: number; lon: number };

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  let status = 0;
  try {
    const res = await fetch(`${API_URL}/api/weather/${path}`, { signal });
    status = res.status;
    if (res.ok) return await res.json();
  } catch {
    // Offline, blocked or not JSON: falls through to the message below.
  }
  throw new Error(MESSAGES[status] ?? UNAVAILABLE);
}

/** Loads both weather endpoints. Errors carry a message that is safe to show. */
export async function fetchWeather(query: WeatherQuery, signal: AbortSignal) {
  const params = new URLSearchParams(
    typeof query === "string"
      ? { city: query }
      : // About 1 km, like the API, so an exact location never reaches a server log.
        { lat: query.lat.toFixed(2), lon: query.lon.toFixed(2) }
  );

  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(UNAVAILABLE)), TIMEOUT_MS)
  );
  // One after the other, so the forecast reuses the weather the API just saved.
  const load = async () => {
    const current = await get<CurrentResponse>(`current?${params}`, signal);
    const forecast = await get<ForecastResponse>(`forecast?${params}`, signal);
    return { current: current.data, forecast: forecast.data };
  };

  return Promise.race([load(), timeout]);
}
