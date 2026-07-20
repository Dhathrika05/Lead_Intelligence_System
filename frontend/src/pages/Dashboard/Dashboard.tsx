import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Filter,
  GraduationCap,
  Mail,
  MapPinned,
  RotateCcw,
} from "lucide-react";

import {
  getDashboardStats,
  type DashboardFilters,
  type DashboardResponse,
} from "../../services/dashboardService";

const emptyFilters: DashboardFilters = {
  state: "",
  district: "",
  institution_type: "",
  tier: "",
  has_email: false,
};

export default function Dashboard() {
  const [data, setData] =
    useState<DashboardResponse | null>(null);

  const [filters, setFilters] =
    useState<DashboardFilters>(emptyFilters);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      async function loadDashboard() {
        setLoading(true);
        setError("");

        try {
          const response =
            await getDashboardStats(filters);

          setData(response);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard"
          );
        } finally {
          setLoading(false);
        }
      }

      loadDashboard();
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [filters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  function updateFilter(
    key: keyof DashboardFilters,
    value: string | boolean
  ) {
    setFilters((current) => {
      const updated: DashboardFilters = {
        ...current,
        [key]: value,
      };

      if (key === "state") {
        updated.district = "";
      }

      return updated;
    });
  }

  function resetFilters() {
    setFilters(emptyFilters);
    setCurrentPage(1);
  }

  const districts = useMemo(() => {
    if (!data || !filters.state) {
      return [];
    }

    return (
      data.filter_options.districts_by_state[
        filters.state
      ] || []
    );
  }, [data, filters.state]);

  const totalPages = useMemo(() => {
    if (!data) {
      return 1;
    }

    return Math.max(
      1,
      Math.ceil(data.colleges.length / rowsPerPage)
    );
  }, [data, rowsPerPage]);

  const startIndex =
    (currentPage - 1) * rowsPerPage;

  const visibleColleges = useMemo(() => {
    if (!data) {
      return [];
    }

    return data.colleges.slice(
      startIndex,
      startIndex + rowsPerPage
    );
  }, [data, startIndex, rowsPerPage]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border bg-white p-8">
        Loading dashboard...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-600">
        {error}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const cards = [
    {
      title: "Total Colleges",
      value: data.summary.total_colleges,
      subtitle: "Matching institutions",
      icon: Building2,
    },
    {
      title: "With Email",
      value: data.summary.with_email,
      subtitle: "Reachable institutions",
      icon: Mail,
    },
    {
      title: "Average Students",
      value:
        data.summary.average_students.toLocaleString(),
      subtitle: "Average student count",
      icon: GraduationCap,
    },
    {
      title: "States Covered",
      value: data.summary.states_count,
      subtitle: "Geographic coverage",
      icon: MapPinned,
    },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and filter college lead data.
          </p>
        </div>

        <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          Database synced ({data.database_count} leads)
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-blue-50 p-3">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {card.title}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-blue-600" />

            <h2 className="text-lg font-semibold text-slate-900">
              Dynamic Filters
            </h2>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-400">
              State
            </label>

            <select
              value={filters.state}
              onChange={(event) =>
                updateFilter(
                  "state",
                  event.target.value
                )
              }
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="">All States</option>

              {data.filter_options.states.map(
                (state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-400">
              District
            </label>

            <select
              value={filters.district}
              disabled={!filters.state}
              onChange={(event) =>
                updateFilter(
                  "district",
                  event.target.value
                )
              }
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">
                {filters.state
                  ? "All Districts"
                  : "Select State First"}
              </option>

              {districts.map((district) => (
                <option
                  key={district}
                  value={district}
                >
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-400">
              Institution Type
            </label>

            <select
              value={filters.institution_type}
              onChange={(event) =>
                updateFilter(
                  "institution_type",
                  event.target.value
                )
              }
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="">All Types</option>

              {data.filter_options.types.map(
                (type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-400">
              ICP Tier
            </label>

            <select
              value={filters.tier}
              onChange={(event) =>
                updateFilter(
                  "tier",
                  event.target.value
                )
              }
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="">All Tiers</option>

              {data.filter_options.tiers.map(
                (tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center">
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.has_email}
              onChange={(event) =>
                updateFilter(
                  "has_email",
                  event.target.checked
                )
              }
              className="h-4 w-4"
            />

            Only show colleges with email address
          </label>

          <p className="text-sm text-slate-500">
            Showing {data.filtered_count} of{" "}
            {data.database_count} colleges
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              College Data
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {data.filtered_count} matching colleges
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-500">
              Rows
            </label>

            <select
              value={rowsPerPage}
              onChange={(event) => {
                setRowsPerPage(
                  Number(event.target.value)
                );
                setCurrentPage(1);
              }}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  College
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Location
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Type
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Students
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  ICP
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {visibleColleges.length > 0 ? (
                visibleColleges.map((college, index) => (
                  <tr
                    key={
                      college.id ??
                      `${college.name}-${index}`
                    }
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="font-medium text-slate-900">
                          {college.name ||
                            "Unnamed College"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          ID: {college.id ?? "—"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <p>{college.district || "—"}</p>

                      <p className="text-xs text-slate-400">
                        {college.state || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {college.type || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {college.student_count !== null
                        ? college.student_count.toLocaleString()
                        : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">
                          {college.icp_score ?? "—"}
                        </span>

                        {college.icp_tier && (
                          <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600">
                            {college.icp_tier}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {college.email ? (
                        <a
                          href={`mailto:${college.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {college.email}
                        </a>
                      ) : (
                        <span className="text-slate-400">
                          No email
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No colleges match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t px-6 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Showing{" "}
            {data.colleges.length === 0
              ? 0
              : startIndex + 1}
            –
            {Math.min(
              startIndex + rowsPerPage,
              data.colleges.length
            )}{" "}
            of {data.colleges.length}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1)
                )
              }
              className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-3 text-sm text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={
                currentPage === totalPages
              }
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(
                    totalPages,
                    page + 1
                  )
                )
              }
              className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}