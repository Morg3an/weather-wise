"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { fetchWeather, type WeatherQuery } from "@/lib/api";

import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchBar } from "@/components/weather/SearchBar";
import { CurrentWeatherCard } from "@/components/weather/CurrentWeatherCard";
import { FiveDayForecast } from "@/components/weather/FiveDayForecast";

import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

type Weather = Awaited<ReturnType<typeof fetchWeather>>;

export default function WeatherPage() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef<AbortController | null>(null);

  const loadWeather = useCallback(
    async (query: WeatherQuery) => {
      latestRequest.current?.abort();
      const request = new AbortController();
      latestRequest.current = request;

      setLoading(true);
      setGeoLoading(false);
      setError(null);

      try {
        const result = await fetchWeather(query, request.signal);
        if (request.signal.aborted) return;
        setWeather(result);
      } catch (e) {
        if (request.signal.aborted) return;
        const message = e instanceof Error ? e.message : "Unknown error";
        setError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
      }
      setLoading(false);
    },
    []
  );

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation Error",
        description: "Geolocation isn’t supported by your browser.",
        variant: "destructive",
      });
      return;
    }
    setGeoLoading(true);
    // A search made while the browser finds the location is newer, so it wins.
    const requestAtClick = latestRequest.current;
    const isOutdated = () => latestRequest.current !== requestAtClick;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (isOutdated()) return;
        loadWeather({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        if (isOutdated()) return;
        toast({
          title: "Geolocation Error",
          description: "Unable to retrieve location. Please search manually.",
          variant: "destructive",
        });
        setGeoLoading(false);
      },
      { timeout: 10000 }
    );
  };

  useEffect(() => {
    loadWeather("London");
  }, [loadWeather]);

  // The API's free host sleeps when quiet, so say why a long wait is normal.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-background to-blue-100 dark:from-slate-900 dark:to-slate-800">
      <header className="w-full max-w-3xl mb-8 text-center relative">
        <ThemeToggle />
        <h1 className="text-5xl font-bold text-primary mb-2">WeatherWise</h1>
        <p className="text-lg text-muted-foreground">
          Your intelligent weather companion
        </p>
      </header>

      <main className="w-full max-w-3xl flex flex-col items-center space-y-8">
        <SearchBar
          onSearch={loadWeather}
          onGeolocate={handleGeolocate}
          geolocationLoading={geoLoading}
        />

        {/* Always on the page, so screen readers announce each change. Errors are announced by the toast. */}
        <div
          role="status"
          className={
            loading
              ? "flex flex-col items-center space-y-2 text-muted-foreground"
              : "sr-only"
          }
        >
          {loading && (
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          )}
          <p>
            {loading
              ? slow
                ? "Waking up the weather service. This can take a minute."
                : "Fetching weather data…"
              : weather &&
                !error &&
                `Showing weather for ${weather.current.city ?? "your current location"}`}
          </p>
        </div>

        {error && !loading && (
          <div className="text-destructive dark:text-red-400 text-center p-4 border border-destructive rounded-md bg-destructive/10">
            <p>Error: {error}</p>
          </div>
        )}

        {!loading && !error && weather && (
          <>
            <CurrentWeatherCard data={weather.current} />
            <FiveDayForecast data={weather.forecast} />
          </>
        )}
      </main>

      <footer className="mt-12 text-center text-sm text-muted-foreground">
        <p>&copy; WeatherWise. Made by Keath Morgan.</p>
      </footer>
    </div>
  );
}
