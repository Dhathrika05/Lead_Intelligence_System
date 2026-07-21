import { useState } from "react";
import {
  uploadFile,
  type UploadResponse,
} from "../../services/uploadService";

export default function Upload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] =
    useState<UploadResponse | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedExtensions = [".csv", ".xlsx"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Only CSV and XLSX files are supported.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setUploadResult(null);
    setError("");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file.");
      return;
    }

    try {
      setIsUploading(true);
      setError("");
      setUploadResult(null);

      const result = await uploadFile(selectedFile);

      setUploadResult(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload file."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Upload College Data
          </h1>

          <p className="mt-2 text-gray-600">
            Upload a CSV or XLSX file to store college data.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
            <input
              id="file-upload"
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor="file-upload"
              className="inline-block cursor-pointer rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              Select File
            </label>

            <p className="mt-3 text-sm text-gray-500">
              Supported formats: CSV and XLSX
            </p>

            {selectedFile && (
              <div className="mt-5 rounded-lg bg-gray-100 p-4">
                <p className="font-medium text-gray-800">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? "Uploading..." : "Upload File"}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
            >
              Reset
            </button>
          </div>
        </div>

        {uploadResult && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-green-700">
                {uploadResult.message}
              </h2>

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
                <span>
                  Rows:{" "}
                  <strong className="text-gray-900">
                    {uploadResult.rows}
                  </strong>
                </span>

                <span>
                  Columns:{" "}
                  <strong className="text-gray-900">
                    {uploadResult.columns.length}
                  </strong>
                </span>
              </div>
            </div>

            {uploadResult.preview.length > 0 && (
              <div>
                <h3 className="mb-3 text-lg font-semibold text-gray-900">
                  Data Preview
                </h3>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        {uploadResult.columns.map((column) => (
                          <th
                            key={column}
                            className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 bg-white">
                      {uploadResult.preview.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {uploadResult.columns.map((column) => (
                            <td
                              key={`${rowIndex}-${column}`}
                              className="whitespace-nowrap px-4 py-3 text-sm text-gray-700"
                            >
                              {row[column] === null ||
                              row[column] === undefined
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
        )}
      </div>
    </div>
  );
}