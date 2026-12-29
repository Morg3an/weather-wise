"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  CurrentWeather,
  WeatherSlice,
  LaravelCurrentResponse,
  LaravelForecastResponse,
} from "@/lib/types";

import { SearchBar } from "@/components/weather/SearchBar";
import { CurrentWeatherCard } from "@/components/weather/CurrentWeatherCard";
import { FiveDayForecast } from "@/components/weather/FiveDayForecast";

import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export default function WeatherPage() {
  const [currentRaw, setCurrentRaw] = useState<CurrentWeather | null>(null);
  const [forecastRaw, setForecastRaw] = useState<WeatherSlice[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const fetchWeatherData = useCallback(
    async (query: string | { lat: number; lon: number }) => {
      setLoading(true);
      setError(null);

      try {
        const qs =
          typeof query === "string"
            ? `city=${encodeURIComponent(query)}`
            : `lat=${query.lat}&lon=${query.lon}`;

        const [currRes, fcRes] = await Promise.all([
          fetch(`${BACKEND_BASE_URL}/api/weather/current?${qs}`),
          fetch(`${BACKEND_BASE_URL}/api/weather/forecast?${qs}`),
        ]);

        if (!currRes.ok || !fcRes.ok) {
          throw new Error(`Request failed (${currRes.status}/${fcRes.status})`);
        }

        const currJson: LaravelCurrentResponse = await currRes.json();
        const fcJson: LaravelForecastResponse = await fcRes.json();

        const currSlice = currJson.data?.slice ?? null;

        if (!currSlice || currSlice.timestamp == null) {
          throw new Error("Current weather payload missing timestamp.");
        }

        setCurrentRaw(currSlice);
        setForecastRaw(fcJson.data.slices);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        toast({ title: "Error", description: msg, variant: "destructive" });
        setCurrentRaw(null);
        setForecastRaw(null);
      } finally {
        setLoading(false);
        setGeoLoading(false);
      }
    },
    [toast]
  );


  const handleSearch = (location: string) => fetchWeatherData(location);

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
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        fetchWeatherData({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }),
      () => {
        toast({
          title: "Geolocation Error",
          description: "Unable to retrieve location. Please search manually.",
          variant: "destructive",
        });
        setGeoLoading(false);
      }
    );
  };

  useEffect(() => {
    fetchWeatherData("London");
  }, [fetchWeatherData]);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-background to-blue-100 dark:from-slate-900 dark:to-slate-800">
      <header className="w-full max-w-3xl mb-8 text-center">
        <h1 className="text-5xl font-bold text-primary mb-2">WeatherWise</h1>
        <p className="text-lg text-muted-foreground">
          Your intelligent weather companion
        </p>
      </header>

      <main className="w-full max-w-3xl flex flex-col items-center space-y-8">
        <SearchBar
          onSearch={handleSearch}
          onGeolocate={handleGeolocate}
          loading={loading}
          geolocationLoading={geoLoading}
        />

        {loading && (
          <div className="flex flex-col items-center space-y-2 text-muted-foreground">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p>Fetching weather data…</p>
          </div>
        )}

        {error && !loading && (
          <div className="text-destructive text-center p-4 border border-destructive rounded-md bg-destructive/10">
            <p>Error: {error}</p>
            <p>Please try again or check your connection.</p>
          </div>
        )}

        {!loading && !error && currentRaw && forecastRaw && (
          <>
            <CurrentWeatherCard data={currentRaw} />
            <FiveDayForecast data={forecastRaw} />
          </>
        )}
      </main>

      <footer className="mt-12 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} WeatherWise. Made by Keath Morgan.
        </p>
      </footer>
    </div>
  );
}