const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


export interface College {
  id: string;
  name: string;
  state: string | null;
  district: string | null;
  type: string | null;
  board: string | null;
  student_count: number | null;
  company_size_category: string | null;
  website: string | null;
  principal_name: string | null;
  email: string | null;
  phone: string | null;
  icp_score: number | null;
  icp_tier: string | null;
}

export interface CollegesResponse {
  records: College[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export async function getColleges(
  page = 1,
  pageSize = 20,
  search = ""
): Promise<CollegesResponse> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  if (search.trim()) {
    params.append("search", search.trim());
  }

  const response = await fetch(
    `${API_URL}/colleges?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to load colleges");
  }

  return response.json();
}