/* ------------------------------------------------------------------
 *  Shared, app‑wide TypeScript interfaces
 * ------------------------------------------------------------------ */

/* ────────────────────────────────────────────────────────────────
 * Current weather slice (used by CurrentWeatherCard, etc.)
 * ──────────────────────────────────────────────────────────────── */

export interface CurrentWeather {
  /** Unix timestamp (seconds) */
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure?: number;
  windSpeed?: number;
  windDeg?: number;
  summary: string;
  icon: string;
  [key: string]: unknown; // allow extra props
}

/* ────────────────────────────────────────────────────────────────
 * Hourly or daily forecast slice (from /weather/forecast)
 * ──────────────────────────────────────────────────────────────── */

export interface WeatherSlice {
  city: string;
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  summary: string;
  icon: string;
  timezone: number;
  [key: string]: unknown;
}

/* ────────────────────────────────────────────────────────────────
 * Laravel API responses
 * ──────────────────────────────────────────────────────────────── */

/** /api/weather/current */
export interface LaravelCurrentResponse {
  data: {
    city: string | null;
    slice: CurrentWeather;
  };
}

/** /api/weather/forecast */
export interface LaravelForecastResponse {
  data: {
    city: string | null;
    slices: WeatherSlice[];
  };
}
