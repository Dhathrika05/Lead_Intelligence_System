const API_URL = "http://127.0.0.1:8000";

export interface UploadResponse {
  message: string;
  rows: number;
  columns: string[];
  preview: Record<string, unknown>[];
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Upload failed");
  }

  return data;
}