"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchResult, SearchParams, SearchResponse } from "../types";

interface SearchResultsProps {
  searchParams: SearchParams;
}

export default function SearchResults({ searchParams }: SearchResultsProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postfix, setPostfix] = useState("");

  const fetchResults = async (searchParams: SearchParams) => {
    setIsLoading(true);
    setError(null);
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
      // setResults(
      //   Object.values(data.items).map((item) => ({
      //     id: item.id32,
      //     title: item.title,
      //     thumbnailUrl: item.thumbnail_url,
      //   }))
      // );
      setResults((prev) => [
        ...prev,
        ...Object.values(data.items).map((item) => ({
          id: item.id32,
          title: item.title,
          thumbnailUrl: item.thumbnail_url,
        })),
      ]);
      setTotalItems(data.total);
      setTotalPages(data.num_pages);
      setCurrentPage(searchParams.page);
      // auto fetch next page if current page is less than total pages
      if (searchParams.page < data.num_pages) {
        const newSearchParams = {
          ...searchParams,
          page: searchParams.page + 1,
        };
        fetchResults(newSearchParams);
      }
    } catch (error) {
      setError("An error occurred while fetching results");
      console.error("Error fetching results:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams && searchParams.query) {
      fetchResults(searchParams);
    }
  }, [searchParams]);

  const handleDownload = () => {
    const titles = results
      .map((result) => `${result.title} ${postfix}`)
      .join("\n");
    const blob = new Blob([titles], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `titles-${searchParams.query}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <div className="mt-8">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  if (results.length === 0) {
    return <div>No results found</div>;
  }

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Search Results</h2>
        <div className="flex items-center space-x-2">
          <Input
            type="text"
            placeholder="Enter postfix"
            value={postfix}
            onChange={(e) => setPostfix(e.target.value)}
            className="w-40"
          />
          <Button onClick={handleDownload}>Download Titles</Button>
        </div>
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
      <div className="mt-4 flex justify-between items-center">
        <p>
          Showing {(currentPage - 1) * 100 + 1} -{" "}
          {Math.min(currentPage * 100, totalItems)} of {totalItems} results
        </p>
        <div className="space-x-2">
          <Button
            disabled={currentPage === 1}
            onClick={() => {
              const newSearchParams = {
                ...searchParams,
                page: currentPage - 1,
              };
              setCurrentPage(currentPage - 1);
              fetchResults(newSearchParams);
            }}
          >
            Previous
          </Button>
          <Button
            disabled={currentPage === totalPages}
            onClick={() => {
              const newSearchParams = {
                ...searchParams,
                page: currentPage + 1,
              };
              setCurrentPage(currentPage + 1);
              fetchResults(newSearchParams);
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
