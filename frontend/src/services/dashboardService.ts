const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


export interface College {
  id: string;
  name: string;
  state: string | null;
  district: string | null;
  type: string | null;
  student_count: number | null;
  email: string | null;
  phone: string | null;
  icp_score: number | null;
  icp_tier: string | null;
}

export interface DashboardFilters {
  search?: string;
  state?: string;
  district?: string;
  institution_type?: string;
  tier?: string;
  has_email?: string;
  page?: number;
  page_size?: number;
}

export interface DashboardResponse {
  summary: {
    total_colleges: number;
    total_students: number;
    average_icp_score: number;
    email_coverage: number;
  };
  filter_options: {
    states: string[];
    districts: string[];
    institution_types: string[];
    tiers: string[];
  };
  colleges: College[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

function getErrorMessage(data: unknown): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data
  ) {
    const detail = (data as { detail: unknown }).detail;

    return typeof detail === "string"
      ? detail
      : JSON.stringify(detail);
  }

  return "Request failed";
}

export async function getDashboardStats(
  filters: DashboardFilters
): Promise<DashboardResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/dashboard/stats?${params}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }

  return data;
}

export async function updateCollege(
  id: string,
  college: Omit<College, "id">
): Promise<void> {
  const response = await fetch(
    `${API_URL}/dashboard/colleges/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(college),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }
}

export async function deleteCollege(
  id: string
): Promise<void> {
  const response = await fetch(
    `${API_URL}/dashboard/colleges/${id}`,
    {
      method: "DELETE",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }
}

