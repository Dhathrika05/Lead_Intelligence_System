const API_URL = "http://127.0.0.1:8000";

interface CollegeSearchResult {
  id: string;
  name: string;
  state: string;
  district: string;
  type: string | null;
  icp_score: number | null;
  icp_tier: string | null;
  similarity: number;
}

interface SearchResponse {
  query: string;
  count: number;
  results: CollegeSearchResult[];
}

export async function semanticSearch(
  query: string
): Promise<SearchResponse> {
  const response = await fetch(`${API_URL}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      limit: 20,
    }),
  });

  if (!response.ok) {
    throw new Error("Search failed");
  }

  return response.json();
}