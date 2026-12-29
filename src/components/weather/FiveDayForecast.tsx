"use client";

import type { ForecastResponse } from "@/lib/types";
import { ForecastItem } from "./ForecastItem";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

interface Props {
  data: ForecastResponse["data"];
}

export const FiveDayForecast: React.FC<Props> = ({ data }) => {
  if (data.slices.length === 0) return null;

  return (
    <Card className="w-full max-w-3xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Forecast</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {data.slices.map((day, i) => (
            <ForecastItem
              key={i}
              data={day}
              timezoneOffset={data.timezoneOffset}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
