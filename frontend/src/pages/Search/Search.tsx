import { useState } from "react";
import { semanticSearch } from "../../services/searchService";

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

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CollegeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!query.trim()) return;

    setLoading(true);
    setError("");

    try {
      const data: SearchResponse = await semanticSearch(query);
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Semantic Search</h1>

      <div className="flex gap-4">
        <input
          className="flex-1 rounded-lg border p-3"
          placeholder="Search colleges..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
        />

        <button
          onClick={handleSearch}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <p className="text-sm text-gray-600">
        {results.length} results
      </p>

      <div className="space-y-4">
        {results.map((college) => (
          <div
            key={college.id}
            className="rounded-lg border bg-white p-5 shadow"
          >
            <h2 className="text-xl font-bold">{college.name}</h2>

            <p>
              {college.district}, {college.state}
            </p>

            <p>{college.type || "Type not available"}</p>

            <p>ICP Score: {college.icp_score ?? "Not available"}</p>

            <p>
              Similarity: {(college.similarity * 100).toFixed(2)}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}