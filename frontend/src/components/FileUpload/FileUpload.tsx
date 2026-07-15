import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, UploadCloud } from "lucide-react";
import { uploadFile } from "../../services/uploadService";

interface UploadResponse {
  rows: number;
  columns: string[];
  preview: Record<string, string | number>[];
}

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
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow border p-6">
        <div
          {...getRootProps()}
          className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer hover:border-blue-500"
        >
          <input {...getInputProps()} />

          <UploadCloud
            size={50}
            className="mx-auto text-blue-600 mb-4"
          />

          <h2 className="text-xl font-semibold">
            Drag and drop your file here
          </h2>

          <p className="text-gray-500 mt-2">
            CSV, Excel or PDF
          </p>
        </div>

        {file && (
          <div className="mt-6 flex items-center gap-3 border rounded-lg p-4">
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
            Reading and validating file...
          </p>
        )}

        {error && (
          <p className="mt-4 text-red-600">{error}</p>
        )}
      </div>

      {data && (
        <div className="bg-white rounded-xl shadow border p-6">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-semibold">
              Data Preview
            </h2>

            <p className="text-gray-600">
              Total rows: {data.rows}
            </p>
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
                        key={column}
                        className="border px-4 py-3 text-sm whitespace-nowrap"
                      >
                        {String(row[column] ?? "")}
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