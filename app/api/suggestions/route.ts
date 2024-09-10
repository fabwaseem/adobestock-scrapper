// app/api/suggestions/route.ts

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const suggestionsUrl = "https://stock.adobe.com/QuerySuggestion";
  const filters = {
    "content_type:photo": 1,
    "content_type:illustration": 1,
    "content_type:zip_vector": 1,
    "content_type:video": 1,
    "content_type:template": 1,
    "content_type:3d": 1,
    "content_type:audio": 0,
    include_stock_enterprise: 0,
    is_editorial: 0,
    free_collection: 0,
    "content_type:image": 1,
  };

  try {
    const response = await fetch(suggestionsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filters,
        k: body.query,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch suggestions");
    }

    const suggestions: string[] = await response.json();
    return NextResponse.json(suggestions);
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return NextResponse.json(
      { error: "An error occurred while fetching suggestions" },
      { status: 500 }
    );
  }
}
