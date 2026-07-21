import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { uploadFile } from "../../services/uploadService";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const columns =
    preview.length > 0 ? Object.keys(preview[0]) : [];

  async function handleUpload() {
    if (!file) {
      setMessage("Please select a file.");
      setIsError(true);
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setIsError(false);
      setPreview([]);

      const result = await uploadFile(file);

      setPreview(result.preview ?? []);
      setMessage(
        `${result.rows} colleges uploaded successfully.`
      );
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Upload Colleges
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Upload a CSV or Excel file.
        </p>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-10 hover:border-blue-500">
          <UploadCloud className="mb-4 h-12 w-12 text-blue-600" />

          <p className="font-medium text-slate-800">
            Select CSV or Excel file
          </p>

          <p className="mt-1 text-sm text-slate-500">
            CSV, XLSX or XLS
          </p>

          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(event) => {
              const selectedFile =
                event.target.files?.[0] ?? null;

              setFile(selectedFile);
              setPreview([]);
              setMessage("");
              setIsError(false);
            }}
          />
        </label>

        {file && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="font-medium text-slate-900">
              {file.name}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {(file.size / 1024).toFixed(2)} KB
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="mt-5 rounded-xl bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>

        {message && (
          <div
            className={`mt-5 rounded-xl p-4 text-sm ${
              isError
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {message}
          </div>
        )}
      </div>

      {preview.length > 0 && columns.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b px-6 py-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Uploaded Data Preview
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y">
                {preview.map((row, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td
                        key={`${index}-${column}`}
                        className="whitespace-nowrap px-4 py-3 text-sm text-slate-600"
                      >
                        {String(row[column] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}