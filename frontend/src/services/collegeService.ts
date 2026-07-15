const API_URL = "http://127.0.0.1:8000";

export async function getColleges(page = 1, pageSize = 20) {
  const response = await fetch(
    `${API_URL}/colleges?page=${page}&page_size=${pageSize}`
  );

  if (!response.ok) {
    throw new Error("Failed to load colleges");
  }

  return response.json();
}