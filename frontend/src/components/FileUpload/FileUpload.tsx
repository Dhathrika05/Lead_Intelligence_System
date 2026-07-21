import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, UploadCloud } from "lucide-react";
import {
  uploadFile,
  type UploadResponse,
} from "../../services/uploadService";

export default function FileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<UploadResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const selectedFile = acceptedFiles[0];

    setFile(selectedFile);
    setData(null);
    setError("");
    setLoading(true);

    try {
      const result = await uploadFile(selectedFile);
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "File upload failed"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white p-6 shadow">
        <div
          {...getRootProps()}
          className="cursor-pointer rounded-xl border-2 border-dashed p-10 text-center hover:border-blue-500"
        >
          <input {...getInputProps()} />

          <UploadCloud
            size={50}
            className="mx-auto mb-4 text-blue-600"
          />

          <h2 className="text-xl font-semibold">
            Drag and drop your file here
          </h2>

          <p className="mt-2 text-gray-500">
            CSV or Excel (.xlsx, .xls)
          </p>
        </div>

        {file && (
          <div className="mt-6 flex items-center gap-3 rounded-lg border p-4">
            <FileText className="text-blue-600" />

            <div>
              <p className="font-semibold">{file.name}</p>

              <p className="text-sm text-gray-500">
                {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
        )}

        {loading && (
          <p className="mt-4 text-blue-600">
            Uploading...
          </p>
        )}

        {error && (
          <p className="mt-4 text-red-600">{error}</p>
        )}
      </div>

      {data && (
        <div className="rounded-xl border bg-white p-6 shadow">
          <div className="mb-4 flex justify-between">
            <h2 className="text-xl font-semibold">
              Data Preview
            </h2>

            <p>Total Rows: {data.rows}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  {data.columns.map((column) => (
                    <th
                      key={column}
                      className="border px-4 py-3 text-left text-sm"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {data.preview.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {data.columns.map((column) => (
                      <td
                        key={`${rowIndex}-${column}`}
                        className="border px-4 py-3 text-sm"
                      >
                        {row[column] == null
                          ? "-"
                          : String(row[column])}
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