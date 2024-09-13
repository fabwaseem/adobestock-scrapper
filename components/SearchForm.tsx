"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { SearchParams, SearchResponse, SearchResult } from "../types";
import SuggestedSearches from "./SuggestedSearches";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";

export default function SearchForm() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [postfix, setPostfix] = useState("");
  const [pages, setPages] = useState(1);
  const [searchParams, setSearchParams] = useState<SearchParams>({
    query: "",
    page: 1,
    limit: 100,
    contentType: {
      photo: true,
      illustration: true,
      vector: false,
      video: false,
      template: false,
      "3d": false,
      audio: false,
    },
    safeSearch: true,
  });

  const handleSubmit = async () => {
    if (!searchParams.query) {
      alert("Please enter a search query");
      return;
    }

    setIsLoading(true);
    setResults([]);

    try {
      const stats = await fetchStats(searchParams);
      setTotalItems(stats.totalItems);
      setTotalPages(stats.totalPages);

      const promises = Array.from({ length: pages }).map(async (_, index) => {
        const newSearchParams = { ...searchParams, page: index + 1 };
        const results = await fetchResults(newSearchParams);
        return results;
      });

      const allResults = await Promise.all(promises);
      setResults(allResults.flat());
      alert("Search completed");
    } catch (error) {
      console.error("Error in handleSubmit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchResults = async (searchParams: SearchParams) => {
    let results: SearchResult[] = [];

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(searchParams),
      });
      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }
      const data: SearchResponse = await response.json();
      results = Object.values(data.items).map((item) => ({
        id: item.id32,
        title: item.title,
        thumbnailUrl: item.thumbnail_url,
      }));
    } catch (error) {
      console.error("Error fetching results:", error);
    }

    return results;
  };
  const fetchStats = async (searchParams: SearchParams) => {
    let totalItems = 0;
    let totalPages = 0;

    const response = await fetch("/api/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(searchParams),
    });
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data: SearchResponse = await response.json();

    totalItems = data.total;
    totalPages = data.num_pages;

    return { totalItems, totalPages };
  };

  const handleDownload = () => {
    let titles = results.map((result) => result.title.trim()).filter(Boolean);
    if (postfix) {
      titles = titles.map((title) => `${title} ${postfix}`);
    }
    const uniqueTitles = Array.from(new Set(titles));
    const blob = new Blob([uniqueTitles.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `titles-${searchParams.query}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="flex gap-2 w-full"
        >
          <Input
            type="text"
            placeholder="Search query"
            value={searchParams.query}
            onChange={(e) =>
              setSearchParams({ ...searchParams, query: e.target.value })
            }
          />
          <Input
            type="number"
            placeholder="Pages"
            value={pages}
            onChange={(e) => setPages(parseInt(e.target.value))}
          />
          <Button>Start</Button>
        </form>

        <div className="flex flex-wrap gap-4">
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
      </div>
      <SuggestedSearches
        query={searchParams.query}
        onSuggestionClick={(suggestion) => {
          setSearchParams({ ...searchParams, query: suggestion });
          handleSubmit();
        }}
      />

      {isLoading && <p>Loading...</p>}

      {results.length > 0 && !isLoading && (
        <div className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Search Results</h2>
            <div className="flex items-center space-x-2">
              <Input
                type="text"
                placeholder="Enter suffix"
                value={postfix}
                onChange={(e) => setPostfix(e.target.value)}
                className="w-40"
              />
              <Button onClick={handleDownload}>Download Titles</Button>
            </div>
          </div>
          <ScrollArea viewportClassname="max-h-[67vh] px-5">
            <div className="mb-2 flex justify-between items-center">
              <p>
                Fetched {results.length} of {totalItems} results on {totalPages}{" "}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {results.map((result) => (
                <div key={result.id} className="border rounded-lg p-4">
                  <img
                    src={result.thumbnailUrl}
                    alt={result.title}
                    className="w-full h-40 object-cover mb-2"
                  />
                  <p className="text-sm">{result.title}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </>
  );
}
