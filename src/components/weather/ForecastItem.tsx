"use client";

import type { DailySlice } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/format";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { WeatherIcon } from "./WeatherIcon";
import { ArrowUp, ArrowDown } from "lucide-react";

interface Props {
  data: DailySlice;
  timezoneOffset: number | null;
}

export const ForecastItem: React.FC<Props> = ({ data, timezoneOffset }) => {
  const { timestamp, tempMax, tempMin, icon, summary } = data;

  return (
    <Card className="w-full shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="p-3 text-center">
        <h3 className="text-base font-medium tracking-tight">
          {formatDate(timestamp, timezoneOffset, { weekday: "short" })}
        </h3>
      </CardHeader>

      <CardContent className="flex flex-col items-center space-y-2 p-3 pt-0">
        <WeatherIcon iconCode={icon} className="w-12 h-12 text-primary" />
        <p className="text-sm text-center capitalize text-muted-foreground">
          {summary}
        </p>

        <div className="flex items-center space-x-2 text-sm">
          <div className="flex items-center" title="High">
            <ArrowUp className="h-3 w-3 text-destructive dark:text-red-400" />
            <span className="sr-only">High</span>
            <span>{formatNumber(tempMax, "°")}</span>
          </div>
          <div className="flex items-center" title="Low">
            <ArrowDown className="h-3 w-3 text-blue-500" />
            <span className="sr-only">Low</span>
            <span>{formatNumber(tempMin, "°")}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
