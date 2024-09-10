// app/page.tsx

"use client";

import SearchForm from "@/components/SearchForm";
import SearchResults from "@/components/SearchResults";
import SuggestedSearches from "@/components/SuggestedSearches";
import { SearchParams } from "@/types";
import { useState } from "react";

export default function Home() {
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useState<SearchParams>({
    query: "",
    page: 1,
    limit: 100,
    contentType: {
      photo: true,
      illustration: true,
      vector: true,
      video: true,
      template: true,
      "3d": true,
      audio: false,
    },
    safeSearch: true,
  });

  const handleSuggestionClick = (suggestion: string) => {
    setSearchParams({ ...searchParams, query: suggestion });
    setQuery(suggestion);
  };

  return (
    <main className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Adobe Stock Title Scraper</h1>
      <SearchForm
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        query={query}
        setQuery={setQuery}
      />
      {searchParams && searchParams.query && (
        <>
          <SuggestedSearches
            query={searchParams.query}
            onSuggestionClick={handleSuggestionClick}
          />
          <SearchResults searchParams={searchParams} />
        </>
      )}
    </main>
  );
}
