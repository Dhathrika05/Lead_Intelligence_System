import { useState } from "react";
import { semanticSearch } from "../../services/searchService";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  async function handleSearch() {
    const data = await semanticSearch(query);
    setResults(data.results);
  }

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold">
        Semantic Search
      </h1>

      <div className="flex gap-4">

        <input
          className="border rounded-lg p-3 flex-1"
          placeholder="Search colleges..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-5 rounded-lg"
        >
          Search
        </button>

      </div>

      <div className="space-y-4">

        {results.map((college: any) => (

          <div
            key={college.id}
            className="bg-white rounded-lg shadow border p-5"
          >

            <h2 className="font-bold text-xl">
              {college.name}
            </h2>

            <p>
              {college.district}, {college.state}
            </p>

            <p>
              {college.type}
            </p>

            <p>
              ICP Score : {college.icp_score}
            </p>

            <p>
              Similarity :
              {(college.similarity * 100).toFixed(2)}%
            </p>

          </div>

        ))}

      </div>

    </div>
  );
}