import { useEffect, useState } from "react";
import {
  getColleges,
  type College,
} from "../../services/collegeService";

export default function Colleges() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadColleges() {
    setLoading(true);
    setError("");

    try {
      const data = await getColleges(
        page,
        20,
        appliedSearch
      );

      setColleges(data.records);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load colleges"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadColleges();
  }, [page, appliedSearch]);

  function handleSearch() {
    setPage(1);
    setAppliedSearch(search);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Colleges</h1>
        <p className="text-gray-600">
          {total} imported college records
        </p>
      </div>

      <div className="flex gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
          placeholder="Search name, state or district"
          className="flex-1 rounded-lg border px-4 py-3"
        />

        <button
          onClick={handleSearch}
          className="rounded-lg bg-blue-600 px-6 text-white"
        >
          Search
        </button>
      </div>

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Students</th>
              <th className="px-4 py-3 text-left">ICP Score</th>
              <th className="px-4 py-3 text-left">Tier</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center"
                >
                  Loading colleges...
                </td>
              </tr>
            ) : colleges.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center"
                >
                  No colleges found.
                </td>
              </tr>
            ) : (
              colleges.map((college) => (
                <tr
                  key={college.id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {college.name}
                  </td>

                  <td className="px-4 py-3">
                    {[college.district, college.state]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </td>

                  <td className="px-4 py-3">
                    {college.type || "-"}
                  </td>

                  <td className="px-4 py-3">
                    {college.student_count ?? "-"}
                  </td>

                  <td className="px-4 py-3">
                    {college.icp_score ?? "-"}
                  </td>

                  <td className="px-4 py-3">
                    {college.icp_tier || "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button
          disabled={page === 1}
          onClick={() => setPage((value) => value - 1)}
          className="rounded-lg border px-4 py-2 disabled:opacity-40"
        >
          Previous
        </button>

        <p>
          Page {page} of {totalPages || 1}
        </p>

        <button
          disabled={page >= totalPages}
          onClick={() => setPage((value) => value + 1)}
          className="rounded-lg border px-4 py-2 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}