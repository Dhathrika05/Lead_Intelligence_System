const API_URL = "http://127.0.0.1:8000";

export interface DashboardFilters {
  state: string;
  district: string;
  institution_type: string;
  tier: string;
  has_email: boolean;
}

export interface DashboardSummary {
  total_colleges: number;
  with_email: number;
  average_students: number;
  states_count: number;
}

export interface FilterOptions {
  states: string[];
  districts_by_state: Record<string, string[]>;
  types: string[];
  tiers: string[];
}

export interface DashboardCollege {
  id: number | string | null;
  name: string | null;
  state: string | null;
  district: string | null;
  type: string | null;
  student_count: number | null;
  email: string | null;
  icp_score: number | null;
  icp_tier: string | null;
}

export interface DashboardResponse {
  summary: DashboardSummary;
  filter_options: FilterOptions;
  filtered_count: number;
  database_count: number;
  colleges: DashboardCollege[];
}

export async function getDashboardStats(
  filters: DashboardFilters
): Promise<DashboardResponse> {
  const params = new URLSearchParams();

  if (filters.state) {
    params.append("state", filters.state);
  }

  if (filters.district) {
    params.append("district", filters.district);
  }

  if (filters.institution_type) {
    params.append(
      "institution_type",
      filters.institution_type
    );
  }

  if (filters.tier) {
    params.append("tier", filters.tier);
  }

  if (filters.has_email) {
    params.append("has_email", "true");
  }

  const queryString = params.toString();

  const response = await fetch(
    `${API_URL}/dashboard/stats${
      queryString ? `?${queryString}` : ""
    }`
  );

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null);

    throw new Error(
      errorData?.detail ||
        "Failed to load dashboard data"
    );
  }

  return response.json();
}