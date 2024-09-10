// app/components/SuggestedSearches.tsx

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface SuggestedSearchesProps {
  query: string;
  onSuggestionClick: (suggestion: string) => void;
}

export default function SuggestedSearches({
  query,
  onSuggestionClick,
}: SuggestedSearchesProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length > 2) {
        try {
          const response = await fetch("/api/suggestions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query }),
          });
          if (response.ok) {
            const data = await response.json();
            setSuggestions(data);
          }
        } catch (error) {
          console.error("Error fetching suggestions:", error);
        }
      } else {
        setSuggestions([]);
      }
    };

    fetchSuggestions();
  }, [query]);

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="my-4">
      <h3 className="text-lg font-semibold mb-2">Suggested Searches:</h3>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, index) => (
          <Button
            key={index}
            variant="outline"
            onClick={() => onSuggestionClick(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
