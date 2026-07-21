import { useCallback, useEffect, useState } from "react";
import {
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";

import {
  deleteCollege,
  getDashboardStats,
  updateCollege,
  type College,
  type DashboardResponse,
} from "../../services/dashboardService";

const initialData: DashboardResponse = {
  summary: {
    total_colleges: 0,
    total_students: 0,
    average_icp_score: 0,
    email_coverage: 0,
  },
  filter_options: {
    states: [],
    districts: [],
    institution_types: [],
    tiers: [],
  },
  colleges: [],
  pagination: {
    page: 1,
    page_size: 10,
    total: 0,
    total_pages: 0,
  },
};

const emptyFilters = {
  search: "",
  state: "",
  district: "",
  institutionType: "",
  tier: "",
  hasEmail: "",
};

export default function Dashboard() {
  const [data, setData] =
    useState<DashboardResponse>(initialData);

  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [editingCollege, setEditingCollege] =
    useState<College | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getDashboardStats({
        search: filters.search,
        state: filters.state,
        district: filters.district,
        institution_type: filters.institutionType,
        tier: filters.tier,
        has_email: filters.hasEmail,
        page,
        page_size: 10,
      });

      setData(result);
    } catch (error) {
      showError(error, "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = setTimeout(loadDashboard, 300);
    return () => clearTimeout(timer);
  }, [loadDashboard]);

  const updateFilter = (
    key: keyof typeof filters,
    value: string
  ) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key === "state" ? { district: "" } : {}),
    }));

    setPage(1);
  };

  const clearFilters = () => {
    setFilters(emptyFilters);
    setPage(1);
  };

  const handleDelete = async (college: College) => {
    const confirmed = window.confirm(
      `Delete "${college.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(college.id);
      await deleteCollege(college.id);
      await loadDashboard();
    } catch (error) {
      showError(error, "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSave = async () => {
    if (!editingCollege) return;

    if (!editingCollege.name.trim()) {
      alert("College name is required");
      return;
    }

    try {
      setSaving(true);

      const { id, ...collegeData } = editingCollege;

      await updateCollege(id, collegeData);

      setEditingCollege(null);
      await loadDashboard();
    } catch (error) {
      showError(error, "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-7">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">
          College Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage college records and ICP information
        </p>
      </header>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Colleges"
          value={data.summary.total_colleges}
        />

        <SummaryCard
          title="Total Students"
          value={data.summary.total_students}
        />

        <SummaryCard
          title="Average ICP"
          value={data.summary.average_icp_score}
        />

        <SummaryCard
          title="Email Coverage"
          value={`${data.summary.email_coverage}%`}
        />
      </section>

      <FilterSection
        filters={filters}
        options={data.filter_options}
        onChange={updateFilter}
        onClear={clearFilters}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-indigo-700 text-white">
              <tr>
                <TableHeader>College</TableHeader>
                <TableHeader>Location</TableHeader>
                <TableHeader>Type</TableHeader>
                <TableHeader>Students</TableHeader>
                <TableHeader>ICP</TableHeader>
                <TableHeader>Tier</TableHeader>
                <TableHeader centered>Actions</TableHeader>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <TableMessage message="Loading records..." />
              ) : data.colleges.length === 0 ? (
                <TableMessage message="No colleges found" />
              ) : (
                data.colleges.map((college) => (
                  <CollegeRow
                    key={college.id}
                    college={college}
                    deleting={
                      deletingId === college.id
                    }
                    onEdit={setEditingCollege}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          total={data.pagination.total}
          totalPages={data.pagination.total_pages}
          onPageChange={setPage}
        />
      </section>

      {editingCollege && (
        <EditModal
          college={editingCollege}
          saving={saving}
          onChange={setEditingCollege}
          onClose={() => setEditingCollege(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function FilterSection({
  filters,
  options,
  onChange,
  onClear,
}: {
  filters: typeof emptyFilters;
  options: DashboardResponse["filter_options"];
  onChange: (
    key: keyof typeof emptyFilters,
    value: string
  ) => void;
  onClear: () => void;
}) {
  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={filters.search}
            onChange={(event) =>
              onChange("search", event.target.value)
            }
            placeholder="Search college"
            className="input pl-9"
          />
        </div>

        <Select
          value={filters.state}
          label="All States"
          options={options.states}
          onChange={(value) =>
            onChange("state", value)
          }
        />

        <Select
          value={filters.district}
          label="All Districts"
          options={options.districts}
          onChange={(value) =>
            onChange("district", value)
          }
        />

        <Select
          value={filters.institutionType}
          label="All Types"
          options={options.institution_types}
          onChange={(value) =>
            onChange("institutionType", value)
          }
        />

        <Select
          value={filters.tier}
          label="All Tiers"
          options={options.tiers}
          onChange={(value) =>
            onChange("tier", value)
          }
        />

        <select
          value={filters.hasEmail}
          onChange={(event) =>
            onChange("hasEmail", event.target.value)
          }
          className="input"
        >
          <option value="">Email Status</option>
          <option value="true">Has Email</option>
          <option value="false">No Email</option>
        </select>
      </div>

      <button
        onClick={onClear}
        className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        Clear filters
      </button>
    </section>
  );
}

function CollegeRow({
  college,
  deleting,
  onEdit,
  onDelete,
}: {
  college: College;
  deleting: boolean;
  onEdit: (college: College) => void;
  onDelete: (college: College) => void;
}) {
  return (
    <tr className="border-b border-slate-100 transition hover:bg-indigo-50/50">
      <td className="px-5 py-4">
        <p className="font-semibold text-slate-800">
          {college.name}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {college.email || "No email"}
        </p>
      </td>

      <td className="px-5 py-4 text-slate-600">
        {[college.district, college.state]
          .filter(Boolean)
          .join(", ") || "-"}
      </td>

      <td className="px-5 py-4 text-slate-600">
        {college.type || "-"}
      </td>

      <td className="px-5 py-4 text-slate-600">
        {college.student_count ?? 0}
      </td>

      <td className="px-5 py-4">
        <Badge className="bg-indigo-100 text-indigo-700">
          {college.icp_score ?? 0}
        </Badge>
      </td>

      <td className="px-5 py-4">
        <Badge className="bg-emerald-100 text-emerald-700">
          {college.icp_tier || "-"}
        </Badge>
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-center gap-2">
          <button
            onClick={() => onEdit({ ...college })}
            className="rounded-lg bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
            title="Edit college"
          >
            <Pencil size={17} />
          </button>

          <button
            onClick={() => onDelete(college)}
            disabled={deleting}
            className="rounded-lg bg-rose-100 p-2 text-rose-700 transition hover:bg-rose-200 disabled:opacity-50"
            title="Delete college"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function EditModal({
  college,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  college: College;
  saving: boolean;
  onChange: (college: College) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const setField = (
    field: keyof College,
    value: string | number | null
  ) => {
    onChange({
      ...college,
      [field]: value,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Edit College
            </h2>

            <p className="text-sm text-slate-500">
              Update the college information
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <EditInput
            label="College Name"
            value={college.name}
            onChange={(value) =>
              setField("name", value)
            }
          />

          <EditInput
            label="State"
            value={college.state ?? ""}
            onChange={(value) =>
              setField("state", value || null)
            }
          />

          <EditInput
            label="District"
            value={college.district ?? ""}
            onChange={(value) =>
              setField("district", value || null)
            }
          />

          <EditInput
            label="Type"
            value={college.type ?? ""}
            onChange={(value) =>
              setField("type", value || null)
            }
          />

          <EditInput
            label="Student Count"
            type="number"
            value={college.student_count ?? ""}
            onChange={(value) =>
              setField(
                "student_count",
                value === "" ? null : Number(value)
              )
            }
          />

          <EditInput
            label="Email"
            type="email"
            value={college.email ?? ""}
            onChange={(value) =>
              setField("email", value || null)
            }
          />

          <EditInput
            label="Phone"
            value={college.phone ?? ""}
            onChange={(value) =>
              setField("phone", value || null)
            }
          />

          <EditInput
            label="ICP Score"
            type="number"
            value={college.icp_score ?? ""}
            onChange={(value) =>
              setField(
                "icp_score",
                value === "" ? null : Number(value)
              )
            }
          />

          <EditInput
            label="ICP Tier"
            value={college.icp_tier ?? ""}
            onChange={(value) =>
              setField("icp_tier", value || null)
            }
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={onSave}
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label>
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="input"
      />
    </label>
  );
}

function SummaryCard({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-bold text-indigo-700">
        {value}
      </p>
    </div>
  );
}

function Select({
  value,
  label,
  options,
  onChange,
}: {
  value: string;
  label: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(event.target.value)
      }
      className="input"
    >
      <option value="">{label}</option>

      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function Pagination({
  page,
  total,
  totalPages,
  onPageChange,
}: {
  page: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        {total} records
      </p>

      <div className="flex items-center gap-3">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
        >
          Previous
        </button>

        <span className="text-sm text-slate-600">
          {page} / {totalPages || 1}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

function TableHeader({
  children,
  centered = false,
}: {
  children: React.ReactNode;
  centered?: boolean;
}) {
  return (
    <th
      className={`px-5 py-4 font-semibold ${
        centered ? "text-center" : ""
      }`}
    >
      {children}
    </th>
  );
}

function TableMessage({
  message,
}: {
  message: string;
}) {
  return (
    <tr>
      <td
        colSpan={7}
        className="px-5 py-14 text-center text-slate-500"
      >
        {message}
      </td>
    </tr>
  );
}

function showError(
  error: unknown,
  fallback: string
) {
  alert(
    error instanceof Error
      ? error.message
      : fallback
  );
}