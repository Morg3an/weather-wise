"use client";

import type { FormEvent } from 'react';
import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, LocateFixed } from "lucide-react";

interface SearchBarProps {
  onSearch: (location: string) => void;
  onGeolocate: () => void;
  geolocationLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onGeolocate, geolocationLoading }) => {
  const [locationInput, setLocationInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      onSearch(locationInput.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl items-center space-x-2 mb-8">
      <Input
        type="text"
        placeholder="Enter city name"
        value={locationInput}
        onChange={(e) => setLocationInput(e.target.value)}
        className="flex-grow text-base"
        aria-label="Search location"
      />
      <Button type="submit" disabled={!locationInput.trim()} aria-label="Search">
        <Search className="h-5 w-5" />
      </Button>
      {/* aria-disabled, not disabled, so the button keeps keyboard focus while it waits */}
      <Button
        type="button"
        variant="outline"
        onClick={() => !geolocationLoading && onGeolocate()}
        aria-disabled={geolocationLoading}
        className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
        aria-label="Use current location"
      >
        <LocateFixed className="h-5 w-5" />
      </Button>
    </form>
  );
};
