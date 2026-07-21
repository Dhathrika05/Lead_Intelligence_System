const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export interface AnalyticsSummary {
  total_colleges: number;
  total_students: number;
  average_icp_score: number;
  email_coverage: number;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface AnalyticsResponse {
  summary: AnalyticsSummary;
  colleges_by_state: ChartData[];
  tier_distribution: ChartData[];
  type_distribution: ChartData[];
  average_students_by_state: ChartData[];
}

export async function getAnalyticsStats(): Promise<AnalyticsResponse> {
  const response = await fetch(`${API_URL}/analytics/stats`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load analytics");
  }

  return data;
}