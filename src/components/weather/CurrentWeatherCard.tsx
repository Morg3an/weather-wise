"use client";

import type { CurrentResponse } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/format";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { WeatherIcon } from "./WeatherIcon";
import { Thermometer, Droplets, Wind, CalendarDays } from "lucide-react";

interface Props {
  data: CurrentResponse["data"];
}

export const CurrentWeatherCard: React.FC<Props> = ({ data }) => {
  const { temp, feelsLike, humidity, windSpeed, summary, icon, timestamp } =
    data.slice;

  return (
    <Card className="w-full max-w-md shadow-lg bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-3xl font-bold break-words">
          {data.city ?? "Current location"}
        </CardTitle>
        <CardDescription className="text-sm flex items-center">
          <CalendarDays className="mr-2 h-4 w-4" />
          {formatDate(timestamp, data.timezoneOffset, {
            weekday: "long",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-center space-y-6 p-6">
        <div className="flex items-center space-x-4">
          <WeatherIcon
            iconCode={icon}
            className="w-24 h-24 text-primary"
          />
          <div>
            <p className="text-7xl font-bold">{formatNumber(temp, "°C")}</p>
            <p className="text-xl text-muted-foreground capitalize">
              {summary}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-center">
          <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
            <Thermometer className="h-6 w-6 mb-1 text-primary" />
            <p className="text-sm font-medium">Feels&nbsp;Like</p>
            <p className="text-lg">{formatNumber(feelsLike, "°C")}</p>
          </div>

          <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
            <Droplets className="h-6 w-6 mb-1 text-primary" />
            <p className="text-sm font-medium">Humidity</p>
            <p className="text-lg">{formatNumber(humidity, "%")}</p>
          </div>

          {windSpeed !== null && (
            <div className="flex flex-col items-center p-3 bg-muted/50 rounded-lg">
              <Wind className="h-6 w-6 mb-1 text-primary" />
              <p className="text-sm font-medium">Wind</p>
              <p className="text-lg">{windSpeed.toFixed(1)}&nbsp;km/h</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
