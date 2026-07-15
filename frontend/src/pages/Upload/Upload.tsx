import FileUpload from "../../components/FileUpload/FileUpload.tsx";

export default function Upload() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        Upload Dataset
      </h1>

      <FileUpload />
    </div>
  );
}