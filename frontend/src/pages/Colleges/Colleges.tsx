import { useEffect, useState } from "react";
import { getColleges } from "../../services/collegeService";

interface College {
  id: string;
  name: string;
  state: string;
  district: string;
  type: string;
  student_count: number | null;
  icp_score: number | null;
  icp_tier: string | null;
}

export default function Colleges() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadColleges() {
      try {
        const data = await getColleges();
        setColleges(data.records);
        setTotal(data.total);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load colleges"
        );
      } finally {
        setLoading(false);
      }
    }

    loadColleges();
  }, []);

  if (loading) {
    return <p>Loading colleges...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Colleges</h1>
        <p className="mt-1 text-gray-600">
          {total} imported records
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full">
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
            {colleges.map((college) => (
              <tr key={college.id} className="border-t">
                <td className="px-4 py-3 font-medium">
                  {college.name}
                </td>

                <td className="px-4 py-3">
                  {college.district}, {college.state}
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}