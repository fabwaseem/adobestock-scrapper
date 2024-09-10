"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SetStateAction, useEffect, useRef } from "react";
import { SearchParams } from "../types";

export default function SearchForm({
  searchParams,
  setSearchParams,
  query,
  setQuery,
}: {
  searchParams: SearchParams;
  setSearchParams: (value: SetStateAction<SearchParams>) => void;
  query: string;
  setQuery: (value: SetStateAction<string>) => void;
}) {
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      setSearchParams({ ...searchParams, query });
    }, 500);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query]);

  return (
    <div className="space-y-4">
      <Input
        type="text"
        placeholder="Search query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-4">
        {Object.entries(searchParams.contentType).map(([key, value]) => (
          <div key={key} className="flex items-center space-x-2">
            <Checkbox
              id={key}
              checked={value}
              onCheckedChange={(checked) =>
                setSearchParams({
                  ...searchParams,
                  contentType: {
                    ...searchParams.contentType,
                    [key]: checked as boolean,
                  },
                })
              }
            />
            <label htmlFor={key} className="capitalize">
              {key}
            </label>
          </div>
        ))}
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="safeSearch"
          checked={searchParams.safeSearch}
          onCheckedChange={(checked) =>
            setSearchParams({ ...searchParams, safeSearch: !!checked })
          }
        />
        <label htmlFor="safeSearch">Safe Search</label>
      </div>
    </div>
  );
}
