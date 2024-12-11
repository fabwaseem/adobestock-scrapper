"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { SearchParams, SearchResponse, SearchResult } from "../types";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Card, CardContent } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { toast } from "sonner";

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
      toast.error("Please enter a search query");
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
        return await fetchResults(newSearchParams);
      });

      const allResults = await Promise.all(promises);
      setResults(allResults.flat());
      toast.success("Search completed successfully");
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      toast.error("Failed to fetch results");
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
    <div className="space-y-6">
      <Card className="bg-card border-border shadow-lg">
        <CardContent className="p-6 ">
          <Tabs defaultValue="search" className="space-y-4">
            <TabsList className="bg-zinc-800/50 border border-zinc-800 p-1">
              <TabsTrigger 
                value="search" 
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white data-[state=inactive]:text-zinc-400 transition-all"
              >
                Search
              </TabsTrigger>
              <TabsTrigger 
                value="options"
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white data-[state=inactive]:text-zinc-400 transition-all"
              >
                Options
              </TabsTrigger>
            </TabsList>

            <TabsContent value="search" className="space-y-4">
              <div className="flex gap-3">
                <Input
                  placeholder="Enter search query..."
                  value={searchParams.query}
                  onChange={(e) =>
                    setSearchParams({ ...searchParams, query: e.target.value })
                  }
                  className="flex-1 bg-background border-input"
                />
                <Input
                  type="number"
                  placeholder="Pages"
                  value={pages}
                  onChange={(e) => setPages(parseInt(e.target.value))}
                  className="w-24 bg-background border-input"
                />
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  variant="default"
                >
                  {isLoading ? "Searching..." : "Search"}
                </Button>
              </div>

              {isLoading && <Progress value={30} className="w-full" />}
            </TabsContent>

            <TabsContent value="options">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Object.entries(searchParams.contentType).map(
                  ([key, value]) => (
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
                      <label htmlFor={key} className="capitalize text-sm">
                        {key}
                      </label>
                    </div>
                  )
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {results.length > 0 && !isLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-semibold">Search Results</h2>
                <p className="text-sm text-muted-foreground">
                  Found {totalItems} results across {totalPages} pages
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Add suffix..."
                  value={postfix}
                  onChange={(e) => setPostfix(e.target.value)}
                  className="w-40"
                />
                <Button onClick={handleDownload} variant="outline">
                  Download Titles
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[600px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {results.map((result) => (
                  <Card key={result.id} className="overflow-hidden">
                    <img
                      src={result.thumbnailUrl}
                      alt={result.title}
                      className="w-full h-40 object-cover"
                    />
                    <CardContent className="p-3">
                      <p className="text-sm line-clamp-2">{result.title}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
