/** Shapes returned by weather-wise-api. It sends null for anything the provider left out. */

export interface WeatherSlice {
  /** Unix time in seconds */
  timestamp: number | null;
  temp: number | null;
  feelsLike: number | null;
  humidity: number | null;
  pressure: number | null;
  /** km/h */
  windSpeed: number | null;
  windDeg: number | null;
  summary: string | null;
  icon: string | null;
}

export interface DailySlice extends WeatherSlice {
  tempMin: number | null;
  tempMax: number | null;
}

interface Place {
  city: string | null;
  /** Seconds from UTC */
  timezoneOffset: number | null;
}

/** GET /api/weather/current */
export interface CurrentResponse {
  data: Place & { slice: WeatherSlice };
}

/** GET /api/weather/forecast */
export interface ForecastResponse {
  data: Place & { slices: DailySlice[] };
}
